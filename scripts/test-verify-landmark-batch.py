#!/usr/bin/env python3
"""Validate indexed ZIPs without needing any externally stored production originals."""
import copy, hashlib, importlib.util, io, json, pathlib, tempfile, unittest, zipfile
from PIL import Image

spec=importlib.util.spec_from_file_location("verify_batch",pathlib.Path(__file__).with_name("verify-landmark-batch.py"))
verifier=importlib.util.module_from_spec(spec)
spec.loader.exec_module(verifier)
ID="landmark-fixture"
def sha(b):return hashlib.sha256(b).hexdigest()
class VerifyBatch(unittest.TestCase):
    def test_indexed_pack_and_tampering(self):
        with tempfile.TemporaryDirectory() as temp:
            root=pathlib.Path(temp)
            pack=root/"draft.zip"
            index=root/"landmark-batch-index.json"
            record={"id":ID,"status":"draft","origin":"generated","originalPath":ID+"/original.png","originalWidth":600,"originalHeight":480}
            image=Image.new("RGB",(600,480),(20,80,120))
            buf=io.BytesIO();image.save(buf,"PNG");raw=buf.getvalue()
            record["originalSha256"]=sha(raw)
            files={record["originalPath"]:raw}
            for key,limit in (("thumb",320),("detail",960)):
                v=image.copy();v.thumbnail((limit,limit))
                buf=io.BytesIO();v.save(buf,"WEBP");data=buf.getvalue();h=sha(data)
                name=ID+"-"+key+"-"+h[:12]+".webp"
                record[key]={"path":"atlas-art/"+name,"width":v.width,"height":v.height,"bytes":len(data),"sha256":h}
                files[ID+"/"+name]=data
            def write_fixture(r,payload):
                with zipfile.ZipFile(pack,"w",compression=zipfile.ZIP_DEFLATED) as z:
                    for name,data in payload.items():z.writestr(name,data)
                    z.writestr(ID+"/metadata.json",json.dumps(r))
                    z.writestr("manifest.json",json.dumps({"schemaVersion":1,"status":"draft","items":[r]}))
                (root/(ID+".json")).write_text(json.dumps(r),encoding="utf-8")
                index.write_text(json.dumps({"schemaVersion":1,"ids":[ID],"pack":{"bytes":pack.stat().st_size,"sha256":sha(pack.read_bytes())}}),encoding="utf-8")
            write_fixture(record,files)
            before=pack.read_bytes()
            self.assertEqual(verifier.verify_pack(pack,index),1)
            self.assertEqual(pack.read_bytes(),before)
            pack.write_bytes(before[:-1]+bytes([before[-1]^1]))
            with self.assertRaisesRegex(ValueError,"SHA-256"):verifier.verify_pack(pack,index)
            write_fixture(record,{**files,"../unexpected.txt":b"bad"})
            with self.assertRaisesRegex(ValueError,"ZIP entries"):verifier.verify_pack(pack,index)
            bad=copy.deepcopy(record);bad["detail"]["width"]=599
            write_fixture(bad,files)
            with self.assertRaisesRegex(ValueError,"format or size"):verifier.verify_pack(pack,index)
            write_fixture(record,files)
            (root/(ID+".json")).write_text(json.dumps({**record,"status":"approved"}),encoding="utf-8")
            with self.assertRaisesRegex(ValueError,"Manifest differs"):verifier.verify_pack(pack,index)
if __name__=="__main__":unittest.main()
