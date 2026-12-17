import {describe,it,expect} from "vitest";
import {makeInquiryWorksheet} from "../data/inquiryWorksheet";
import {layerMetrics,layerById,layerMax} from "../data/layeredAtlas";
import {prefectures} from "../data/prefectures";
describe("inquiry worksheet",()=>{
 it("uses the same two prefectures, year, exact data and difference as the atlas",()=>{
  const p=makeInquiryWorksheet({metric:"agriculture",left:"gunma",right:"tokyo",kinds:["plain"]})!;
  expect(p.rows.map(r=>[r.letter,r.prefecture.id,r.value])).toEqual([["A","gunma",2868],["B","tokyo",226]]);
  expect(p.comparison.delta).toBe(2642);
  expect(p.comparisonAnswer).toBe("群馬県の方が 2,642 億円 大きい。");
  expect(p.metric.year).toBe(2024);expect(p.barMax).toBe(2868);
  expect(p.max).toBe(layerMax("agriculture"));
 });
 it("accepts every distinct pair of the 47 prefectures and all four metrics",()=>{
  for(const m of layerMetrics)for(const a of prefectures)for(const b of prefectures){
   const p=makeInquiryWorksheet({metric:m.id,left:a.id,right:b.id,kinds:["mountain","river","plain","industry"]});
   if(a.id===b.id){expect(p).toBeNull();continue;}
   expect(p).not.toBeNull();
   expect(p!.comparison.delta).toBe(Math.abs(layerById.get(a.id)![m.id]!-layerById.get(b.id)![m.id]!));
   expect(p!.metric.id).toBe(m.id);
   for(const row of p!.rows){expect(row.examples.length).toBeLessThanOrEqual(2);expect(row.examples.every(f=>f.anchorPrefectureId===row.prefecture.id)).toBe(true);}
  }
 });
 it("only includes requested feature types, preserves actual reference years and rejects unknown prefectures",()=>{
  expect(makeInquiryWorksheet({metric:"sites",left:"unknown",right:"tokyo",kinds:[]})).toBeNull();
  const p=makeInquiryWorksheet({metric:"shipments",left:"gunma",right:"tokyo",kinds:[]})!;
  expect(p.rows.every(r=>r.examples.length===0)).toBe(true);
  expect(p.metric.year).toBe(2023);expect(p.comparison.delta).toBe(15958);
 });
});
