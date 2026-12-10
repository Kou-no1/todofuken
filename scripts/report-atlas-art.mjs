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
const craft=rows(await read("src/data/journeyCatalog.ts"),"const craftRows","\n] as const;");
const visualPlan=JSON.parse(await read("src/data/atlasVisualPlan.json"));
const all=process.argv.includes("--all")||process.argv.includes("--prompts")||process.argv.includes("--require-complete")||process.argv.includes("--batches")||process.argv.includes("--prepared");
const flag=name=>{const matches=process.argv.slice(2).filter(a=>a.startsWith(name+"="));if(matches.length>1)throw Error("Duplicate option "+name);return matches[0]?.slice(name.length+1);};
const regionFilter=flag("--region"),stageFilter=flag("--stage"),limit=flag("--limit");
const stages=["cover","catalog","context"];
if(regionFilter&&!new Set(["all",...pref.map(p=>p.regionId)]).has(regionFilter))throw Error("Unknown region "+regionFilter);
if(stageFilter&&!stages.includes(stageFilter))throw Error("Unknown stage "+stageFilter);
if(limit!==undefined&&(!/^\d+$/.test(limit)||Number(limit)<1||Number(limit)>568))throw Error("Invalid limit");
if((regionFilter||stageFilter||limit!==undefined)&&!process.argv.includes("--prompts"))throw Error("Filters require --prompts");
const extraFood=JSON.parse(await read("src/data/regionalFoodEntries.json"));
const extraPlace=JSON.parse(await read("src/data/landmarkEntries.json"));
const media=JSON.parse(await read("src/data/journeyMedia.json"));
const byMedia=new Map(media.map(m=>[m.id,m]));
// A locally prepared pack is not a registered image. Do not regenerate it automatically.
const preparedById=new Map();
let drafts=[];try{drafts=await fs.readdir(new URL("artwork-drafts/",root));}catch(e){if(e.code!=="ENOENT")throw e;}
for(const file of drafts.filter(n=>n.endsWith(".json")).sort()){
 const d=JSON.parse(await read("artwork-drafts/"+file));
 if(d.status!=="prepared-candidate"||d.packStatus!=="prepared-local-not-imported"||d.registered!==false)continue;
 if(file!==d.id+".json"||preparedById.has(d.id)||!/^[-a-z0-9]+$/.test(d.id)||!/^[-a-zA-Z0-9_.]+\.zip$/.test(d.packFile)||!/^[a-f0-9]{64}$/.test(d.originalSha256))throw Error("Invalid prepared artwork record "+file);
 if(!byMedia.has(d.id))preparedById.set(d.id,d);
}
const records=[];
for(const p of pref){
 const base=[{id:"place-"+p.id,kind:"place",name:place.find(r=>r.id===p.id).name},{id:"specialty-"+p.id,kind:"specialty",name:prod.find(r=>r.id===p.id).name},{id:"food-"+p.id,kind:"food",name:reg.find(r=>r.id===p.id).food}];
 for(const r of [...base,...extraPlace.filter(r=>r.prefectureId===p.id),...extraFood.filter(r=>r.prefectureId===p.id)])records.push({...r,prefectureId:p.id,prefecture:p.name,region:p.regionId});
}
if(all){
 for(const p of pref){const c=craft.find(r=>r.id===p.id);if(!c)throw Error("Missing craft "+p.id);records.push({id:"craft-"+p.id,kind:"craft",name:c.name,category:c.category,prefectureId:p.id,prefecture:p.name,region:p.regionId,sourceUrl:"https://kougeihin.jp/craft/"});}
 for(const r of visualPlan){const p=pref.find(p=>p.id===r.prefectureId);if(!p&&r.kind!=="agri-sector")throw Error("Unknown prefecture "+r.id);records.push({...r,prefecture:p?.name??"全国共通",region:p?.regionId??"all"});}
}
const report=records.map(r=>{const m=byMedia.get(r.id),d=preparedById.get(r.id);return {id:r.id,prefecture:r.prefecture,region:r.region,kind:r.kind,name:r.name,status:m?.status??(r.id==="place-hiroshima"?"separate-review":d?"prepared":"missing"),originalWidth:m?.originalWidth??d?.originalWidth??null,originalHeight:m?.originalHeight??d?.originalHeight??null,packFile:d?.packFile??null,sourceUrl:r.sourceUrl??m?.sourceUrl??(r.kind==="food"?"https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/":r.kind==="specialty"?"https://www.maff.go.jp/j/shokusan/gi_act/register/":r.kind==="place"?"https://www.japan.travel/en/destinations/":null),brief:r.brief??null,aspect:r.aspect??"4:3",subject:r.subject??r.name,prefectureId:r.prefectureId??null,productionBatch:r.productionBatch??null,sourceStatus:r.sourceStatus??"reference-candidate"};});
if(new Set(report.map(r=>r.id)).size!==report.length)throw Error("Duplicate catalog ID");
const count=list=>({total:list.length,registered:list.filter(r=>r.status==="candidate"||r.status==="approved").length,approved:list.filter(r=>r.status==="approved").length,candidate:list.filter(r=>r.status==="candidate").length,missing:list.filter(r=>r.status==="missing").length,prepared:list.filter(r=>r.status==="prepared").length,separateReview:list.filter(r=>r.status==="separate-review").length});
const summary=Object.fromEntries((all?["place","specialty","food","craft","prefecture","capital","feature","theme","industry-product","agri-sector"]:["place","specialty","food"]).map(k=>[k,count(report.filter(r=>r.kind===k))]));
const missing=report.filter(r=>r.status==="missing");
const stageOf=r=>["prefecture","capital"].includes(r.kind)?"cover":["place","specialty","food","craft"].includes(r.kind)?"catalog":"context";
const order=new Map(pref.map((p,i)=>[p.id,i]));
const kinds=["prefecture","capital","place","specialty","food","craft","feature","theme","industry-product","agri-sector"];
const priority=missing.map(r=>({...r,stage:stageOf(r),priority:stages.indexOf(stageOf(r))+1})).sort((a,b)=>a.priority-b.priority||(order.get(a.prefectureId)??99)-(order.get(b.prefectureId)??99)||kinds.indexOf(a.kind)-kinds.indexOf(b.kind)||a.id.localeCompare(b.id));
const selected=priority.filter(r=>(!regionFilter||regionFilter==="all"||r.region===regionFilter)&&(!stageFilter||r.stage===stageFilter)).slice(0,limit===undefined?undefined:Number(limit));
if(all&&report.length!==568)throw Error("Expected 568 current visual targets, got "+report.length);
const styles={
 place:"名所の特徴が読み取れる、自然な光と奥行きのある風景・建造物・文化の観察画。祭りは公式資料で衣装・道具・場面を確認。",
 specialty:"特産品の全体と特徴的な断面または質感が分かる図鑑の静物画。品種・産地を画像だけで同定できるとしない。",
 food:"器と料理全体が収まり、食材や盛り付けが読み取れる料理図鑑の精密な静物画。地方差を確認し調理手順は描かない。",
 craft:"工芸品を単体で大きく描く。実際の素材、技法、色柄、形を資料で確認。ブランドロゴや文字の再現は避ける。",
 prefecture:"地域への入口となる臨場感のある風景画。地図や境界、複数の別地点を一つの実景に合成しない。",
 capital:"県庁所在地の都市景観・公共空間の観察画。建物の形や街並みは個別公式資料で確認。",
 feature:"地形と暮らし・産業の関係が分かる観察画。流路・範囲・標高など地図上の事実は描き込まない。",
 theme:"地形・農業・工業の代表的な学習場面を一枚の自然な構図で描く。統計や採点情報は画像に含めない。",
 "industry-product":"代表的な製品またはものづくりの場面。",
 "agri-sector":"農業部門を理解するための全国共通参考画。"
};
if(process.argv.includes("--prompts")){
 console.log(JSON.stringify(selected.map(r=>({id:r.id,name:r.name,prefecture:r.prefecture,subject:r.subject,region:r.region,stage:r.stage,productionBatch:r.productionBatch,aspect:r.aspect,sourceCandidate:r.sourceUrl,sourceStatus:r.sourceStatus,reviewRequired:true,originalFile:r.id+".png",prompt:"GPT Images用・独自の教育図鑑原画。題材："+r.subject+"（"+r.prefecture+"）。"+(r.brief??styles[r.kind])+"。写実的で精細な博物画・地理図鑑風、自然な色と光、観察対象が明瞭、余計な装飾なし。文字・ラベル・画面UI・地図・ロゴ・透かしなし。構図 "+r.aspect+"、題材を切らず一枚の原画にする。生成前に個別の公式資料で外観を照合すること。実写や正確な地図と誤認させない。"})),null,2));
}else if(process.argv.includes("--prepared")){
 console.log(JSON.stringify(report.filter(r=>r.status==="prepared").map(r=>({id:r.id,subject:r.subject,prefecture:r.prefecture,packFile:r.packFile,originalSha256:preparedById.get(r.id).originalSha256,action:"import-candidate",registered:false})),null,2));
}else if(process.argv.includes("--batches")){
 const group=[...new Set(priority.map(r=>r.region))].map(region=>({region,...Object.fromEntries(stages.map(stage=>[stage,priority.filter(r=>r.region===region&&r.stage===stage).length]))}));
 console.log(JSON.stringify(group,null,2));
}else if(process.argv.includes("--require-complete")){
 const pending=report.filter(r=>r.status!=="approved"&&r.status!=="separate-review");
 console.table(summary);console.log("Pending",pending.length,"Separate review",report.filter(r=>r.status==="separate-review").length);
 if(pending.length)process.exitCode=1;
}else if(process.argv.includes("--json"))console.log(JSON.stringify({total:count(report),summary,queue:priority,records:report},null,2));
else{console.table(summary);console.log("Overall",count(report));console.log("Missing cover subjects",priority.filter(r=>r.stage==="cover").length);}
