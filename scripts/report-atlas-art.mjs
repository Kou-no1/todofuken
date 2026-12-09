import fs from "node:fs/promises";
const root=new URL("../",import.meta.url);
const read=async p=>fs.readFile(new URL(p,root),"utf8");
function rows(s,marker,end){
 const i=s.indexOf("[\n",s.indexOf(marker));if(i<0)throw Error("Missing data "+marker);
 const j=s.indexOf(end,i);if(j<0)throw Error("Missing end "+marker);
 return JSON.parse(s.slice(i,j+2));
}
const pref=rows(await read("src/data/prefectures.ts"),"export const prefectures","\n];");
const reg=rows(await read("src/data/regionalStudy.ts"),"export const regionalStudy","\n];");
const prod=rows(await read("src/data/productionStudy.ts"),"export const productionStudy","\n];");
const place=rows(await read("src/data/journeyCatalog.ts"),"const placeRows","\n] as const;");
const extraFood=JSON.parse(await read("src/data/regionalFoodEntries.json"));
const extraPlace=JSON.parse(await read("src/data/landmarkEntries.json"));
const media=JSON.parse(await read("src/data/journeyMedia.json"));
const byMedia=new Map(media.map(m=>[m.id,m]));
const records=[];
for(const p of pref){
 const base=[{id:"place-"+p.id,kind:"place",name:place.find(r=>r.id===p.id).name},{id:"specialty-"+p.id,kind:"specialty",name:prod.find(r=>r.id===p.id).name},{id:"food-"+p.id,kind:"food",name:reg.find(r=>r.id===p.id).food}];
 for(const r of [...base,...extraPlace.filter(r=>r.prefectureId===p.id),...extraFood.filter(r=>r.prefectureId===p.id)])records.push({...r,prefectureId:p.id,prefecture:p.name,region:p.regionId});
}
const report=records.map(r=>{const m=byMedia.get(r.id);return {id:r.id,prefecture:r.prefecture,region:r.region,kind:r.kind,name:r.name,status:m?.status??(r.id==="place-hiroshima"?"separate-review":"missing"),originalWidth:m?.originalWidth??null,originalHeight:m?.originalHeight??null,sourceUrl:r.sourceUrl??m?.sourceUrl??null};});
if(new Set(report.map(r=>r.id)).size!==report.length)throw Error("Duplicate catalog ID");
const count=list=>({total:list.length,registered:list.filter(r=>r.status==="candidate"||r.status==="approved").length,approved:list.filter(r=>r.status==="approved").length,candidate:list.filter(r=>r.status==="candidate").length,missing:list.filter(r=>r.status==="missing").length,separateReview:list.filter(r=>r.status==="separate-review").length});
const summary=Object.fromEntries(["place","specialty","food"].map(k=>[k,count(report.filter(r=>r.kind===k))]));
const missing=report.filter(r=>r.status==="missing");
const priority=missing.map(r=>({...r,priority:report.some(x=>x.prefecture===r.prefecture&&["approved","candidate"].includes(x.status))?2:1})).sort((a,b)=>a.priority-b.priority);
if(process.argv.includes("--json"))console.log(JSON.stringify({total:count(report),summary,queue:priority,records:report},null,2));
else{console.table(summary);console.log("Overall",count(report));console.log("Priority 1: prefectures with no illustrations",new Set(priority.filter(r=>r.priority===1).map(r=>r.prefecture)).size);}
