import {describe,it,expect} from "vitest";
import {regionalFoodRecords,regionalFoodById,regionalFoodForPrefecture,extraRegionalFoods,filterRegionalFood} from "../data/regionalFoodCatalog";
import {prefectures} from "../data/prefectures";
import {journeyRecords} from "../data/journeyCatalog";
import {productionStudy} from "../data/productionStudy";
describe("multiple regional foods and specialties",()=>{
 it("adds 14 specialties and 7 foods while preserving original statistics and stamps",()=>{
  expect(extraRegionalFoods).toHaveLength(21);expect(regionalFoodById.size).toBe(115);
  expect(regionalFoodRecords.filter(r=>r.kind==="specialty")).toHaveLength(61);
  expect(regionalFoodRecords.filter(r=>r.kind==="food")).toHaveLength(54);
  expect(productionStudy).toHaveLength(47);expect(journeyRecords).toHaveLength(141);
  for(const p of prefectures){expect(regionalFoodForPrefecture(p.id,"specialty")).toHaveLength(p.regionId==="kanto"?3:1);expect(regionalFoodForPrefecture(p.id,"food")).toHaveLength(p.regionId==="kanto"?2:1);}
  expect(extraRegionalFoods.every(r=>r.gi===0&&r.sourceUrl.startsWith("https://")&&r.observe&&r.clue)).toBe(true);
 });
 it("filters region, prefecture, reading and GI",()=>{
  const all={kind:"specialty" as const,region:"all",prefectureId:"all",category:"すべて",query:"",onlyGi:false};
  expect(filterRegionalFood({...all,region:"kanto"})).toHaveLength(21);
  expect(filterRegionalFood({...all,prefectureId:"gunma"})).toHaveLength(3);
  expect(filterRegionalFood({...all,query:"つまごい"}).map(r=>r.id)).toEqual(["specialty-extra-gunma-cabbage"]);
  expect(filterRegionalFood({...all,onlyGi:true})).toHaveLength(44);
  expect(filterRegionalFood({...all,kind:"food",region:"kanto"})).toHaveLength(14);
  expect(filterRegionalFood({...all,kind:"food",query:"やきまんじゅう"}).map(r=>r.id)).toEqual(["food-extra-gunma-yakimanju"]);
 });
});
