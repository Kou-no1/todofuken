import {describe,it,expect} from "vitest";
import {extraLandmarks,landmarkRecords,landmarkById,landmarksForPrefecture,filterLandmarks} from "../data/landmarkCatalog";
import {prefectures,prefectureById} from "../data/prefectures";
import {journeyRecords} from "../data/journeyCatalog";
import {journeyCounts} from "../utils/journeyMission";
import {geographyQuestions} from "../data/geographyQuestions";
describe("expanded landmark atlas",()=>{
 it("covers all prefectures, three each for Hokkaido-Tohoku and Kanto",()=>{
  expect(extraLandmarks).toHaveLength(28);expect(landmarkRecords).toHaveLength(75);expect(landmarkById.size).toBe(75);
  for(const p of prefectures)expect(landmarksForPrefecture(p.id)).toHaveLength(["kanto","hokkaido-tohoku"].includes(p.regionId)?3:1);
  for(const r of extraLandmarks){expect(prefectureById.has(r.prefectureId)).toBe(true);expect(r.sourceUrl).toMatch(/^https:\/\//);expect(r.observe).toBeTruthy();expect(r.area).toBeTruthy();}
 });
 it("preserves 141 stamp IDs and adds 28 questions",()=>{
  expect(journeyRecords).toHaveLength(141);expect(journeyCounts(journeyRecords.map(r=>r.id)).complete).toBe(47);expect(geographyQuestions).toHaveLength(495);
  const items=geographyQuestions.filter(q=>q.id.startsWith("geo-landmark-"));expect(items).toHaveLength(28);
  for(const q of items){const r=landmarkById.get(q.id.replace("geo-",""))!;expect(q.answer.text).toBe(prefectureById.get(r.prefectureId)?.name);expect(new Set([q.answer.text,...q.distractors.map(d=>d.text)]).size).toBe(q.distractors.length+1);}
 });
 it("filters name, kana, prefecture and category",()=>{
  const all={region:"all",prefectureId:"all",category:"all",query:""};
  expect(filterLandmarks({...all,region:"kanto"})).toHaveLength(21);expect(filterLandmarks({...all,region:"hokkaido-tohoku"})).toHaveLength(21);expect(filterLandmarks({...all,prefectureId:"aomori"})).toHaveLength(3);expect(filterLandmarks({...all,query:"おいらせ"}).map(r=>r.id)).toEqual(["landmark-aomori-oirase"]);expect(filterLandmarks({...all,prefectureId:"gunma"})).toHaveLength(3);
  expect(filterLandmarks({...all,query:"ながとろ"}).map(r=>r.id)).toEqual(["landmark-saitama-nagatoro"]);
  expect(filterLandmarks({...all,prefectureId:"gunma",category:"産業"}).map(r=>r.id)).toEqual(["landmark-gunma-tomioka"]);
 });
});
