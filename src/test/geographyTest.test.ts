import {describe,it,expect,vi} from "vitest";
import {geoCategories,geographyQuestions,geographyQuestionById} from "../data/geographyQuestions";
import {regions} from "../data/regions";
import {emptyGeoProgress,makeGeoTest,scopeGeoQuestions,recordGeoAnswer,parseGeoProgress,saveGeoProgress,geoCategoryStats,summarizeGeoRun,GEO_TEST_KEY} from "../utils/geographyTest";
describe("geography question bank",()=>{
 it("builds 527 distinct questions with unique options",()=>{
  expect(geographyQuestions).toHaveLength(527);
  expect(geographyQuestionById.size).toBe(527);
  for(const q of geographyQuestions){
   expect(q.prefectureIds.length).toBeGreaterThan(0);
   expect(q.distractors.length).toBeGreaterThanOrEqual(2);
   expect(new Set([q.answer.text,...q.distractors.map(o=>o.text)]).size).toBe(q.distractors.length+1);
   expect(q.explanation).not.toBe("");
  }
 });
 it("keeps the Tokyo convention and agriculture reference year explicit",()=>{
  expect(geographyQuestionById.get("capital-name-tokyo")?.answer.text).toBe("新宿区");
  expect(geographyQuestionById.get("agriculture-gunma")?.prompt).toContain("2024年");
  expect(geographyQuestionById.get("culture-food-gunma")?.prompt).toContain("この図鑑");
 });
 it("generates distinct 10, 30 and 50 questions and covers every category",()=>{
  for(const size of [10,30,50]){
   const run=makeGeoTest(geographyQuestions,size,()=>.42);
   expect(run).toHaveLength(size);
   expect(new Set(run.map(q=>q.question.id)).size).toBe(size);
   expect(new Set(run.map(q=>q.question.category))).toEqual(new Set(geoCategories.map(c=>c.id)));
   for(const item of run){
    expect(item.options.length).toBeGreaterThanOrEqual(3);
    expect(item.options[item.answerIndex].text).toBe(item.question.answer.text);
    expect(new Set(item.options.map(o=>o.text)).size).toBe(item.options.length);
   }
  }
 });
 it("clamps small pools, respects region and category, keeps all question IDs unique",()=>{
  for(const region of regions){
   const scope=scopeGeoQuestions("capital",region.id,emptyGeoProgress());
   expect(scope.length).toBe(region.prefectureIds.length*2);
   expect(scope.every(q=>q.prefectureIds.every(id=>region.prefectureIds.includes(id)))).toBe(true);
   expect(makeGeoTest(scope,50,()=>.3)).toHaveLength(scope.length);
  }
  expect(makeGeoTest([],50)).toHaveLength(0);
  expect(makeGeoTest(scopeGeoQuestions("theme","all",emptyGeoProgress()),50)).toHaveLength(38);
 });
});
describe("geography progress and review",()=>{
 it("tracks last incorrect question by category, keeps historic counts and clears after correct",()=>{
  let p=emptyGeoProgress();
  p=recordGeoAnswer(p,"shape-gunma",false);
  p=recordGeoAnswer(p,"capital-name-tokyo",true);
  expect(scopeGeoQuestions("all","all",p,true).map(q=>q.id)).toEqual(["shape-gunma"]);
  expect(geoCategoryStats(p).find(x=>x.id==="shape")?.wrong).toBe(1);
  p=recordGeoAnswer(p,"shape-gunma",true);
  expect(p.items["shape-gunma"]).toEqual({attempts:2,correct:1,lastCorrect:true});
  expect(scopeGeoQuestions("all","all",p,true)).toHaveLength(0);
  expect(parseGeoProgress(JSON.stringify(p))).toEqual(p);
 });
 it("rejects unknown IDs and schemas without overwriting existing records",()=>{
  for(const raw of ['{"schemaVersion":2,"items":{}}','{"schemaVersion":1,"items":{"fake":{"attempts":1,"correct":0,"lastCorrect":false}}}','{"schemaVersion":1,"items":{"shape-gunma":{"attempts":1,"correct":1,"lastCorrect":false}}}'])expect(parseGeoProgress(raw)).toBeNull();
  const data=new Map([[GEO_TEST_KEY,'{"schemaVersion":2}'],["pref-puzzle:atlas:v1","legacy"]]);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)});
  try{expect(saveGeoProgress(emptyGeoProgress())).toBe(false);expect(data.get(GEO_TEST_KEY)).toBe('{"schemaVersion":2}');expect(data.get("pref-puzzle:atlas:v1")).toBe("legacy");}finally{vi.unstubAllGlobals();}
 });
 it("summarizes only submitted answers",()=>{
  const r=makeGeoTest(geographyQuestions,10,()=>.5);
  const scores=summarizeGeoRun(r,r.slice(0,3).map(q=>q.answerIndex));
  expect(scores.reduce((a,s)=>a+s.total,0)).toBe(3);
  expect(scores.reduce((a,s)=>a+s.correct,0)).toBe(3);
 });
});
