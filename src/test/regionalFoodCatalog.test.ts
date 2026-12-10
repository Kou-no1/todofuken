import {geographyQuestions} from "../data/geographyQuestions";
import {describe,it,expect} from "vitest";
import {regionalFoodRecords,regionalFoodById,regionalFoodForPrefecture,extraRegionalFoods,filterRegionalFood} from "../data/regionalFoodCatalog";
import {prefectures} from "../data/prefectures";
import {journeyRecords} from "../data/journeyCatalog";
import {productionStudy} from "../data/productionStudy";
describe("multiple regional foods and specialties",()=>{
 it("adds 94 specialties and 47 foods while preserving original statistics and stamps",()=>{
  expect(extraRegionalFoods).toHaveLength(141);expect(regionalFoodById.size).toBe(235);
  expect(regionalFoodRecords.filter(r=>r.kind==="specialty")).toHaveLength(141);
  expect(regionalFoodRecords.filter(r=>r.kind==="food")).toHaveLength(94);
  expect(productionStudy).toHaveLength(47);expect(journeyRecords).toHaveLength(141);
  for(const p of prefectures){expect(regionalFoodForPrefecture(p.id,"specialty")).toHaveLength(3);expect(regionalFoodForPrefecture(p.id,"food")).toHaveLength(2);}
  expect(extraRegionalFoods.every(r=>r.gi===0&&r.sourceUrl.startsWith("https://")&&r.observe&&r.clue)).toBe(true);
  expect(new Set(extraRegionalFoods.map(r=>r.id)).size).toBe(extraRegionalFoods.length);
  for(const p of prefectures){for(const k of ["specialty","food"] as const){const records=regionalFoodForPrefecture(p.id,k);expect(new Set(records.map(r=>r.name)).size).toBe(records.length);}}
 });
 it("filters region, prefecture, reading and GI",()=>{
  const all={kind:"specialty" as const,region:"all",prefectureId:"all",category:"すべて",query:"",onlyGi:false};
  expect(filterRegionalFood({...all,region:"kanto"})).toHaveLength(21);
  expect(filterRegionalFood({...all,region:"hokkaido-tohoku"})).toHaveLength(21);
  expect(filterRegionalFood({...all,region:"chubu"})).toHaveLength(27);
  expect(filterRegionalFood({...all,region:"kinki"})).toHaveLength(21);
  expect(filterRegionalFood({...all,kind:"food",region:"kinki"})).toHaveLength(14);
  expect(filterRegionalFood({...all,region:"chugoku-shikoku"})).toHaveLength(27);
  expect(filterRegionalFood({...all,kind:"food",region:"chugoku-shikoku"})).toHaveLength(18);
  expect(filterRegionalFood({...all,region:"kyushu-okinawa"})).toHaveLength(24);
  expect(filterRegionalFood({...all,kind:"food",region:"kyushu-okinawa"})).toHaveLength(16);
  expect(new Set(regionalFoodRecords.map(r=>r.id)).size).toBe(regionalFoodRecords.length);
  expect(filterRegionalFood({...all,kind:"food",region:"chubu"})).toHaveLength(18);
  expect(filterRegionalFood({...all,query:"ごろうじまきんとき"}).map(r=>r.id)).toEqual(["specialty-extra-ishikawa-kintoki"]);
  expect(filterRegionalFood({...all,kind:"food",query:"ほおばみそ"}).map(r=>r.id)).toEqual(["food-extra-gifu-hoobamiso"]);
  expect(filterRegionalFood({...all,kind:"food",region:"hokkaido-tohoku"})).toHaveLength(14);
  expect(filterRegionalFood({...all,query:"だだちゃ豆"}).map(r=>r.id)).toEqual(["specialty-extra-yamagata-dadacha"]);
  expect(filterRegionalFood({...all,kind:"food",query:"はらこめし"}).map(r=>r.id)).toEqual(["food-extra-miyagi-harako"]);
  expect(filterRegionalFood({...all,prefectureId:"gunma"})).toHaveLength(3);
  expect(filterRegionalFood({...all,query:"つまごい"}).map(r=>r.id)).toEqual(["specialty-extra-gunma-cabbage"]);
  expect(filterRegionalFood({...all,onlyGi:true})).toHaveLength(44);
  expect(filterRegionalFood({...all,kind:"food",region:"kanto"})).toHaveLength(14);
  expect(filterRegionalFood({...all,kind:"food",query:"やきまんじゅう"}).map(r=>r.id)).toEqual(["food-extra-gunma-yakimanju"]);
 });
});

it("adds 141 description questions with stable IDs and distinct choices",()=>{
 const q=geographyQuestions.filter(q=>q.id.startsWith("geo-food-extra-")||q.id.startsWith("geo-specialty-extra-"));
 expect(q).toHaveLength(141);
 for(const x of q){expect(x.answer.text).toBe(regionalFoodById.get(x.id.slice(4))?.name);expect(x.prompt).toContain("説明に合う");expect(new Set([x.answer.text,...x.distractors.map(o=>o.text)]).size).toBe(x.distractors.length+1);}
});
