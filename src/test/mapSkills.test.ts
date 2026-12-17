import {describe,it,expect} from "vitest";
import {compass,fourDirections,mapSkillModes,mapSkillQuestions,questionsForMapSkill,directionBetween,straightGridLength,mapDistanceMeters} from "../data/mapSkills";
describe("map skills",()=>{
 it("contains 32 unique, valid questions with exactly 8 in each mode",()=>{
  expect(mapSkillQuestions).toHaveLength(32);
  expect(new Set(mapSkillQuestions.map(q=>q.id)).size).toBe(32);
  for(const m of mapSkillModes){const qs=questionsForMapSkill(m.id);expect(qs).toHaveLength(8);expect(new Set(qs.map(q=>q.choices.indexOf(q.answer))).size).toBe(m.id==="eight"?8:4);}
  for(const q of mapSkillQuestions){
   expect(q.choices.includes(q.answer)).toBe(true);
   expect(new Set(q.choices).size).toBe(q.choices.length);
   expect(q.choices.length).toBe(q.mode==="eight"?8:4);
   for(const point of [q.from,q.to])expect([point.x,point.y].every(n=>Number.isInteger(n)&&n>=0&&n<=4)).toBe(true);
   expect(q.from).not.toEqual(q.to);
   const direction=directionBetween(q.from,q.to);
   expect(direction).not.toBeNull();
   if(q.denominator===undefined){expect(q.answer).toBe(direction);}
   else{
    const cm=straightGridLength(q.from,q.to)!;expect(cm).toBeGreaterThan(0);
    const m=mapDistanceMeters(cm,q.denominator)!;
    expect(q.answer).toBe((q.mode==="mixed"?direction+"・":"")+m.toLocaleString("ja-JP")+" m");
   }
  }
 });
 it("covers every compass direction without ambiguity",()=>{
  expect(new Set(questionsForMapSkill("four").map(q=>q.answer))).toEqual(new Set(fourDirections.map(d=>d.label)));
  expect(new Set(questionsForMapSkill("eight").map(q=>q.answer))).toEqual(new Set(compass.map(d=>d.label)));
  expect(directionBetween({x:2,y:2},{x:1,y:1})).toBe("北西");
  expect(directionBetween({x:1,y:1},{x:1,y:1})).toBeNull();
  expect(directionBetween({x:0,y:0},{x:1,y:2})).toBeNull();
  expect(straightGridLength({x:0,y:0},{x:1,y:1})).toBeNull();
 });
 it("uses the correct cm to m conversion and rejects invalid lengths",()=>{
  expect(mapDistanceMeters(4,25000)).toBe(1000);
  expect(mapDistanceMeters(2,5000)).toBe(100);
  expect(mapDistanceMeters(1,50000)).toBe(500);
  expect(mapDistanceMeters(-1,5000)).toBeNull();
  expect(mapDistanceMeters(1,0)).toBeNull();
  expect(mapDistanceMeters(1,Infinity)).toBeNull();
 });
});
