import { describe,it,expect } from "vitest";
import { resumeStage,coolingOnly,initialInquiry, changeInquiry, parseInquiry, mergeInquiry, answerMatches, INQUIRY_KEY, saveInquiry } from "../utils/inquiry";
import { tasks, predictionChoices } from "../data/inquiry";

describe("stage 5 evidence",()=>{
 it("keeps place IDs in the displayed letter order without changing the other exercises",()=>{
  expect(tasks.cabbage.places.map(p=>p.id)).toEqual(["plain","highland","forest"]);
  expect(tasks.apply.places.map(p=>p.id)).toEqual(["nobeyama","maebashi"]);
  expect(tasks.dairy.places.map(p=>p.id)).toEqual(["central","foothill"]);
 });
 it("accepts exactly the two cabbage pairs in either order and only the intended place",()=>{
  const t=tasks.cabbage;
  for(const place of t.places) for(const a of t.cards) for(const b of t.cards){
   const pair=[a.id,b.id].sort().join(",");
   expect(answerMatches("cabbage",place.id,[a.id,b.id])).toBe(place.id==="highland"&&["cabbage-field,cabbage-height","cabbage-field,cabbage-temp"].includes(pair));
  }
 });
 it("requires actual collection, distinct cards and a new map observation after a miss",()=>{
  let s=initialInquiry();
  expect(changeInquiry(s,{type:"next"})).toBe(s);
  s=changeInquiry(s,{type:"predict",choice:predictionChoices[0]});
  s=changeInquiry(s,{type:"next"});
  expect(changeInquiry(s,{type:"next"})).toBe(s);
  for(const c of tasks.cabbage.cards) s=changeInquiry(s,{type:"observe",point:c.point,layer:c.layer});
  expect(s.collected).toHaveLength(6);
  s=changeInquiry(s,{type:"next"});
  expect(changeInquiry(s,{type:"check"})).toBe(s);
  s=changeInquiry(s,{type:"place",id:"plain"});
  s=changeInquiry(s,{type:"card",id:"cabbage-height"});
  expect(changeInquiry(s,{type:"check"})).toBe(s);
  s=changeInquiry(s,{type:"card",id:"cabbage-field"});
  s=changeInquiry(s,{type:"check"});
  expect(s.retry).toBe(true);
  expect(changeInquiry(s,{type:"check"})).toBe(s);
  expect(changeInquiry(s,{type:"observe",point:"nonsense",layer:"terrain"})).toBe(s);
  s=changeInquiry(s,{type:"observe",point:"tsumagoi",layer:"terrain"});
  expect(s.retry).toBe(true);
  s=changeInquiry(s,{type:"backToCards"});
  expect(s.retry).toBe(false);
  s=changeInquiry(s,{type:"place",id:"highland"});
  s=changeInquiry(s,{type:"card",id:"cabbage-temp"});
  s=changeInquiry(s,{type:"card",id:"cabbage-field"});
  s=changeInquiry(s,{type:"check"});
  expect(s.phase).toBe("reason");
  expect(s.prediction).toBe(predictionChoices[0]);
  expect(parseInquiry(JSON.stringify(s))).toEqual(s);
 });
 it("application and dairy need different, relevant evidence; no temperature in dairy",()=>{
  expect(answerMatches("apply","nobeyama",["apply-temp","apply-field"])).toBe(true);
  expect(answerMatches("apply","maebashi",["apply-temp","apply-field"])).toBe(false);
  expect(answerMatches("dairy","foothill",["dairy-grass","dairy-terrain"])).toBe(true);
  expect(answerMatches("dairy","central",["dairy-grass","dairy-terrain"])).toBe(false);
  expect(tasks.dairy.cards.some(c=>c.layer==="temperature")).toBe(false);
 });
 it("validates records and preserves broken or future values on writes",()=>{
  const s=initialInquiry();
  expect(parseInquiry(JSON.stringify(s))).toEqual(s);
  expect(parseInquiry(JSON.stringify({...s,schemaVersion:2}))).toBeNull();
  expect(parseInquiry(JSON.stringify({...s,phase:"complete"}))).toBeNull();
  expect(parseInquiry(JSON.stringify({...s,collected:["bogus"]}))).toBeNull();
  const storage={getItem:()=>"{broken",setItem:()=>{throw Error("must not write")}};
  expect(saveInquiry(s,storage)).toBe(false);
  const a=changeInquiry(s,{type:"predict",choice:predictionChoices[0]});
  expect(mergeInquiry(s,a)).toEqual(a);
  expect(INQUIRY_KEY).toBe("pref-puzzle:inquiry:v1");
 });
});

it("resumes clears before a prediction, and a lone inquiry before the dashboard",()=>{
 const s=changeInquiry(initialInquiry(),{type:"predict",choice:"北のほう"});
 expect(resumeStage([],null)).toBeNull();
 expect(resumeStage([],initialInquiry())).toBeNull();
 expect(resumeStage([],s)).toBe(5);
 expect(resumeStage([1,2],s)).toBe(3);
 expect(resumeStage([1],s)).toBe(2);
 expect(resumeStage([5],s)).toBe(5);
});
it("does not give away place names and counts unordered winning pairs",()=>{
 for(const id of ["cabbage","apply","dairy"] as const){
  const {places,cards}=tasks[id];
  let total=0,pass=0;
  for(const p of places)for(const [i,a] of cards.entries())for(const b of cards.slice(i+1)){
   total++;
   if(answerMatches(id,p.id,[a.id,b.id]))pass++;
  }
  expect([pass,total]).toEqual(id==="cabbage"?[2,45]:id==="apply"?[2,12]:[1,12]);
  for(const c of cards)expect(c.text).not.toMatch(/嬬恋|前橋|帯広|野辺山|新得|十勝|牛/);
 }
 expect(coolingOnly({...initialInquiry(),selected:["cabbage-temp","cabbage-height"]})).toBe(true);
 expect(coolingOnly({...initialInquiry(),selected:["cabbage-temp","cabbage-flat"]})).toBe(false);
});
