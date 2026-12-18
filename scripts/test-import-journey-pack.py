#!/usr/bin/env python3
"""Exercise the real importer in a disposable fixture, never the working checkout."""
import hashlib,io,json,pathlib,shutil,subprocess,sys,tempfile,unittest,zipfile
from PIL import Image

HERE=pathlib.Path(__file__).resolve().parent
ID="landmark-miyagi-matsushima"
def sha(b):return hashlib.sha256(b).hexdigest()
def fixture_pack(path):
    original=Image.new("RGB",(600,480),(40,100,150))
    buf=io.BytesIO();original.save(buf,"PNG");raw=buf.getvalue()
    record={"id":ID,"status":"draft","origin":"generated","generatedAt":"2026-12-13","checkedAt":"2026-12-13","sourceUrl":"https://example.com/reference","alt":"synthetic test image","reviewNote":"fixture","rightsNote":"fixture","originalWidth":600,"originalHeight":480,"originalSha256":sha(raw)}
    payload={ID+"/original.png":raw}
    for k,size in (("thumb",320),("detail",960)):
        image=original.copy();image.thumbnail((size,size))
        buf=io.BytesIO();image.save(buf,"WEBP");b=buf.getvalue();h=sha(b)
        name=f"{ID}-{k}-{h[:12]}.webp"
        record[k]={"path":"atlas-art/"+name,"width":image.width,"height":image.height,"bytes":len(b),"sha256":h}
        payload[ID+"/"+name]=b
    payload[ID+"/metadata.json"]=json.dumps(record).encode()
    payload["manifest.json"]=json.dumps({"schemaVersion":1,"status":"draft","items":[record]}).encode()
    with zipfile.ZipFile(path,"w") as z:
        for n,b in payload.items():z.writestr(n,b)
    return record

class ImportPack(unittest.TestCase):
    def test_candidate_and_approval_are_separate(self):
        with tempfile.TemporaryDirectory() as temp:
            root=pathlib.Path(temp)/"repo"
            (root/"scripts").mkdir(parents=True)
            (root/"src/data").mkdir(parents=True)
            shutil.copy2(HERE/"import-journey-pack.py",root/"scripts")
            shutil.copy2(HERE/"verify-journey-art.mjs",root/"scripts")
            shutil.copy2(HERE.parent/"src/data/treasureArt.json",root/"src/data")
            shutil.copy2(HERE.parent/"package.json",root/"package.json")
            # The real importer insists on 47 stable IDs. Use the actual prefecture source.
            shutil.copy2(HERE.parent/"src/data/prefectures.ts",root/"src/data")
            (root/"src/data/landmarkEntries.json").write_text(json.dumps([{"id":ID}]),encoding="utf-8")
            manifest=root/"src/data/journeyMedia.json"
            manifest.write_text("[]",encoding="utf-8")
            archive=pathlib.Path(temp)/"private"
            pack=pathlib.Path(temp)/"draft.zip"
            record=fixture_pack(pack)
            common=["--archive",str(archive),"--checked-at","2026-12-13","--review-note","reviewed fixture","--rights-note","fixture scope"]
            def run(*args,ok=True):
                out=subprocess.run([sys.executable,str(root/"scripts/import-journey-pack.py"),str(pack),*args],capture_output=True,text=True)
                self.assertEqual(out.returncode==0,ok,out.stdout+out.stderr)
            def verify(*args,ok=True):
                out=subprocess.run(["node","scripts/verify-journey-art.mjs",*args],cwd=root,capture_output=True,text=True)
                self.assertEqual(out.returncode==0,ok,out.stdout+out.stderr)
            run()
            self.assertEqual(manifest.read_text(),"[]")
            self.assertFalse(archive.exists())
            run("--candidate-id",ID,ok=False)
            run("--candidate-id",ID,"--approve-id",ID,*common,ok=False)
            run("--candidate-id",ID,*common)
            staged=json.loads(manifest.read_text())[0]
            self.assertEqual(staged["status"],"candidate")
            self.assertEqual(staged["approvalScope"],"local-preview-only")
            self.assertTrue((archive/ID/record["originalSha256"]/"original.png").is_file())
            self.assertEqual(len(list((root/"public/atlas-art").glob("*"))),2)
            self.assertFalse(any((root/"public").rglob("*.png")))
            verify()
            verify("--require-approved",ok=False)
            # A Pages build must fail at the asset gate, before any compiler or build output.
            pages=subprocess.run(["npm","run","build:pages"],cwd=root,capture_output=True,text=True)
            self.assertNotEqual(pages.returncode,0)
            self.assertIn("Invalid metadata "+ID,pages.stdout+pages.stderr)
            self.assertFalse((root/"docs").exists())
            run("--approve-id",ID,*common)
            approved=json.loads(manifest.read_text())[0]
            self.assertEqual(approved["status"],"approved")
            self.assertNotIn("approvalScope",approved)
            verify("--require-approved")
            before=manifest.read_bytes()
            run("--candidate-id",ID,*common,ok=False)
            self.assertEqual(manifest.read_bytes(),before)

if __name__=="__main__":unittest.main()
