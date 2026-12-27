import {INQUIRY_KEY,parseInquiry,mergeInquiry,type Inquiry} from "./inquiry";
import {TREASURE_KEY,parseCollection,mergeCollection,type Collection} from "./treasureProgress";
import {prefectureById} from "../data/prefectures";
import {regionById} from "../data/regions";
import {LANDMARK_PROGRESS_KEY,parseLandmarkProgress,mergeLandmarkProgress,type LandmarkProgress} from "./landmarkProgress";
import {mapFeatureById} from "../data/landIndustryMap";
import {ATLAS_PROGRESS_KEY,parseAtlasProgress,mergeAtlasProgress} from "./atlasProgress";
import {CAPITAL_MAP_KEY,parseCapitalMapRecord,mergeCapitalMapRecord} from "./capitalMapMission";
import {GEO_TEST_KEY,parseGeoProgress,type GeoProgress} from "./geographyTest";
import {HANDWRITING_PROGRESS_KEY} from "./handwriting";
import {LEARNING_PROGRESS_KEY,type LearningProgress} from "./learningProgress";
import type {HandwritingProgress} from "../types/handwriting";
import type {BestTimeRecord,GameMode} from "../types/puzzle";

export const FEATURE_MAP_KEY="pref-puzzle:feature-map:v1";
export const BACKUP_FORMAT="manabitane-todofuken-learning";
export const MAX_BACKUP_BYTES=5*1024*1024;
const BEST="pref-puzzle:best:";
const knownKeys=[INQUIRY_KEY,TREASURE_KEY,ATLAS_PROGRESS_KEY,CAPITAL_MAP_KEY,GEO_TEST_KEY,HANDWRITING_PROGRESS_KEY,LEARNING_PROGRESS_KEY,FEATURE_MAP_KEY,LANDMARK_PROGRESS_KEY] as const;
const nationalModes=["prefecture-national","prefecture-national-master","prefecture-national-color","prefecture-learn-national"];
const regionalModes=["prefecture-region","prefecture-learn-region"];
const quizModes=["capital-quiz","capital-quiz-special","capital-label","capital-pin"];
export type LearningBackup={format:typeof BACKUP_FORMAT;schemaVersion:1;exportedAt:string;records:Record<string,string>};
type StoragePort=Pick<Storage,"length"|"key"|"getItem"|"setItem"|"removeItem">;
type FeatureProgress={schemaVersion:1;solved:string[]};
type Data=Inquiry|Collection|NonNullable<ReturnType<typeof parseAtlasProgress>>|NonNullable<ReturnType<typeof parseCapitalMapRecord>>|GeoProgress|LearningProgress|HandwritingProgress|FeatureProgress|LandmarkProgress|BestTimeRecord;

const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const validDate=(v:unknown):v is string=>typeof v==="string"&&Number.isFinite(Date.parse(v));
function dateKey(value:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const t=new Date(value+"T00:00:00Z");return Number.isFinite(t.getTime())&&t.toISOString().slice(0,10)===value;
}
function bestKey(key:string):{mode:GameMode;regionId?:string;challengeId?:string}|null{
 if(!key.startsWith(BEST))return null;
 const [mode,scope,...rest]=key.slice(BEST.length).split(":");
 if(rest.length)return null;
 if(nationalModes.includes(mode)&&scope===undefined)return {mode:mode as GameMode};
 if(regionalModes.includes(mode)&&scope&&regionById.has(scope))return {mode:mode as GameMode,regionId:scope};
 if(quizModes.includes(mode)&&scope==="national")return {mode:mode as GameMode};
 if(quizModes.includes(mode)&&scope&&regionById.has(scope))return {mode:mode as GameMode,regionId:scope};
 if(mode==="prefecture-daily"&&scope&&dateKey(scope))return {mode,challengeId:scope};
 return null;
}
export function isLearningKey(key:string){return (knownKeys as readonly string[]).includes(key)||bestKey(key)!==null;}
function ids(value:unknown,valid:(id:string)=>boolean):string[]|null{
 return Array.isArray(value)&&value.every(id=>typeof id==="string"&&valid(id))?[...new Set<string>(value)]:null;
}
function union(a:readonly string[],b:readonly string[]){return [...new Set([...a,...b])];}
export function parseFeatureProgress(raw:string):FeatureProgress|null{
 try{const v=JSON.parse(raw);if(v?.schemaVersion!==1)return null;const solved=ids(v.solved,id=>mapFeatureById.has(id));return solved?{schemaVersion:1,solved}:null;}catch{return null;}
}
function parseRecord(key:string,raw:string):Data|null{
 if(key===INQUIRY_KEY)return parseInquiry(raw);
 if(key===TREASURE_KEY)return parseCollection(raw);
 if(key===ATLAS_PROGRESS_KEY)return parseAtlasProgress(raw);
 if(key===CAPITAL_MAP_KEY)return parseCapitalMapRecord(raw);
 if(key===GEO_TEST_KEY)return parseGeoProgress(raw);
 if(key===FEATURE_MAP_KEY)return parseFeatureProgress(raw);
 if(key===LANDMARK_PROGRESS_KEY)return parseLandmarkProgress(raw);
 try{
  const v:unknown=JSON.parse(raw);if(!object(v))return null;
  if(key===HANDWRITING_PROGRESS_KEY){
   const prefecture=ids(v.prefecture,id=>prefectureById.has(id)),capital=ids(v.capital,id=>prefectureById.has(id));
   return prefecture&&capital?{prefecture,capital}:null;
  }
  if(key===LEARNING_PROGRESS_KEY){
   const progress:LearningProgress={};
   for(const [id,e] of Object.entries(v)){
    if(!prefectureById.has(id)||!object(e)||!Number.isSafeInteger(e.mistakes)||Number(e.mistakes)<0||!Number.isInteger(e.cleanStreak)||Number(e.cleanStreak)<0||Number(e.cleanStreak)>2||typeof e.needsReview!=="boolean"||!validDate(e.lastPracticedAt))return null;
    progress[id]={mistakes:Number(e.mistakes),cleanStreak:Number(e.cleanStreak),needsReview:e.needsReview,lastPracticedAt:e.lastPracticedAt};
   }
   return progress;
  }
  const spec=bestKey(key);
  if(!spec||v.mode!==spec.mode||v.regionId!==spec.regionId||v.challengeId!==spec.challengeId||typeof v.bestTimeSeconds!=="number"||!Number.isFinite(v.bestTimeSeconds)||v.bestTimeSeconds<0||!Number.isSafeInteger(v.bestMistakes)||Number(v.bestMistakes)<0||!validDate(v.achievedAt))return null;
  return {...spec,bestTimeSeconds:v.bestTimeSeconds,bestMistakes:Number(v.bestMistakes),achievedAt:v.achievedAt};
 }catch{return null;}
}
function mergeRecord(key:string,current:Data,incoming:Data):Data{
 if(key===INQUIRY_KEY)return mergeInquiry(current as Inquiry,incoming as Inquiry);
 if(key===TREASURE_KEY)return mergeCollection(current as Collection,incoming as Collection);
 if(key===ATLAS_PROGRESS_KEY)return mergeAtlasProgress(current as NonNullable<ReturnType<typeof parseAtlasProgress>>,incoming as NonNullable<ReturnType<typeof parseAtlasProgress>>);
 if(key===CAPITAL_MAP_KEY)return mergeCapitalMapRecord(current as NonNullable<ReturnType<typeof parseCapitalMapRecord>>,incoming as NonNullable<ReturnType<typeof parseCapitalMapRecord>>);
 if(key===FEATURE_MAP_KEY)return {schemaVersion:1,solved:union((current as FeatureProgress).solved,(incoming as FeatureProgress).solved)};
 if(key===LANDMARK_PROGRESS_KEY)return mergeLandmarkProgress(current as LandmarkProgress,incoming as LandmarkProgress);
 if(key===HANDWRITING_PROGRESS_KEY){const a=current as HandwritingProgress,b=incoming as HandwritingProgress;return {prefecture:union(a.prefecture,b.prefecture),capital:union(a.capital,b.capital)};}
 if(key===LEARNING_PROGRESS_KEY){
  const a=current as LearningProgress,b=incoming as LearningProgress,merged={...a};
  for(const [id,item] of Object.entries(b)){
   const old=merged[id];
   if(!old){merged[id]=item;continue;}
   const latest=Date.parse(item.lastPracticedAt)>Date.parse(old.lastPracticedAt)?item:old;
   merged[id]={...latest,mistakes:Math.max(old.mistakes,item.mistakes)};
  }
  return merged;
 }
 if(key===GEO_TEST_KEY){
  const a=current as GeoProgress,b=incoming as GeoProgress,items={...a.items};
  // Histories may overlap; adding would double-count repeated imports.
  // Without per-attempt dates, prefer the record with more attempts; ties keep this device.
  for(const [id,item] of Object.entries(b.items))if(!items[id]||item.attempts>items[id].attempts)items[id]=item;
  return {schemaVersion:1,items};
 }
 const a=current as BestTimeRecord,b=incoming as BestTimeRecord;
 return b.bestTimeSeconds<a.bestTimeSeconds||(b.bestTimeSeconds===a.bestTimeSeconds&&b.bestMistakes<a.bestMistakes)?b:a;
}
export function parseLearningBackup(raw:string):LearningBackup|null{
 if(raw.length>MAX_BACKUP_BYTES)return null;
 try{
  const v:unknown=JSON.parse(raw);
  if(!object(v)||v.format!==BACKUP_FORMAT||v.schemaVersion!==1||!validDate(v.exportedAt)||!object(v.records))return null;
  const entries=Object.entries(v.records);
  if(entries.length>20000)return null;
  const records:Record<string,string>={};
  for(const [key,value] of entries){
   if(!isLearningKey(key)||typeof value!=="string")return null;
   const parsed=parseRecord(key,value);if(!parsed)return null;
   records[key]=JSON.stringify(parsed);
  }
  return {format:BACKUP_FORMAT,schemaVersion:1,exportedAt:v.exportedAt,records};
 }catch{return null;}
}
export function createLearningBackup(storage:StoragePort,now=new Date()){
 const records:Record<string,string>={};let skipped=0;
 try{
  for(let i=0;i<storage.length;i++){
   const key=storage.key(i);
   if(!key||!isLearningKey(key))continue;
   const raw=storage.getItem(key);if(raw===null)continue;
   const v=parseRecord(key,raw);if(!v){skipped++;continue;}
   records[key]=JSON.stringify(v);
  }
  const backup:LearningBackup={format:BACKUP_FORMAT,schemaVersion:1,exportedAt:now.toISOString(),records};
  return {backup,skipped};
 }catch{return {backup:null,skipped};}
}
export type RestorePlan={changes:{key:string;before:string|null;after:string}[];kept:number;blocked:number};
export function planLearningRestore(storage:StoragePort,backup:LearningBackup):RestorePlan|null{
 // Revalidate typed objects too, so UI or future callers cannot bypass the allowlist.
 const checked=parseLearningBackup(JSON.stringify(backup));if(!checked)return null;
 const changes:RestorePlan["changes"]=[];let kept=0,blocked=0;
 try{
  for(const [key,raw] of Object.entries(checked.records)){
   const incoming=parseRecord(key,raw)!;
   const before=storage.getItem(key);
   const current=before===null?null:parseRecord(key,before);
   if(before!==null&&!current){blocked++;continue;}
   const after=JSON.stringify(current?mergeRecord(key,current,incoming):incoming);
   if(current&&after===JSON.stringify(current)){kept++;continue;}
   changes.push({key,before,after});
  }
  return {changes,kept,blocked};
 }catch{return null;}
}
export type RestoreResult={status:"ok"|"unavailable"|"rolled-back"|"rollback-incomplete";changed:number;kept:number;blocked:number};
export function restoreLearningBackup(storage:StoragePort,backup:LearningBackup):RestoreResult{
 const plan=planLearningRestore(storage,backup);
 if(!plan)return {status:"unavailable",changed:0,kept:0,blocked:0};
 const attempted:RestorePlan["changes"]=[];
 try{
  for(const change of plan.changes){attempted.push(change);storage.setItem(change.key,change.after);}
  return {status:"ok",changed:plan.changes.length,kept:plan.kept,blocked:plan.blocked};
 }catch{
  let failed=0;
  for(const change of attempted.reverse()){
   try{
    const current=storage.getItem(change.key);
    if(current===change.before)continue;
    // Avoid replacing a value changed by a different tab.
    if(current!==change.after){failed++;continue;}
    if(change.before===null)storage.removeItem(change.key);else storage.setItem(change.key,change.before);
   }catch{failed++;}
  }
  return {status:failed?"rollback-incomplete":"rolled-back",changed:failed,kept:plan.kept,blocked:plan.blocked};
 }
}
export function readFeatureProgress():FeatureProgress{
 try{return parseFeatureProgress(localStorage.getItem(FEATURE_MAP_KEY)??"")??{schemaVersion:1,solved:[]};}
 catch{return {schemaVersion:1,solved:[]};}
}

// Only validated, nonempty learning records qualify. Never repair storage on startup.
export function detectSavedLearning(storage?: StoragePort): "has" | "none" | "unavailable" {
 try {
  const source = storage ?? window.localStorage;
  let found = false;
  for (let i = 0; i < source.length; i++) {
   const key = source.key(i);
   if (!key || key.endsWith(":unknown") || !isLearningKey(key)) continue;
   const raw = source.getItem(key);
   if (!raw) continue;
   const record = parseRecord(key, raw);
   if (!record) continue;
   if(key===INQUIRY_KEY){if((record as Inquiry).revision>0)found=true;continue;}
   if (key.startsWith(BEST) || Object.values(record).some(value =>
    Array.isArray(value) ? value.length > 0 : object(value) && Object.keys(value).length > 0
   )) found = true;
  }
  return found ? "has" : "none";
 } catch {
  return "unavailable";
 }
}
