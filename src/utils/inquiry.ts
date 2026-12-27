import {tasks,predictionChoices,reasonChoices,type Layer,type TaskId} from "../data/inquiry";
export const INQUIRY_KEY="pref-puzzle:inquiry:v1";
export const phases=["predict","observe","place","reason","applyObserve","applyPlace","dairyPredict","dairyObserve","dairyPlace","complete"] as const;
type Phase=typeof phases[number];
type Prediction=typeof predictionChoices[number];
type DairyPrediction="central"|"foothill";
export type Inquiry={schemaVersion:1;phase:Phase;revision:number;prediction:Prediction|null;dairyPrediction:DairyPrediction|null;
 collected:string[];place:string|null;selected:string[];retry:boolean;reasons:[Prediction|null,Prediction|null];reasoned:boolean};
export type Action={type:"backToCards"}|{type:"predict";choice:Prediction}|{type:"dairyPredict";choice:DairyPrediction}|{type:"next"}|
 {type:"observe";point:string;layer:Layer}|{type:"place";id:string}|{type:"card";id:string}|{type:"check"}|
 {type:"reason";index:0|1;choice:Prediction}|{type:"reasonCheck"};
export const taskFor=(phase:Phase):TaskId=>phase.startsWith("apply")?"apply":phase.startsWith("dairy")?"dairy":"cabbage";
export const initialInquiry=():Inquiry=>({schemaVersion:1,phase:"predict",revision:0,prediction:null,dairyPrediction:null,collected:[],place:null,selected:[],retry:false,reasons:[null,null],reasoned:false});
export const observing=(s:Inquiry)=>["observe","applyObserve","dairyObserve"].includes(s.phase);
export const placing=(s:Inquiry)=>["place","applyPlace","dairyPlace"].includes(s.phase);
export function answerMatches(task:TaskId,place:string|null,selected:readonly string[]){
 return place===tasks[task].correct&&selected.length===2&&new Set(selected).size===2&&tasks[task].pairs.some(pair=>pair.every(card=>selected.includes(card)));
}
export const canCheck=(s:Inquiry)=>placing(s)&&!s.retry&&s.place!==null&&s.selected.length===2&&s.selected.every(id=>s.collected.includes(id));
const reset=(phase:Phase):Partial<Inquiry>=>({phase,collected:[],place:null,selected:[],retry:false});
export function changeInquiry(s:Inquiry,a:Action):Inquiry{
 const update=(delta:Partial<Inquiry>):Inquiry=>({...s,...delta,revision:s.revision+1});
 const task=tasks[taskFor(s.phase)];
 switch(a.type){
  case "predict":return s.phase==="predict"&&predictionChoices.includes(a.choice)?update({prediction:a.choice}):s;
  case "dairyPredict":return s.phase==="dairyPredict"&&["central","foothill"].includes(a.choice)?update({dairyPrediction:a.choice}):s;
  case "next":
   if(s.phase==="predict"&&s.prediction)return update(reset("observe"));
   if(s.phase==="dairyPredict"&&s.dairyPrediction)return update(reset("dairyObserve"));
   if(observing(s)&&s.collected.length===task.cards.length)return update({phase:s.phase==="observe"?"place":s.phase==="applyObserve"?"applyPlace":"dairyPlace"});
   if(s.phase==="reason"&&s.reasoned)return update(reset("applyObserve"));
   return s;
  case "observe":{
   if(!observing(s)&&!(placing(s)&&s.retry))return s;
   if(!task.layers.includes(a.layer)||!task.points.some(p=>p.id===a.point&&p.facts[a.layer]))return s;
   const card=task.cards.find(c=>c.point===a.point&&c.layer===a.layer);
   const collected=card&&!s.collected.includes(card.id)?[...s.collected,card.id]:s.collected;
   return update({collected});
  }
  case "backToCards":return s.retry?update({retry:false}):s;
  case "place":return placing(s)&&!s.retry&&task.places.some(p=>p.id===a.id)?update({place:a.id}):s;
  case "card":
   if(!placing(s)||s.retry||!s.collected.includes(a.id))return s;
   return update({selected:s.selected.includes(a.id)?s.selected.filter(id=>id!==a.id):s.selected.length<2?[...s.selected,a.id]:[s.selected[1],a.id]});
  case "check":
   if(!canCheck(s))return s;
   if(!answerMatches(taskFor(s.phase),s.place,s.selected))return update({retry:true,place:null,selected:[]});
   return update(s.phase==="place"?reset("reason"):s.phase==="applyPlace"?reset("dairyPredict"):reset("complete"));
  case "reason":
   if(s.phase!=="reason"||s.reasoned||!reasonChoices.includes(a.choice))return s;
   return update({reasons:a.index===0?[a.choice,s.reasons[1]]:[s.reasons[0],a.choice]});
  case "reasonCheck":return s.phase==="reason"&&s.reasons.every(Boolean)&&!s.reasoned?
   update({reasoned:s.reasons[0]==="高いところ"&&s.reasons[1]==="北のほう"}):s;
 }
}
const member=(v:unknown,values:readonly string[])=>typeof v==="string"&&values.includes(v);
export function parseInquiry(raw:string):Inquiry|null{
 try{
  const s=JSON.parse(raw) as Inquiry;
  if(!s||s.schemaVersion!==1||Object.keys(s).length!==11||!member(s.phase,phases)||!Number.isSafeInteger(s.revision)||s.revision<0||
    !(s.prediction===null||member(s.prediction,predictionChoices))||!(s.dairyPrediction===null||member(s.dairyPrediction,["central","foothill"]))||
    !Array.isArray(s.reasons)||s.reasons.length!==2||!s.reasons.every(v=>v===null||member(v,reasonChoices))||
    typeof s.reasoned!=="boolean"||typeof s.retry!=="boolean")return null;
  const t=tasks[taskFor(s.phase)],ids=t.cards.map(c=>c.id);
  if(!Array.isArray(s.collected)||new Set(s.collected).size!==s.collected.length||!s.collected.every(id=>member(id,ids))||
    !Array.isArray(s.selected)||s.selected.length>2||new Set(s.selected).size!==s.selected.length||!s.selected.every(id=>s.collected.includes(id))||
    !(s.place===null||t.places.some(p=>p.id===s.place)))return null;
  if(!observing(s)&&!placing(s)&&(s.collected.length||s.selected.length||s.place!==null||s.retry))return null;
  if(observing(s)&&(s.selected.length||s.place!==null||s.retry))return null;
  if(placing(s)&&s.collected.length!==t.cards.length)return null;
  if(s.retry&&(s.place!==null||s.selected.length))return null;
  if(s.phase!=="predict"&&!s.prediction)return null;
  if(phases.indexOf(s.phase)>phases.indexOf("reason")&&!s.reasoned)return null;
  if(s.reasoned&&(s.reasons[0]!=="高いところ"||s.reasons[1]!=="北のほう"))return null;
  if(phases.indexOf(s.phase)<phases.indexOf("reason")&&(s.reasoned||s.reasons.some(Boolean)))return null;
  if(phases.indexOf(s.phase)>phases.indexOf("dairyPredict")&&!s.dairyPrediction)return null;
  if(phases.indexOf(s.phase)<phases.indexOf("dairyPredict")&&s.dairyPrediction!==null)return null;
  return {schemaVersion:1,phase:s.phase,revision:s.revision,prediction:s.prediction,dairyPrediction:s.dairyPrediction,collected:s.collected,place:s.place,selected:s.selected,retry:s.retry,reasons:s.reasons,reasoned:s.reasoned};
 }catch{return null;}
}
export function readInquiry():Inquiry|null{
 try{return parseInquiry(localStorage.getItem(INQUIRY_KEY)??"");}catch{return null;}
}
export function saveInquiry(s:Inquiry,storage?:Pick<Storage,"getItem"|"setItem">){
 try{const port=storage??localStorage,raw=port.getItem(INQUIRY_KEY);if(raw!==null&&!parseInquiry(raw))return false;
  if(!parseInquiry(JSON.stringify(s)))return false;port.setItem(INQUIRY_KEY,JSON.stringify(s));return true;
 }catch{return false;}
}
export function mergeInquiry(a:Inquiry,b:Inquiry):Inquiry{
 const rank=(s:Inquiry)=>phases.indexOf(s.phase);
 return rank(b)>rank(a)||(rank(b)===rank(a)&&(b.collected.length>a.collected.length||(b.collected.length===a.collected.length&&b.revision>a.revision)))?b:a;
}
export function shuffled<T>(items:readonly T[]):T[]{
 const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;
}

export function resumeStage(cleared:number[],progress:Inquiry|null){
 if(cleared.length)return Math.min(5,Math.max(...cleared)+1);
 return progress?.revision && progress.phase!=="complete"?5:null;
}
export function coolingOnly(s:Inquiry){
 const prefix=taskFor(s.phase);
 return s.selected.includes(prefix+"-height")&&s.selected.includes(prefix+"-temp");
}
