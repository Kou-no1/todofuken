import {geoCategories,geographyQuestions,geographyQuestionById,type GeoCategory,type GeoQuestion,type GeoOption} from "../data/geographyQuestions";
import {prefectureById} from "../data/prefectures";
import {shuffleItems} from "./foodMission";
import {readStoredValue,writeStoredValue} from "./storage";
export type GeoScope=GeoCategory|"all";
export type GeoCount=10|30|50;
export type GeoStat={attempts:number;correct:number;lastCorrect:boolean};
export type GeoProgress={schemaVersion:1;items:Record<string,GeoStat>};
export type GeoTestQuestion={question:GeoQuestion;options:GeoOption[];answerIndex:number};
export const GEO_TEST_KEY="pref-puzzle:geography-test:v1";
export const emptyGeoProgress=():GeoProgress=>({schemaVersion:1,items:{}});
export function parseGeoProgress(raw:string):GeoProgress|null{
 try{
  const v=JSON.parse(raw);
  if(v?.schemaVersion!==1||!v.items||typeof v.items!=="object"||Array.isArray(v.items))return null;
  const items:Record<string,GeoStat>={};
  for(const [id,entry] of Object.entries(v.items)){
   if(!geographyQuestionById.has(id)||!entry||typeof entry!=="object")return null;
   const e=entry as GeoStat;
   if(!Number.isSafeInteger(e.attempts)||e.attempts<1||!Number.isSafeInteger(e.correct)||e.correct<0||e.correct>e.attempts||typeof e.lastCorrect!=="boolean"||(e.lastCorrect&&e.correct===0)||(!e.lastCorrect&&e.correct===e.attempts))return null;
   items[id]={attempts:e.attempts,correct:e.correct,lastCorrect:e.lastCorrect};
  }
  return {schemaVersion:1,items};
 }catch{return null;}
}
export function loadGeoProgress():GeoProgress{return parseGeoProgress(readStoredValue(GEO_TEST_KEY)??"")??emptyGeoProgress();}
export function recordGeoAnswer(progress:GeoProgress,id:string,correct:boolean):GeoProgress{
 if(!geographyQuestionById.has(id))return progress;
 const old=progress.items[id];
 // Counts saturate safely; preserve latest result even if a counter is exceptionally large.
 const attempts=Math.min(Number.MAX_SAFE_INTEGER,(old?.attempts??0)+1);
 const count=Math.min(correct?attempts:attempts-1,(old?.correct??0)+(correct?1:0));
 return {schemaVersion:1,items:{...progress.items,[id]:{attempts,correct:count,lastCorrect:correct}}};
}
export function saveGeoProgress(progress:GeoProgress):boolean{
 const raw=readStoredValue(GEO_TEST_KEY);
 if(raw!==null&&!parseGeoProgress(raw))return false;
 const encoded=JSON.stringify(progress);
 if(!parseGeoProgress(encoded))return false;
 return writeStoredValue(GEO_TEST_KEY,encoded);
}
export function scopeGeoQuestions(category:GeoScope,region:string,progress:GeoProgress,wrongOnly=false):GeoQuestion[]{
 return geographyQuestions.filter(q=>(category==="all"||q.category===category)&&(region==="all"||q.prefectureIds.every(id=>prefectureById.get(id)?.regionId===region))&&(!wrongOnly||progress.items[q.id]?.lastCorrect===false));
}
export function makeGeoTest(pool:readonly GeoQuestion[],count:number,rng=Math.random):GeoTestQuestion[]{
 const unique=[...new Map(pool.map(q=>[q.id,q])).values()];
 const groups=shuffleItems(geoCategories.map(c=>shuffleItems(unique.filter(q=>q.category===c.id),rng)).filter(g=>g.length),rng);
 const selected:GeoQuestion[]=[];
 const limit=Math.min(unique.length,Math.max(0,Math.floor(count)));
 while(selected.length<limit){
  for(const group of groups){
   const q=group.pop();if(q)selected.push(q);
   if(selected.length===limit)break;
  }
 }
 return shuffleItems(selected,rng).map(question=>{
  const options=shuffleItems([question.answer,...shuffleItems(question.distractors,rng).slice(0,3)],rng);
  return {question,options,answerIndex:options.findIndex(o=>o.text===question.answer.text)};
 });
}
export function geoCategoryStats(progress:GeoProgress,region="all"){
 return geoCategories.map(c=>{
  const pool=scopeGeoQuestions(c.id,region,progress);
  const seen=pool.filter(q=>!!progress.items[q.id]);
  const correct=seen.filter(q=>progress.items[q.id].lastCorrect).length;
  return {...c,total:pool.length,answered:seen.length,correct,wrong:seen.length-correct};
 });
}
export function summarizeGeoRun(run:readonly GeoTestQuestion[],answers:readonly number[]){
 return geoCategories.map(c=>{
  const indices=run.map((q,i)=>q.question.category===c.id?i:-1).filter(i=>i>=0&&i<answers.length);
  return {...c,total:indices.length,correct:indices.filter(i=>answers[i]===run[i].answerIndex).length};
 }).filter(s=>s.total>0);
}
