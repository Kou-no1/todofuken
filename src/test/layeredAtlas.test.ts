import {describe,it,expect} from "vitest";
import {prefectures} from "../data/prefectures";
import {layerRows,layerMetrics,layerMax,layerBand,layerRanges,layerValue,scopedFeatures,compareLayer} from "../data/layeredAtlas";
describe("layered geography atlas",()=>{
 it("uses 47 existing prefectures and fixed national bands",()=>{
  expect(layerRows.map(r=>r.id)).toEqual(prefectures.map(p=>p.id));expect(layerRows).toHaveLength(47);
  for(const m of layerMetrics){const max=layerMax(m.id),ranges=layerRanges(m.id);expect(max).toBeGreaterThan(0);expect(ranges[0].low).toBe(0);expect(ranges[4].high).toBe(max);
   for(const r of layerRows){const v=r[m.id];expect(v).not.toBeNull();const b=layerBand(v,max)!;expect(v!).toBeGreaterThanOrEqual(ranges[b].low);expect(v!).toBeLessThanOrEqual(ranges[b].high);}
  }
  expect(layerBand(null,10)).toBeNull();expect(layerBand(-1,10)).toBeNull();expect(layerBand(10,10)).toBe(4);expect(layerBand(0,10)).toBe(0);
 });
 it("compares like units and keeps source-year context",()=>{
  expect(compareLayer("agriculture","gunma","tokyo")).toEqual({left:2868,right:226,delta:2642,larger:"gunma"});
  expect(compareLayer("shipments","gunma","tokyo")).toEqual({left:101485,right:85527,delta:15958,larger:"gunma"});
  expect(layerValue("workers","gunma")).toBe("218,386 人");
  expect(compareLayer("agriculture","unknown","tokyo")).toBeNull();
  expect(layerMetrics.map(m=>m.year)).toEqual([2024,2023,2024,2024]);
 });
 it("filters representative features without duplication",()=>{
  expect(scopedFeatures("all",["mountain","river","plain","industry"])).toHaveLength(33);
  expect(scopedFeatures("all",[])).toEqual([]);expect(scopedFeatures("all",["plain"])).toHaveLength(5);
  const kanto=scopedFeatures("kanto",["mountain","river","plain","industry"]);
  expect(kanto.length).toBeGreaterThan(0);expect(kanto.every(f=>prefectures.find(p=>p.id===f.anchorPrefectureId)?.regionId==="kanto")).toBe(true);
 });
});
