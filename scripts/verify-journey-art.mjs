import fs from "node:fs/promises";
import path from "node:path";
import {createHash} from "node:crypto";
const entries=JSON.parse(await fs.readFile("src/data/journeyMedia.json","utf8"));
const prefSource=await fs.readFile("src/data/prefectures.ts","utf8");
const prefIds=new Set([...prefSource.matchAll(/"id": "([^"]+)"/g)].map(m=>m[1]));
if(prefIds.size!==47||!Array.isArray(entries))throw Error("Invalid catalogue");
const extraIds=new Set(JSON.parse(await fs.readFile("src/data/landmarkEntries.json","utf8")).map(r=>r.id));
const treasure=JSON.parse(await fs.readFile("src/data/treasureArt.json","utf8"));
for(const id of [...treasure.scenes,...treasure.stops]) extraIds.add(id);
const files=new Set();const ids=new Set();
const requireApproved=process.argv.includes("--require-approved");
for(const e of entries){
  const m=/^(food|craft|place|specialty)-(.+)$/.exec(e.id);
  if(!(m&&prefIds.has(m[2])||extraIds.has(e.id))||ids.has(e.id)||(requireApproved?e.status!=="approved":!["candidate","approved"].includes(e.status))||e.id==="place-hiroshima"||e.origin!=="generated"||!e.alt||!e.reviewNote||!e.rightsNote||!/^https:\/\//.test(e.sourceUrl)||!/^\d{4}-\d{2}-\d{2}$/.test(e.generatedAt)||!/^\d{4}-\d{2}-\d{2}$/.test(e.checkedAt)||!/^[0-9a-f]{64}$/.test(e.originalSha256)||!Number.isInteger(e.originalWidth)||!Number.isInteger(e.originalHeight)||e.originalWidth<1||e.originalHeight<1)throw Error("Invalid metadata "+e.id);
  ids.add(e.id);
  for(const k of ["thumb","detail"]){
    const v=e[k];if(!v||!new RegExp("^atlas-art/"+e.id+"-"+k+"-[0-9a-f]{12}\\.webp$").test(v.path)||files.has(v.path)||!Number.isInteger(v.width)||!Number.isInteger(v.height)||v.width<1||v.height<1||v.width>e.originalWidth||v.height>e.originalHeight||v.bytes<1||v.bytes>450000)throw Error("Invalid variant "+e.id+" "+k);
    const bytes=await fs.readFile(path.join("public",v.path));
    const digest=createHash("sha256").update(bytes).digest("hex");
    if(bytes.length!==v.bytes||digest!==v.sha256||!v.path.endsWith(digest.slice(0,12)+".webp")||bytes.toString("ascii",0,4)!=="RIFF"||bytes.toString("ascii",8,12)!=="WEBP")throw Error("Image/hash mismatch "+v.path);
    files.add(v.path);
  }
}
let actual=[];try{actual=await fs.readdir("public/atlas-art");}catch(e){if(e.code!=="ENOENT")throw e;}
for(const name of actual)if(name!==".gitkeep"&&!files.has("atlas-art/"+name))throw Error("Unexpected unregistered public asset "+name);
console.log("Atlas media: "+ids.size+" registered ("+entries.filter(e=>e.status==="approved").length+" approved, "+entries.filter(e=>e.status==="candidate").length+" candidate) / "+files.size+" local WebP files");
