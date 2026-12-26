import { describe,it,expect } from "vitest";
import { initialInquiry, changeInquiry, parseInquiry, mergeInquiry, answerMatches, INQUIRY_KEY, saveInquiry } from "../utils/inquiry";
import { tasks, predictionChoices } from "../data/inquiry";

describe("stage 5 evidence",()=>{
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
