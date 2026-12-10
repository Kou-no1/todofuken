#!/usr/bin/env python3
"""Validate a draft asset pack, then optionally register explicitly reviewed items.
Dry run by default. Pillow is required; originals stay in a private archive.
The ZIP is read in memory per file, never extracted by paths supplied by the ZIP."""
import argparse, datetime, hashlib, io, json, pathlib, re, zipfile
from PIL import Image, ImageOps

ROOT=pathlib.Path(__file__).resolve().parents[1]
MANIFEST=ROOT/"src/data/journeyMedia.json"
def sha(data): return hashlib.sha256(data).hexdigest()
def require(condition,msg):
    if not condition: raise ValueError(msg)
def checked_date(value): return datetime.date.fromisoformat(value)
def verified_image(raw,fmt,size):
    with Image.open(io.BytesIO(raw)) as image:
        require(image.format==fmt,"Unexpected image format")
        require(ImageOps.exif_transpose(image).size==tuple(size),"Image dimension mismatch")
        image.load()
    if fmt=="PNG":
        with Image.open(io.BytesIO(raw)) as image:
            image.verify()
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("pack",type=pathlib.Path)
    p.add_argument("--archive",type=pathlib.Path,help="Private path outside the repository")
    p.add_argument("--approve-id",action="append",default=[],help="Repeat only for independently reviewed assets")
    p.add_argument("--candidate-id",action="append",default=[],help="Register a new preview candidate without approving public release; refuses existing IDs")
    p.add_argument("--review-note",default="")
    p.add_argument("--rights-note",default="")
    p.add_argument("--checked-at",default="")
    a=p.parse_args()
    approved=set(a.approve_id)
    candidates=set(a.candidate_id)
    require(not (approved & candidates),"An ID cannot be both candidate and approved")
    selected=approved|candidates
    if selected:
        require(a.archive,"Registration requires a private archive outside the repository")
        archive=a.archive.resolve()
        require(archive!=ROOT and ROOT not in archive.parents,"Archive must be outside the repository")
    if approved:
        require(a.review_note.strip() and a.rights_note.strip() and a.checked_at,"Approval requires review note, rights note and date")
        approval_date=checked_date(a.checked_at)
    pref_ids=set(re.findall(r'"id": "([^"]+)"',(ROOT/"src/data/prefectures.ts").read_text(encoding="utf-8")))
    require(len(pref_ids)==47,"Expected 47 stable prefecture IDs")
    extra_ids={r["id"] for filename in ("landmarkEntries.json","regionalFoodEntries.json","atlasVisualPlan.json") for r in json.loads((ROOT/"src/data"/filename).read_text(encoding="utf-8"))}
    old=json.loads(MANIFEST.read_text(encoding="utf-8"))
    require(not (candidates & {m["id"] for m in old}),"Candidate registration cannot replace an existing media ID")
    records=[];private_payloads=[];public_payloads=[];seen=set()
    with zipfile.ZipFile(a.pack) as z:
        infos=z.infolist(); names=[i.filename for i in infos]
        require(len(names)==len(set(names)) and len(names)<=800,"Duplicate or excessive ZIP entries")
        require(sum(i.file_size for i in infos)<=600_000_000,"ZIP too large")
        require(all(i.file_size<=20_000_000 for i in infos),"ZIP entry too large")
        require(all(not n.startswith("/") and "\\" not in n and ".." not in pathlib.PurePosixPath(n).parts for n in names),"Unsafe ZIP entry")
        pack=json.loads(z.read("manifest.json"))
        require(pack.get("schemaVersion")==1 and pack.get("status","candidate") in ("draft","candidate") and isinstance(pack.get("items"),list),"Invalid draft pack")
        require(0<len(pack["items"])<=188+len(extra_ids),"Invalid item count")
        for m in pack["items"]:
            id=m["id"]; match=re.fullmatch(r"(food|craft|place|specialty)-([a-z-]+)",id)
            require(((match and match.group(2) in pref_ids) or id in extra_ids) and id not in seen and id!="place-hiroshima","Invalid or duplicate content ID "+id)
            seen.add(id)
            require(m["status"] in ("draft","candidate") and m["origin"]=="generated" and m["sourceUrl"].startswith("https://") and m["alt"].strip(),"Invalid origin or reference "+id)
            require(checked_date(m["checkedAt"])>=checked_date(m["generatedAt"]),"Invalid review date")
            require(json.loads(z.read(id+"/metadata.json"))==m,"Metadata mismatch "+id)
            width,height=m["originalWidth"],m["originalHeight"]
            require(isinstance(width,int) and isinstance(height,int) and min(width,height)>=(480 if id in extra_ids else 512) and width*height<=40_000_000,"Invalid original dimensions")
            original=z.read(id+"/original.png")
            require(sha(original)==m["originalSha256"],"Original checksum mismatch "+id)
            verified_image(original,"PNG",(width,height))
            payloads=[("original.png",original)]
            for k,limit in (("thumb",320),("detail",960)):
                v=m[k]
                require(re.fullmatch(r"atlas-art/"+re.escape(id)+r"-"+k+r"-[0-9a-f]{12}\.webp",v["path"]),"Invalid public path")
                require(0<v["width"]<=min(width,limit) and 0<v["height"]<=min(height,limit),"Variant dimensions out of bounds")
                name=pathlib.PurePosixPath(v["path"]).name;raw=z.read(id+"/"+name)
                require(0<len(raw)<=450000 and len(raw)==v["bytes"] and sha(raw)==v["sha256"] and name.endswith(v["sha256"][:12]+".webp"),"Variant checksum mismatch "+name)
                verified_image(raw,"WEBP",(v["width"],v["height"]))
                payloads.append((name,raw))
                if id in selected: public_payloads.append((ROOT/"public"/v["path"],raw))
            if id in selected:
                if id in approved:
                    require(approval_date>=checked_date(m["generatedAt"]),"Approval before generation")
                    m={**m,"status":"approved","checkedAt":a.checked_at,"reviewNote":a.review_note,"rightsNote":a.rights_note,"approvalScope":"free-educational-reference-only"}
                else:
                    require(m.get("reviewNote","").strip() and m.get("rightsNote","").strip(),"Candidate requires documented source/visual/rights review")
                    m={**m,"status":"candidate"}
                    m.pop("approvalScope",None)
                payloads.append(("metadata.json",(json.dumps(m,ensure_ascii=False,indent=2)+"\n").encode()))
                private_payloads.extend((archive/id/m["originalSha256"]/name,raw) for name,raw in payloads)
                records.append(m)
    require(selected<=seen,"Selected IDs not in pack: "+str(selected-seen))
    print("Validated "+str(len(seen))+" draft(s): "+", ".join(sorted(seen)))
    if not selected:
        print("Dry run; no files modified.")
        return
    # Check all destinations before writing; originals and variants are immutable.
    for dest,raw in private_payloads+public_payloads:
        require(not dest.exists() or sha(dest.read_bytes())==sha(raw) or dest.name=="metadata.json","Asset conflict "+str(dest))
    new=[m for m in old if m["id"] not in selected]+records
    new_paths={v[k]["path"] for v in new for k in ("thumb","detail")}
    require(len(new_paths)==2*len(new),"Duplicate public path")
    for dest,raw in private_payloads+public_payloads:
        dest.parent.mkdir(parents=True,exist_ok=True)
        if not dest.exists() or dest.name=="metadata.json": dest.write_bytes(raw)
    tmp=MANIFEST.with_suffix(".tmp")
    tmp.write_text(json.dumps(sorted(new,key=lambda x:x["id"]),ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    tmp.replace(MANIFEST)
    for m in old:
        if m["id"] in approved:
            for k in ("thumb","detail"):
                path=m[k]["path"]
                if path not in new_paths and re.fullmatch(r"atlas-art/"+re.escape(m["id"])+r"-(thumb|detail)-[0-9a-f]{12}\.webp",path): (ROOT/"public"/path).unlink(missing_ok=True)
    print("Registered "+str(len(candidates))+" candidate(s) and "+str(len(approved))+" approved item(s) locally. No Git commit or deployment performed.")
if __name__=="__main__": main()
