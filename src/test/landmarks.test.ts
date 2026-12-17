import {describe,it,expect} from "vitest";
import {extraLandmarks,landmarkRecords,landmarkById,landmarksForPrefecture,filterLandmarks} from "../data/landmarkCatalog";
import {prefectures,prefectureById} from "../data/prefectures";
import {journeyRecords} from "../data/journeyCatalog";
import {journeyCounts} from "../utils/journeyMission";
import {geographyQuestions} from "../data/geographyQuestions";
describe("expanded landmark atlas",()=>{
 it("covers all 47 prefectures with three distinct landmarks each",()=>{
  expect(extraLandmarks).toHaveLength(94);expect(landmarkRecords).toHaveLength(141);expect(landmarkById.size).toBe(141);
  for(const p of prefectures){const list=landmarksForPrefecture(p.id);expect(list).toHaveLength(3);expect(new Set(list.map(r=>r.name)).size).toBe(3);expect(list.some(r=>r.id==="place-"+p.id)).toBe(true);}
  for(const r of extraLandmarks){expect(prefectureById.has(r.prefectureId)).toBe(true);expect(r.sourceUrl).toMatch(/^https:\/\//);expect(r.observe).toBeTruthy();expect(r.area).toBeTruthy();}
 });
 it("preserves 141 stamp IDs and adds 94 questions",()=>{
  expect(journeyRecords).toHaveLength(141);expect(journeyCounts(journeyRecords.map(r=>r.id)).complete).toBe(47);expect(geographyQuestions).toHaveLength(561);
  const items=geographyQuestions.filter(q=>q.id.startsWith("geo-landmark-"));expect(items).toHaveLength(94);
  for(const q of items){const r=landmarkById.get(q.id.replace("geo-",""))!;expect(q.answer.text).toBe(prefectureById.get(r.prefectureId)?.name);expect(new Set([q.answer.text,...q.distractors.map(d=>d.text)]).size).toBe(q.distractors.length+1);}
 });
 it("filters name, kana, prefecture and category",()=>{
  const all={region:"all",prefectureId:"all",category:"all",query:""};
  expect(filterLandmarks({...all,region:"kanto"})).toHaveLength(21);expect(filterLandmarks({...all,region:"hokkaido-tohoku"})).toHaveLength(21);expect(filterLandmarks({...all,prefectureId:"aomori"})).toHaveLength(3);expect(filterLandmarks({...all,query:"おいらせ"}).map(r=>r.id)).toEqual(["landmark-aomori-oirase"]);expect(filterLandmarks({...all,prefectureId:"gunma"})).toHaveLength(3);
  expect(filterLandmarks({...all,region:"chubu"})).toHaveLength(27);
  expect(filterLandmarks({...all,region:"kinki"})).toHaveLength(21);
  expect(filterLandmarks({...all,region:"chugoku-shikoku"})).toHaveLength(27);
  expect(filterLandmarks({...all,region:"kyushu-okinawa"})).toHaveLength(24);
  expect(filterLandmarks({...all,prefectureId:"kochi"})).toHaveLength(3);
  expect(filterLandmarks({...all,prefectureId:"okinawa"})).toHaveLength(3);
  expect(filterLandmarks({...all,query:"イリオモテ"}).map(r=>r.id)).toEqual(["landmark-okinawa-iriomote"]);
  expect(filterLandmarks({...all,prefectureId:"kagoshima",category:"産業"}).map(r=>r.id)).toEqual(["landmark-kagoshima-tanegashima-space"]);
  expect(filterLandmarks({...all,prefectureId:"osaka"})).toHaveLength(3);
  expect(filterLandmarks({...all,query:"モズ"}).map(r=>r.id)).toEqual(["landmark-osaka-mozu"]);
  expect(filterLandmarks({...all,prefectureId:"hyogo",category:"産業"}).map(r=>r.id)).toEqual(["landmark-hyogo-akashi-bridge"]);
  expect(filterLandmarks({...all,prefectureId:"nagano"})).toHaveLength(3);
  expect(filterLandmarks({...all,query:"ごかやま"}).some(r=>r.id==="landmark-toyama-gokayama")).toBe(true);
  expect(filterLandmarks({...all,query:"ながとろ"}).map(r=>r.id)).toEqual(["landmark-saitama-nagatoro"]);
  expect(filterLandmarks({...all,prefectureId:"gunma",category:"産業"}).map(r=>r.id)).toEqual(["landmark-gunma-tomioka"]);
 });
});
