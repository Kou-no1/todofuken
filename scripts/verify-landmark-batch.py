#!/usr/bin/env python3
"""Read-only verification of an external indexed landmark ZIP. Requires Pillow."""
import argparse, hashlib, io, json, pathlib, re, zipfile
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[1]
HASH = re.compile(r"[a-f0-9]{64}")
ID = re.compile(r"(?:landmark|place)-[a-z0-9-]+")

def require(ok, message):
    if not ok:
        raise ValueError(message)

def verify_pack(pack, index_path):
    index = json.loads(index_path.read_text(encoding="utf-8"))
    ids = index["ids"]
    require(index["schemaVersion"] == 1 and isinstance(ids, list) and 0 < len(ids) <= 141 and all(isinstance(i, str) and ID.fullmatch(i) for i in ids) and len(set(ids)) == len(ids), "Invalid index IDs")
    info = index["pack"]
    require(isinstance(info["bytes"], int) and 0 < info["bytes"] <= 600_000_000 and HASH.fullmatch(info["sha256"]), "Invalid index archive")
    expected = [json.loads((index_path.parent / (i + ".json")).read_text(encoding="utf-8")) for i in ids]
    require([r["id"] for r in expected] == ids, "Indexed metadata ID mismatch")
    with pack.open("rb") as stream:
        digest = hashlib.sha256()
        size = 0
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            size += len(block)
            require(size <= info["bytes"], "Archive size mismatch")
            digest.update(block)
        require(size == info["bytes"] and digest.hexdigest() == info["sha256"], "Archive size or SHA-256 mismatch")
        stream.seek(0)
        with zipfile.ZipFile(stream) as z:
            entries = z.infolist()
            names = [e.filename for e in entries]
            require(len(names) == len(set(names)) and len(names) == 1 + 4 * len(ids) + int("README.txt" in names), "Unexpected or duplicate ZIP entries")
            require(all(e.file_size <= 20_000_000 for e in entries) and sum(e.file_size for e in entries) <= 600_000_000, "ZIP expansion limit exceeded")
            manifest = json.loads(z.read("manifest.json"))
            require(manifest == {"schemaVersion": 1, "status": "draft", "items": expected}, "Manifest differs from indexed metadata")
            allowed = {"manifest.json"}
            if "README.txt" in names:
                require(len(z.read("README.txt")) <= 64_000, "README too large")
                allowed.add("README.txt")
            for r in expected:
                i = r["id"]
                require(r["status"] == "draft" and r["origin"] == "generated", "Not a draft: " + i)
                meta = i + "/metadata.json"
                original = i + "/original.png"
                require(r["originalPath"] == original and json.loads(z.read(meta)) == r, "Metadata mismatch: " + i)
                allowed.update((meta, original))
                def image(name, width, height, digest, fmt, byte_count=None):
                    require(isinstance(width, int) and isinstance(height, int) and 0 < width * height <= 40_000_000 and width > 0 and height > 0 and HASH.fullmatch(digest), "Invalid image metadata: " + name)
                    data = z.read(name)
                    require(hashlib.sha256(data).hexdigest() == digest and (byte_count is None or len(data) == byte_count), "Image checksum mismatch: " + name)
                    with Image.open(io.BytesIO(data)) as im:
                        require(im.format == fmt and im.size == (width, height), "Image format or size mismatch: " + name)
                        im.load()
                image(original, r["originalWidth"], r["originalHeight"], r["originalSha256"], "PNG")
                for key, limit in (("thumb", 320), ("detail", 960)):
                    v = r[key]
                    name = i + "-" + key + "-" + v["sha256"][:12] + ".webp"
                    require(v["path"] == "atlas-art/" + name and 0 < v["bytes"] <= 450000 and 0 < v["width"] <= min(limit, r["originalWidth"]) and 0 < v["height"] <= min(limit, r["originalHeight"]), "Invalid derivative: " + i)
                    filename = i + "/" + name
                    allowed.add(filename)
                    image(filename, v["width"], v["height"], v["sha256"], "WEBP", v["bytes"])
            require(set(names) == allowed, "Unexpected file in archive")
    return len(ids)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("pack", type=pathlib.Path)
    a = p.parse_args()
    count = verify_pack(a.pack, ROOT / "artwork-drafts/landmark-batch-index.json")
    print(f"Verified {count} indexed draft originals and {2*count} WebP files. Read-only; no files registered or approved.")

if __name__ == "__main__":
    main()
