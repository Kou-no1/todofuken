import fs from "node:fs/promises";
import {pathToFileURL} from "node:url";
const hash=/^[a-f0-9]{64}$/;
const require=(ok,message)=>{if(!ok)throw Error(message);};
const validDate=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const nonempty=s=>typeof s==="string"&&s.trim().length>0;
export function reportCoverage(prefs,extra,media,drafts){
 const prefIds=new Set(prefs.map(p=>p.id));
 require(prefs.length===47&&prefIds.size===47,"Expected 47 distinct prefectures");
 const byId=new Map(prefs.map(p=>["place-"+p.id,p.id]));
 for(const r of extra){require(prefIds.has(r.prefectureId)&&!byId.has(r.id),"Invalid landmark "+r.id);byId.set(r.id,r.prefectureId);}
 require(byId.size===141,"Expected 141 landmarks");
 const registered=new Map(),external=new Map(),hashOwners=new Map();
 for(const m of media){
  if(!byId.has(m.id))continue;
  require(!registered.has(m.id)&&["approved","candidate"].includes(m.status)&&hash.test(m.originalSha256),"Invalid registered landmark "+m.id);
  registered.set(m.id,m);
  const owner=hashOwners.get(m.originalSha256);require(!owner||owner===m.id,"Reused original across landmark IDs "+m.id);hashOwners.set(m.originalSha256,m.id);
 }
 for(const d of drafts){
  require(byId.has(d.id)&&!external.has(d.id)&&d.id!=="place-hiroshima","Unknown or duplicate draft "+d.id);
  require(d.status==="draft"&&d.origin==="generated"&&validDate(d.generatedAt)&&validDate(d.checkedAt)&&d.checkedAt>=d.generatedAt&&hash.test(d.originalSha256),"Invalid draft metadata "+d.id);
  require(nonempty(d.alt)&&nonempty(d.reviewNote)&&nonempty(d.rightsNote)&&nonempty(d.sourceTitle)&&typeof d.sourceUrl==="string"&&d.sourceUrl.startsWith("https://"),"Missing review metadata "+d.id);
  require(Number.isInteger(d.originalWidth)&&Number.isInteger(d.originalHeight)&&Math.min(d.originalWidth,d.originalHeight)>=480&&d.originalWidth*d.originalHeight<=40_000_000&&d.originalPath===d.id+"/original.png","Invalid original "+d.id);
  for(const [key,limit] of [["thumb",320],["detail",960]]){
   const v=d[key];
   require(v&&hash.test(v.sha256)&&v.path==="atlas-art/"+d.id+"-"+key+"-"+v.sha256.slice(0,12)+".webp"&&Number.isInteger(v.bytes)&&v.bytes>0&&v.bytes<=450000&&Number.isInteger(v.width)&&Number.isInteger(v.height)&&v.width>0&&v.height>0&&v.width<=Math.min(limit,d.originalWidth)&&v.height<=Math.min(limit,d.originalHeight),"Invalid derivative "+d.id+" "+key);
  }
  const owner=hashOwners.get(d.originalSha256);require(!owner||owner===d.id,"Reused original across landmark IDs "+d.id);hashOwners.set(d.originalSha256,d.id);
  const existing=registered.get(d.id);
  require(!existing||existing.originalSha256===d.originalSha256,"Registered and draft originals differ; reconcile "+d.id);
  external.set(d.id,d);
 }
 const rows=prefs.map(p=>({id:p.id,name:p.name,regionId:p.regionId,approved:0,localCandidate:0,externalDraft:0,unmade:0}));
 const rowById=new Map(rows.map(r=>[r.id,r]));
 for(const [id,pref] of byId){
  const row=rowById.get(pref),m=registered.get(id);
  if(m?.status==="approved")row.approved++;
  else if(m?.status==="candidate")row.localCandidate++;
  else if(external.has(id))row.externalDraft++;
  else row.unmade++;
 }
 const keys=["approved","localCandidate","externalDraft","unmade"];
 const totals=Object.fromEntries(keys.map(k=>[k,rows.reduce((n,r)=>n+r[k],0)]));
 require(Object.values(totals).reduce((s,n)=>s+n,0)===141,"Coverage total mismatch");
 const prepared=r=>r.approved+r.localCandidate+r.externalDraft>0;
 return {totalLandmarks:141,totalPrefectures:47,totals,approvedPrefectures:rows.filter(r=>r.approved>0).length,preparedPrefectures:rows.filter(prepared).length,remainingPrefectures:rows.filter(r=>!prepared(r)).map(r=>r.id),rows};
}
async function main(){
 const source=await fs.readFile("src/data/prefectures.ts","utf8");
 const prefs=JSON.parse(source.slice(source.indexOf("[\n"),source.indexOf("\n];")+2));
 const json=async p=>JSON.parse(await fs.readFile(p,"utf8"));
 const [extra,media,index]=await Promise.all([json("src/data/landmarkEntries.json"),json("src/data/journeyMedia.json"),json("artwork-drafts/landmark-batch-index.json")]);
 require(index.schemaVersion===1&&Array.isArray(index.ids)&&new Set(index.ids).size===index.ids.length&&index.ids.every(id=>/^(landmark|place)-[a-z0-9-]+$/.test(id)),"Invalid draft index");
 require(index.pack&&/^todofuken_landmark_art_batch[0-9_]+\.zip$/.test(index.pack.file)&&hash.test(index.pack.sha256)&&Number.isSafeInteger(index.pack.bytes)&&index.pack.bytes>0,"Invalid archive reference");
 const drafts=await Promise.all(index.ids.map(async id=>{const d=await json("artwork-drafts/"+id+".json");require(d.id===id,"Draft filename mismatch "+id);return d;}));
 const report=reportCoverage(prefs,extra,media,drafts);
 const p=report.totals;
 console.log("Landmark coverage (metadata only):",JSON.stringify({approved:p.approved,localCandidate:p.localCandidate,externalDraft:p.externalDraft,unmade:p.unmade,approvedPrefectures:report.approvedPrefectures,preparedPrefectures:report.preparedPrefectures},null,2));
 console.table(report.rows);
 console.log("Still needs at least one original:",report.remainingPrefectures.join(", "));
 console.log("External archive bytes not available to CI; verification of real registered files is a separate gate.");
 await fs.mkdir("artifacts/qa",{recursive:true});
 await fs.writeFile("artifacts/qa/art-coverage.json",JSON.stringify({...report,externalArchive:index.pack,externalArchiveVerifiedByCI:false},null,2)+"\n");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
