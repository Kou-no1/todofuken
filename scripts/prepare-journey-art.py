#!/usr/bin/env python3
"""Create local, content-hashed WebP derivatives from a generated original.
Default is a private draft. --approve explicitly registers reviewed assets.
Requires Pillow; never generates artwork or changes the original pixels in the archive."""
import argparse, hashlib, json, pathlib, re, shutil, io, datetime
from PIL import Image, ImageOps
ROOT = pathlib.Path(__file__).resolve().parents[1]
def sha(b): return hashlib.sha256(b).hexdigest()
def date(s): return datetime.date.fromisoformat(s).isoformat()
p=argparse.ArgumentParser()
p.add_argument("id")
p.add_argument("original",type=pathlib.Path)
p.add_argument("--archive",type=pathlib.Path,required=True,help="Private directory outside this repository")
p.add_argument("--source-url",required=True)
p.add_argument("--generated-at",type=date,required=True)
p.add_argument("--checked-at",type=date,required=True)
p.add_argument("--alt",required=True)
p.add_argument("--review-note",default="")
p.add_argument("--rights-note",default="")
p.add_argument("--approve",action="store_true",help="Only after visual accuracy and rights review; do not use for draft.")
a=p.parse_args()
pref=set(re.findall(r'"id": "([^"]+)"',(ROOT/"src/data/prefectures.ts").read_text(encoding="utf-8")))
m=re.fullmatch(r"(food|craft|place|specialty)-([a-z-]+)",a.id)
extra_ids={r["id"] for filename in ("landmarkEntries.json","regionalFoodEntries.json","atlasVisualPlan.json") for r in json.loads((ROOT/"src/data"/filename).read_text(encoding="utf-8"))}
if not ((m and m.group(2) in pref) or a.id in extra_ids): p.error("Unknown stable content ID")
if a.id=="place-hiroshima": p.error("This solemn peace-study record requires separate review; do not register game illustration.")
archive=a.archive.resolve()
if archive==ROOT or ROOT in archive.parents: p.error("Archive originals outside repository")
if not a.source_url.startswith("https://") or not a.alt.strip(): p.error("Source and alt required")
if a.approve and (not a.review_note.strip() or not a.rights_note.strip()): p.error("Approval requires accuracy and rights notes")
if a.checked_at<a.generated_at: p.error("Review date must be on or after generation")
raw=a.original.read_bytes(); original_sha=sha(raw)
if not raw: p.error("Empty input")
with Image.open(io.BytesIO(raw)) as loaded:
    if loaded.format not in ("PNG","JPEG","WEBP"): p.error("Original must be PNG, JPEG or WebP")
    ext={"PNG":".png","JPEG":".jpg","WEBP":".webp"}[loaded.format]
    im=ImageOps.exif_transpose(loaded).convert("RGB")
width,height=im.size
if min(width,height)<(480 if a.id in extra_ids else 512): p.error("Original too small for app artwork; no upscaling")
private=archive/a.id/original_sha
private.mkdir(parents=True,exist_ok=True)
original=private/("original"+ext)
if original.exists() and sha(original.read_bytes())!=original_sha: p.error("Archive conflict")
if not original.exists(): original.write_bytes(raw)
manifest_path=ROOT/"src/data/journeyMedia.json"
manifest=json.loads(manifest_path.read_text(encoding="utf-8"))
old=next((item for item in manifest if item["id"]==a.id),None)
record=dict(id=a.id,status="approved" if a.approve else "draft",origin="generated",generatedAt=a.generated_at,checkedAt=a.checked_at,sourceUrl=a.source_url,alt=a.alt,reviewNote=a.review_note,rightsNote=a.rights_note,originalWidth=width,originalHeight=height,originalSha256=original_sha)
pending=[]
for kind,max_side,quality in (("thumb",320,78),("detail",960,82)):
    v=im.copy();v.thumbnail((max_side,max_side),Image.Resampling.LANCZOS)
    out=io.BytesIO();v.save(out,"WEBP",quality=quality,method=6)
    b=out.getvalue();digest=sha(b)
    if len(b)>450000: p.error("Variant too large")
    name=f"{a.id}-{kind}-{digest[:12]}.webp"; path="atlas-art/"+name
    record[kind]=dict(path=path,width=v.width,height=v.height,bytes=len(b),sha256=digest)
    (private/name).write_bytes(b);pending.append((path,b))
(private/"metadata.json").write_text(json.dumps(record,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
if a.approve:
    for path,b in pending:
        dest=ROOT/"public"/path;dest.parent.mkdir(parents=True,exist_ok=True)
        if dest.exists() and sha(dest.read_bytes())!=sha(b): p.error("Public asset conflict")
        dest.write_bytes(b)
    new=[item for item in manifest if item["id"]!=a.id]+[record]
    tmp=manifest_path.with_suffix(".tmp")
    tmp.write_text(json.dumps(sorted(new,key=lambda x:x["id"]),ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    tmp.replace(manifest_path)
    if old:
        keep={v[k]["path"] for v in new for k in ("thumb","detail")}
        for k in ("thumb","detail"):
            path=old[k]["path"]
            if path not in keep and re.fullmatch(r"atlas-art/"+re.escape(a.id)+r"-(thumb|detail)-[0-9a-f]{12}\.webp",path):
                (ROOT/"public"/path).unlink(missing_ok=True)
print(json.dumps(record,ensure_ascii=False,indent=2))
