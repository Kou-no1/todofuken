import {landmarkById,landmarkRecords,landmarksForPrefecture,type LandmarkRecord} from "../data/landmarkCatalog";
import {prefectures} from "../data/prefectures";
import {mediaFor} from "../data/journeyMedia";

export const LANDMARK_PROGRESS_KEY="pref-puzzle:landmarks:v1";
export type LandmarkProgress={schemaVersion:1;completed:string[]};
export type LandmarkStudyFilter="all"|"todo"|"done";
export const emptyLandmarkProgress=():LandmarkProgress=>({schemaVersion:1,completed:[]});

// IDs removed or renamed in a later catalogue must not invalidate a child's whole record or backup.
// Keep any well-formed ID as stored data; counts and filters only use IDs in the current catalogue.
export const MAX_LANDMARK_PROGRESS_IDS=2000;
const LANDMARK_ID=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isStoredLandmarkId=(id:unknown):id is string=>typeof id==="string"&&id.length<=80&&LANDMARK_ID.test(id);
export function parseLandmarkProgress(raw:string):LandmarkProgress|null{
 try{
  const v=JSON.parse(raw);
  if(!v||v.schemaVersion!==1||!Array.isArray(v.completed)||v.completed.length>MAX_LANDMARK_PROGRESS_IDS||
     !v.completed.every(isStoredLandmarkId))return null;
  return {schemaVersion:1,completed:[...new Set<string>(v.completed)]};
 }catch{return null;}
}
export function mergeLandmarkProgress(a:LandmarkProgress,b:LandmarkProgress):LandmarkProgress{
 const all=[...new Set([...a.completed,...b.completed])];
 if(all.length<=MAX_LANDMARK_PROGRESS_IDS)return {schemaVersion:1,completed:all};
 // Stay parseable: keep every current-catalogue ID first, then as many retired IDs as fit.
 return {schemaVersion:1,completed:[...all.filter(id=>landmarkById.has(id)),...all.filter(id=>!landmarkById.has(id))].slice(0,MAX_LANDMARK_PROGRESS_IDS)};
}
export function completeLandmark(progress:LandmarkProgress,id:string):LandmarkProgress{
 if(!landmarkById.has(id)||progress.completed.includes(id))return progress;
 return {schemaVersion:1,completed:[...progress.completed,id]};
}
export function loadLandmarkProgress():LandmarkProgress{
 try{return parseLandmarkProgress(globalThis.localStorage?.getItem(LANDMARK_PROGRESS_KEY)??"")??emptyLandmarkProgress();}
 catch{return emptyLandmarkProgress();}
}
// Merge the latest valid on-device snapshot before writing. Never overwrite corrupt or future schemas.
export function persistLandmarkProgress(progress:LandmarkProgress):{progress:LandmarkProgress;saved:boolean}{
 const checked=parseLandmarkProgress(JSON.stringify(progress));
 if(!checked)return {progress,saved:false};
 try{
  const storage=globalThis.localStorage;if(!storage)return {progress:checked,saved:false};
  const raw=storage.getItem(LANDMARK_PROGRESS_KEY);
  const existing=raw===null?emptyLandmarkProgress():parseLandmarkProgress(raw);
  if(!existing)return {progress:checked,saved:false};
  const merged=mergeLandmarkProgress(existing,checked);
  try{storage.setItem(LANDMARK_PROGRESS_KEY,JSON.stringify(merged));return {progress:merged,saved:true};}
  catch{return {progress:merged,saved:false};}
 }catch{return {progress:checked,saved:false};}
}
export function landmarkStudyStats(progress:LandmarkProgress){
 const completed=new Set(progress.completed.filter(id=>landmarkById.has(id)));
 const prefectureCounts=Object.fromEntries(prefectures.map(p=>[p.id,landmarksForPrefecture(p.id).filter(r=>completed.has(r.id)).length]));
 return {completed:completed.size,total:landmarkRecords.length,prefectureCounts,completePrefectures:prefectures.filter(p=>{const list=landmarksForPrefecture(p.id);return list.length>0&&list.every(r=>completed.has(r.id));}).length};
}
export function filterLandmarkStudy(records:readonly LandmarkRecord[],progress:LandmarkProgress,study:LandmarkStudyFilter,illustratedOnly=false){
 const completed=new Set(progress.completed);
 return records.filter(r=>(study==="all"||(study==="done"?completed.has(r.id):!completed.has(r.id)))&&(!illustratedOnly||!!mediaFor(r.id)));
}
export function nextUnfinishedLandmark(records:readonly LandmarkRecord[],progress:LandmarkProgress,afterId?:string){
 const index=records.findIndex(r=>r.id===afterId);
 const ordered=[...records.slice(index+1),...records.slice(0,index+1)];
 return ordered.find(r=>!progress.completed.includes(r.id));
}
export function landmarkInquiry(record:LandmarkRecord){
 if(record.observe)return record.observe;
 if(record.category==="自然")return "地図や写真を見て、地形・気候・生き物のうち、地域の自然の特徴を一つ見つけよう。";
 if(record.category==="歴史")return "いつごろ、どんな人たちが関わった場所なのかを調べて、今の地域とのつながりを考えよう。";
 if(record.category==="祭り")return "行事を支える人や道具を調べ、地域の人々が伝統を受け継ぐ工夫を考えよう。";
 if(record.category==="平和学習")return "資料を読み、平和の大切さについて考えたことを、自分の言葉で伝えてみよう。";
 return "地域の地図や資料を見て、ここでの人々のくらしや仕事の特徴を一つ見つけよう。";
}
