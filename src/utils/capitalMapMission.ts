import {capitalMapPoints,capitalMapById,type CapitalMapPoint} from "../data/capitalMapPoints";
import {shuffleItems} from "./foodMission";
import type {BBox,Point} from "../types/puzzle";
import {readStoredValue,writeStoredValue} from "./storage";

export type CapitalMapKind="label"|"pin";
export type CapitalMapQuestion={targetId:string;choiceIds:string[];answerIndex:number};
export const CAPITAL_MAP_KEY="pref-puzzle:capital-map:v1";
export type CapitalMapRecord={schemaVersion:1;label:string[];pin:string[]};
export function emptyCapitalMapRecord():CapitalMapRecord{return {schemaVersion:1,label:[],pin:[]};}
export function parseCapitalMapRecord(raw:string):CapitalMapRecord|null{
  try{const v=JSON.parse(raw);
    if(v?.schemaVersion!==1||!Array.isArray(v.label)||!Array.isArray(v.pin)||![...v.label,...v.pin].every(id=>typeof id==="string"&&capitalMapById.has(id)))return null;
    return {schemaVersion:1,label:[...new Set<string>(v.label)],pin:[...new Set<string>(v.pin)]};
  }catch{return null;}
}
export function loadCapitalMapRecord(){return parseCapitalMapRecord(readStoredValue(CAPITAL_MAP_KEY)??"")??emptyCapitalMapRecord();}
export function mergeCapitalMapRecord(a:CapitalMapRecord,b:CapitalMapRecord):CapitalMapRecord{return {schemaVersion:1,label:[...new Set([...a.label,...b.label])],pin:[...new Set([...a.pin,...b.pin])]};}
export function saveCapitalMapRecord(next:CapitalMapRecord):boolean{
 const existing=readStoredValue(CAPITAL_MAP_KEY);
 if(existing!==null&&!parseCapitalMapRecord(existing))return false;
 return writeStoredValue(CAPITAL_MAP_KEY,JSON.stringify(mergeCapitalMapRecord(loadCapitalMapRecord(),next)));
}
export function scopeCapitalMap(region:string,kind:CapitalMapKind,record:CapitalMapRecord,missing:boolean){
 const solved=new Set(record[kind]);
 return capitalMapPoints.filter(p=>(region==="all"||p.prefecture.regionId===region)&&(!missing||!solved.has(p.id)));
}
function dist(a:Point,b:Point){return Math.hypot(a.x-b.x,a.y-b.y);}
export function makeCapitalMapQuestions(kind:CapitalMapKind,region:string,record:CapitalMapRecord,missing:boolean,limit?:number,rng=Math.random):CapitalMapQuestion[]{
 const scope=shuffleItems(scopeCapitalMap(region,kind,record,missing),rng);
 return (limit===undefined?scope:scope.slice(0,limit)).map(target=>{
   // Prefer well-separated real offices in the same region. Avoid ambiguous close dots
   // (e.g. Kyoto/Otsu), especially when the chosen region spans a large area.
   const others=shuffleItems(capitalMapPoints.filter(p=>p.id!==target.id&&p.prefecture.regionId===target.prefecture.regionId),rng);
   let best:[CapitalMapPoint,CapitalMapPoint]|undefined;
   let bestScore=-Infinity;
   for(let i=0;i<others.length;i++)for(let j=i+1;j<others.length;j++){
     const a=others[i],b=others[j],d=[dist(a.point,target.point),dist(b.point,target.point),dist(a.point,b.point)];
     const ratio=Math.min(...d)/Math.max(...d);
     const score=ratio+Math.min(...d)/1000+(rng()*.08);
     if(score>bestScore){best=[a,b];bestScore=score;}
   }
   if(!best)throw Error("Region has too few capital candidates");
   const choiceIds=shuffleItems([target.id,...best.map(p=>p.id)],rng);
   return {targetId:target.id,choiceIds,answerIndex:choiceIds.indexOf(target.id)};
 });
}
export function capitalQuestionBox(ids:readonly string[]):BBox{
 const pts=ids.map(id=>capitalMapById.get(id)?.point).filter((p):p is Point=>!!p);
 if(!pts.length)return {x:0,y:0,width:100,height:100};
 const minX=Math.min(...pts.map(p=>p.x)),maxX=Math.max(...pts.map(p=>p.x)),minY=Math.min(...pts.map(p=>p.y)),maxY=Math.max(...pts.map(p=>p.y));
 const span=Math.max(maxX-minX,maxY-minY,72),pad=Math.max(22,span*.27);
 const width=Math.max(100,maxX-minX+pad*2),height=Math.max(100,maxY-minY+pad*2);
 return {x:(minX+maxX-width)/2,y:(minY+maxY-height)/2,width,height};
}
