import assert from "node:assert/strict";
import {test} from "node:test";
import fs from "node:fs/promises";
import {reportCoverage} from "./audit-art-coverage.mjs";
const s=await fs.readFile("src/data/prefectures.ts","utf8");
const prefs=JSON.parse(s.slice(s.indexOf("[\n"),s.indexOf("\n];")+2));
const extra=JSON.parse(await fs.readFile("src/data/landmarkEntries.json","utf8"));
const d=JSON.parse(await fs.readFile("artwork-drafts/landmark-fukushima-ouchijuku.json","utf8"));
test("counts an external draft without claiming publication",()=>{
 const r=reportCoverage(prefs,extra,[],[d]);
 assert.deepEqual(r.totals,{approved:0,localCandidate:0,externalDraft:1,unmade:140});
 assert.equal(r.preparedPrefectures,1);assert.equal(r.approvedPrefectures,0);
 assert.equal(r.rows.find(p=>p.id==="fukushima").externalDraft,1);
});
test("a matching registered original is counted only once",()=>{
 for(const status of ["approved","candidate"]){
  const r=reportCoverage(prefs,extra,[{...d,status}],[d]);
  assert.equal(r.totals.externalDraft,0);assert.equal(r.totals.unmade,140);
  assert.equal(r.totals[status==="approved"?"approved":"localCandidate"],1);
  assert.equal(r.preparedPrefectures,1);
 }
});
test("rejects unknown IDs, duplicate drafts, conflicting originals and invalid derivatives",()=>{
 assert.throws(()=>reportCoverage(prefs,extra,[],[{...d,id:"unknown"}]));
 assert.throws(()=>reportCoverage(prefs,extra,[],[d,d]));
 assert.throws(()=>reportCoverage(prefs,extra,[{...d,status:"approved",originalSha256:"a".repeat(64)}],[d]));
 assert.throws(()=>reportCoverage(prefs,extra,[],[{...d,thumb:{...d.thumb,width:321}}]));
 assert.throws(()=>reportCoverage(prefs,extra,[],[{...d,checkedAt:"2026-02-30"}]));
});
