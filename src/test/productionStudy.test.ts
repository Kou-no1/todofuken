import {describe,it,expect} from "vitest";
import {prefectures} from "../data/prefectures";
import {productionStudy,productionById,industryExamples,industryRanking,industryRank,industryBand,industryMetrics,INDUSTRY_SOURCE,specialtySource} from "../data/productionStudy";
import {geographyQuestions} from "../data/geographyQuestions";
describe("official industry and specialty dataset",()=>{
 it("covers all 47 and separates 44 GI records from three local examples",()=>{
  expect(new Set(productionStudy.map(r=>r.id))).toEqual(new Set(prefectures.map(p=>p.id)));
  expect(productionStudy.filter(r=>r.gi>0)).toHaveLength(44);
  expect(new Set(productionStudy.filter(r=>r.gi>0).map(r=>r.gi)).size).toBe(44);
  expect(productionById.get("gunma")?.gi).toBe(163);
  expect(specialtySource("saitama").url).toContain("pref.saitama.lg.jp");
 });
 it("checks rounded totals, metric years and sample ranks",()=>{
  expect(Math.abs(productionStudy.reduce((n,r)=>n+r.shipments,0)-INDUSTRY_SOURCE.nationalShipments)).toBeLessThanOrEqual(24);
  expect(productionStudy.reduce((n,r)=>n+r.workers,0)).toBe(INDUSTRY_SOURCE.nationalWorkers);
  expect(productionStudy.reduce((n,r)=>n+r.sites,0)).toBe(INDUSTRY_SOURCE.nationalSites);
  expect(industryRanking("shipments")[0].id).toBe("aichi");
  expect(industryRank("osaka","sites")).toBe(1);
  expect(industryMetrics[0].year).toBe(2023);
  expect(industryRanking("shipments","kanto")).toHaveLength(7);
  for(const m of industryMetrics)for(const r of productionStudy)expect(industryBand(r[m.id],m.id)).toBeGreaterThanOrEqual(0);
 });
 it("integrates every specialty and 53 industry questions",()=>{
  expect(industryExamples).toHaveLength(6);
  expect(geographyQuestions.filter(q=>q.category==="specialty")).toHaveLength(107);
  expect(geographyQuestions.filter(q=>q.category==="industry")).toHaveLength(53);
  const data=geographyQuestions.filter(q=>q.id.startsWith("industry-data-"));
  expect(new Set(data.map(q=>q.prompt)).size).toBe(47);
  for(const q of data)expect(new Set(q.prefectureIds).size).toBe(3);
  for(const q of geographyQuestions.filter(q=>q.id.startsWith("industry-product-"))) {
   expect(q.distractors).toHaveLength(3);
   expect(q.answer.text).not.toMatch(/[（(]/);
  }
 });
});
