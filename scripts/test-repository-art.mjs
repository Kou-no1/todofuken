import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { verifyImages } from "./verify-repository-art.mjs";

const webp = Buffer.from("RIFF1234WEBP");
const sha256 = createHash("sha256").update(webp).digest("hex");
const thumb = { path: "atlas-art/place-test-thumb.webp", sha256 };
const detail = { path: "atlas-art/place-test-detail.webp", sha256 };
const approved = { id: "place-test", status: "approved", thumb, detail };

test("checks both deployed and source variants against approved hashes", () => {
  const paths = ["public", "docs"].flatMap(dir => [thumb, detail].map(v => dir + "/" + v.path));
  assert.equal(verifyImages([approved], paths, () => webp), 4);
  assert.throws(() => verifyImages([approved], paths, () => Buffer.from("changed")), /hash mismatch/);
  assert.throws(() => verifyImages([{ ...approved, status: "candidate" }], paths, () => webp), /Unapproved/);
});

test("rejects images anywhere in Git, including renamed originals and copies outside approved paths", () => {
  for (const file of ["docs/extra.webp", "public/tmp/新規.PNG", "artwork-drafts/a.jpg", "photo.AvIf", "icons/draft.svg"]) {
    assert.throws(() => verifyImages([approved], [file], () => Buffer.alloc(0)), /Unregistered image/);
  }
  for (const bytes of [webp, Buffer.from([137, 80, 78, 71]), Buffer.from([255, 216, 255]), Buffer.from("<svg/>")]) {
    assert.throws(() => verifyImages([approved], ["nested/renamed.dat"], () => bytes), /Unregistered image/);
  }
  assert.throws(() => verifyImages([], ["icons/icon-192.png"], () => webp), /hash mismatch/);
});

test("permits draft metadata without the image files", () => {
  const json = Buffer.from('{"status":"draft","originalPath":"draft/original.png"}');
  assert.equal(verifyImages([], ["artwork-drafts/draft.json"], () => json), 0);
});
