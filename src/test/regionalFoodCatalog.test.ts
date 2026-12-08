import {geographyQuestions} from "../data/geographyQuestions";
import {describe,it,expect} from "vitest";
import {regionalFoodRecords,regionalFoodById,regionalFoodForPrefecture,extraRegionalFoods,filterRegionalFood} from "../data/regionalFoodCatalog";
import {prefectures} from "../data/prefectures";
import {journeyRecords} from "../data/journeyCatalog";
import {productionStudy} from "../data/productionStudy";
describe("multiple regional foods and specialties",()=>{
 it("adds 60 specialties and 30 foods while preserving original statistics and stamps",()=>{
  expect(extraRegionalFoods).toHaveLength(90);expect(regionalFoodById.size).toBe(184);
  expect(regionalFoodRecords.filter(r=>r.kind==="specialty")).toHaveLength(107);
  expect(regionalFoodRecords.filter(r=>r.kind==="food")).toHaveLength(77);
  expect(productionStudy).toHaveLength(47);expect(journeyRecords).toHaveLength(141);
  for(const p of prefectures){expect(regionalFoodForPrefecture(p.id,"specialty")).toHaveLength(["kanto","hokkaido-tohoku","chubu","kinki"].includes(p.regionId)?3:1);expect(regionalFoodForPrefecture(p.id,"food")).toHaveLength(["kanto","hokkaido-tohoku","chubu","kinki"].includes(p.regionId)?2:1);}
  expect(extraRegionalFoods.every(r=>r.gi===0&&r.sourceUrl.startsWith("https://")&&r.observe&&r.clue)).toBe(true);
 });
 it("filters region, prefecture, reading and GI",()=>{
  const all={kind:"specialty" as const,region:"all",prefectureId:"all",category:"すべて",query:"",onlyGi:false};
  expect(filterRegionalFood({...all,region:"kanto"})).toHaveLength(21);
  expect(filterRegionalFood({...all,region:"hokkaido-tohoku"})).toHaveLength(21);
  expect(filterRegionalFood({...all,region:"chubu"})).toHaveLength(27);
  expect(filterRegionalFood({...all,region:"kinki"})).toHaveLength(21);
  expect(filterRegionalFood({...all,kind:"food",region:"kinki"})).toHaveLength(14);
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

it("adds 90 description questions with stable IDs and distinct choices",()=>{
 const q=geographyQuestions.filter(q=>q.id.startsWith("geo-food-extra-")||q.id.startsWith("geo-specialty-extra-"));
 expect(q).toHaveLength(90);
 for(const x of q){expect(x.answer.text).toBe(regionalFoodById.get(x.id.slice(4))?.name);expect(x.prompt).toContain("説明に合う");expect(new Set([x.answer.text,...x.distractors.map(o=>o.text)]).size).toBe(x.distractors.length+1);}
});
