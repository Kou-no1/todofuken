import {describe,it,expect} from "vitest";
import {mapFeatures,mapFeatureById,mapFeatureKinds,mapFeatureSource,featureDistractors} from "../data/landIndustryMap";
import {prefectureById,JAPAN_BBOX} from "../data/prefectures";
import {projectCapital} from "../data/capitalMapPoints";
import {geographyQuestions} from "../data/geographyQuestions";
import {makeFeatureQuiz} from "../components/Modes/FeatureMapStudy";
describe("land and industry map",()=>{
 it("has 33 distinct representative features with source and valid map coordinates",()=>{
  expect(mapFeatures).toHaveLength(33);expect(mapFeatureById.size).toBe(33);
  for(const f of mapFeatures){
   expect(prefectureById.has(f.anchorPrefectureId)).toBe(true);
   expect(mapFeatureSource(f).url).toMatch(/^https:\/\//);
   const p=projectCapital({lat:f.lat,lon:f.lon});
   expect(p.x).toBeGreaterThan(JAPAN_BBOX.x-25);expect(p.x).toBeLessThan(JAPAN_BBOX.x+JAPAN_BBOX.width+25);
   expect(p.y).toBeGreaterThan(JAPAN_BBOX.y-25);expect(p.y).toBeLessThan(JAPAN_BBOX.y+JAPAN_BBOX.height+25);
  }
 });
 it("keeps same-kind answer choices and unique target IDs",()=>{
  expect(mapFeatureKinds.map(k=>mapFeatures.filter(r=>r.kind===k.id).length)).toEqual([9,10,5,9]);
  for(const k of mapFeatureKinds){
   const q=makeFeatureQuiz(k.id,[],false,()=>.42);
   expect(q).toHaveLength(mapFeatures.filter(r=>r.kind===k.id).length);
   for(const x of q){expect(x.choices).toHaveLength(3);expect(new Set(x.choices.map(r=>r.id)).size).toBe(3);expect(x.choices.some(r=>r.id===x.target.id)).toBe(true);expect(x.choices.every(r=>r.kind===k.id)).toBe(true);}
   expect(makeFeatureQuiz(k.id,q.map(x=>x.target.id),true)).toHaveLength(0);
  }
 });
 it("extends existing geography question bank without duplicate IDs",()=>{
  const q=geographyQuestions.filter(q=>!!q.mapFeatureId);
  expect(q).toHaveLength(33);expect(new Set(q.map(r=>r.mapFeatureId)).size).toBe(33);
  expect(q.every(r=>r.answer.text===mapFeatureById.get(r.mapFeatureId!)?.name)).toBe(true);
  for(const r of mapFeatures){expect(featureDistractors(r).length).toBeGreaterThanOrEqual(2);expect(featureDistractors(r).every(o=>Math.hypot(o.lat-r.lat,o.lon-r.lon)>=1.4)).toBe(true);}
  expect(featureDistractors(mapFeatureById.get("river-shinano")!).some(r=>r.id==="river-agano")).toBe(false);
  expect(featureDistractors(mapFeatureById.get("industrial-keihin")!).some(r=>r.id==="industrial-keiyo")).toBe(false);
 });
});
