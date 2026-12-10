#!/usr/bin/env python3
"""Import only new, locally prepared candidate artwork from a cumulative pack.
Dry run by default. The existing pack verifier owns all image/ZIP checks.
Never replaces an existing ID or publishes/commits anything.
"""
import argparse
import json
import pathlib
import subprocess
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
IMPORTER = ROOT / "scripts/import-journey-pack.py"


def select_candidates(items, existing, prepared):
    """Skip exact existing originals; reject mismatches before selecting anything."""
    by_id = {m["id"]: m for m in existing}
    if len(by_id) != len(existing):
        raise ValueError("Duplicate registered media ID")
    selected, skipped = [], []
    for m in items:
        aid = m["id"]
        old = by_id.get(aid)
        if old is not None:
            if old["originalSha256"] != m["originalSha256"] or any(
                old[k]["sha256"] != m[k]["sha256"] for k in ("thumb", "detail")
            ):
                raise ValueError("Existing artwork differs; separate review required: " + aid)
            skipped.append(aid)
            continue
        d = prepared.get(aid)
        if not d or d.get("status") != "prepared-candidate" or d.get("registered") is not False:
            raise ValueError("No prepared-candidate record for " + aid)
        if d["originalSha256"] != m["originalSha256"] or any(
            d[k]["sha256"] != m[k]["sha256"] for k in ("thumb", "detail")
        ):
            raise ValueError("Prepared artwork hash mismatch: " + aid)
        if d.get("sourceUrl") != m.get("sourceUrl"):
            raise ValueError("Prepared artwork source mismatch: " + aid)
        selected.append(aid)
    return selected, skipped


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pack", type=pathlib.Path)
    parser.add_argument("--apply", action="store_true", help="Register new candidates locally")
    parser.add_argument("--archive", type=pathlib.Path, help="Originals archive outside repository")
    args = parser.parse_args()
    if args.apply and not args.archive:
        parser.error("--apply requires --archive")
    pack = args.pack.resolve()
    base = [sys.executable, str(IMPORTER), str(pack)]
    # Validate the complete cumulative pack, before interpreting or changing records.
    subprocess.run(base, cwd=ROOT, check=True)
    with zipfile.ZipFile(pack) as z:
        items = json.loads(z.read("manifest.json"))["items"]
    existing = json.loads((ROOT / "src/data/journeyMedia.json").read_text(encoding="utf-8"))
    prepared = {}
    for p in sorted((ROOT / "artwork-drafts").glob("*.json")):
        row = json.loads(p.read_text(encoding="utf-8"))
        if row.get("status") == "prepared-candidate":
            if row["id"] in prepared or p.stem != row["id"]:
                raise ValueError("Invalid prepared record " + p.name)
            prepared[row["id"]] = row
    selected, skipped = select_candidates(items, existing, prepared)
    print("New candidates:", ", ".join(selected) or "none")
    print("Exact existing images skipped:", ", ".join(skipped) or "none")
    if not args.apply:
        print("Dry run; no changes.")
        return
    if not selected:
        print("Nothing to register; no changes.")
        return
    cmd = base + ["--archive", str(args.archive.resolve())]
    for aid in selected:
        cmd += ["--candidate-id", aid]
    subprocess.run(cmd, cwd=ROOT, check=True)
    print("Run npm run verify:art and inspect diffs before committing.")


if __name__ == "__main__":
    main()
