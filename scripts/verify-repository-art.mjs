import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// The only non-illustration images are the existing PWA icons. Pin their
// contents as well as their paths so an icon cannot be replaced by a draft.
const icons = new Map();
for (const dir of ["icons", "public/icons", "docs/icons"]) {
  icons.set(`${dir}/apple-touch-icon.png`, "4a56b72e160bd5c539294a0663ae2acd7b699b082be9f55dde7dcc4138dcf75c");
  // Favicons are downscaled from icon-512.png (Pillow LANCZOS).
  icons.set(`${dir}/favicon-16.png`, "86a2418d5d74e2e4395984ee01028610283a93a873350db457f591d197e8fe1f");
  icons.set(`${dir}/favicon-32.png`, "2346eab9ec5428e028e763f118d2b0f7b74b96ffc4d6355ad6bd374483059e02");
  for (const name of ["icon", "maskable"]) {
    icons.set(`${dir}/${name}-192.png`, "fc35981c71cee5cba506b0c198d10400ccb28f8df2340733f18c7b22337c5562");
    icons.set(`${dir}/${name}-512.png`, "b79c329d2a314c2e79f9602e0656b7291aa8e104356c5fef379c92966d0c5dd6");
  }
}

function isImage(file, bytes) {
  if (/\.(?:webp|png|apng|jpe?g|jfif|jpe|gif|avif|heic|heif|svgz?|bmp|tiff?|ico|jxl|psd|dng|jp2|jxr)$/i.test(file)) return true;
  // Also catch the raster originals and derivatives if renamed without an extension.
  const header = bytes.subarray(0, 32).toString("latin1");
  return /^(?:\x89PNG|\xff\xd8\xff|GIF8|BM|II\x2a\0|MM\0\x2a|8BPS|\xff\x0a)/.test(header)
    || /^RIFF[\s\S]{4}WEBP/.test(header)
    || /^....ftyp(?:avif|avis|heic|heix|mif1|heif)/s.test(header)
    || /^\s*(?:<\?xml[^>]*>\s*)?<svg\b/i.test(bytes.subarray(0, 1024).toString());
}

export function verifyImages(media, files, read) {
  const allowed = new Map(icons);
  const modes = JSON.parse(readFileSync(new URL("./mode-images.json", import.meta.url), "utf8"));
  for (const [name, hash] of Object.entries(modes)) {
    if (!/^(mode|sub)_[a-z]+\.webp$/.test(name)) throw Error("Invalid mode image: "+name);
    for (const dir of ["public","docs"]) allowed.set(dir+"/assets/images/modes/"+name,hash);
  }
  for (const entry of media) {
    if (entry.status !== "approved") throw Error(`Unapproved catalogue entry: ${entry.id}`);
    for (const variant of [entry.thumb, entry.detail]) {
      for (const dir of ["public", "docs"]) {
        allowed.set(`${dir}/${variant.path}`, variant.sha256);
      }
    }
  }

  let verified = 0;
  for (const file of files) {
    const bytes = read(file);
    if (!allowed.has(file)) {
      if (isImage(file, bytes)) throw Error(`Unregistered image: ${file}`);
      continue;
    }
    if (createHash("sha256").update(bytes).digest("hex") !== allowed.get(file)) {
      throw Error(`Image hash mismatch: ${file}`);
    }
    if (!icons.has(file)) verified++;
  }
  return verified;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const media = JSON.parse(readFileSync("src/data/journeyMedia.json", "utf8"));
  const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
  const count = verifyImages(media, files, file => {
    if (!lstatSync(file).isFile()) throw Error(`Expected regular file: ${file}`);
    return readFileSync(file);
  });
  console.log(`Checked ${files.length} tracked files. ${media.length} approved subjects, ${count} matching WebP files across public/ and docs/.`);
}
