/// <reference types="node" />
import {execFileSync,spawnSync} from "node:child_process";
import {describe,it,expect} from "vitest";
import visualPlan from "./atlasVisualPlan.json";
import {isKnownMediaId} from "./journeyMedia";
import {prefectures} from "./prefectures";
import {mapFeatures} from "./landIndustryMap";
import {atlasTopics} from "./atlasTopics";
import {industryExamples} from "./productionStudy";
type Row={id:string;kind:string;status:string;prefecture:string};
function report(args:string[]){return JSON.parse(execFileSync(process.execPath,["scripts/report-atlas-art.mjs",...args],{encoding:"utf8",maxBuffer:4*1024*1024}));}
describe("visual atlas plan",()=>{
 it("covers every additional visual subject with stable recognized IDs",()=>{
  expect(visualPlan).toHaveLength(145);
  expect(new Set(visualPlan.map(r=>r.id)).size).toBe(145);
  expect(visualPlan.every(r=>isKnownMediaId(r.id)&&r.brief.length>0&&r.sourceUrl.startsWith("https://"))).toBe(true);
  const ids=new Set(visualPlan.map(r=>r.id));
  for(const p of prefectures){expect(ids.has("prefecture-"+p.id)).toBe(true);expect(ids.has("capital-"+p.id)).toBe(true);}
  for(const f of mapFeatures)expect(ids.has("feature-"+f.id)).toBe(true);
  for(const t of atlasTopics)expect(ids.has("theme-"+t.id)).toBe(true);
  for(const e of industryExamples)expect(ids.has("industry-product-"+e.id)).toBe(true);
  expect(visualPlan.filter(r=>r.kind==="agri-sector")).toHaveLength(7);
  expect(isKnownMediaId("prefecture-nonexistent")).toBe(false);
 });
 it("retains legacy report and audits all 568 unique topics",()=>{
  expect(report(["--json"]).total.total).toBe(376);
  const all=report(["--all","--json"]);
  const rows:Row[]=all.records;
  expect(rows).toHaveLength(568);
  expect(new Set(rows.map(r=>r.id)).size).toBe(rows.length);
  expect(rows.every(r=>isKnownMediaId(r.id))).toBe(true);
  expect(rows.find(r=>r.id==="place-hiroshima")?.status).toBe("separate-review");
  for(const p of prefectures){const items=rows.filter(r=>r.prefecture===p.name);for(const [kind,n] of [["place",3],["specialty",3],["food",2],["craft",1],["prefecture",1],["capital",1]] as const)expect(items.filter(r=>r.kind===kind)).toHaveLength(n);}
 });
 it("groups production by region and puts prefecture/capital covers first",()=>{
  const prompts=report(["--prompts","--stage=cover","--region=kanto"]);
  const expected=report(["--all","--json"]).records.filter((r:Row&{region:string})=>r.region==="kanto"&&["prefecture","capital"].includes(r.kind)&&r.status==="missing");
  expect(prompts).toHaveLength(expected.length);
  expect(prompts.every((r:{stage:string;region:string;originalFile:string;id:string})=>r.stage==="cover"&&r.region==="kanto"&&r.originalFile===r.id+".png")).toBe(true);
  const expectedOrder=prefectures.filter(p=>p.regionId==="kanto").flatMap(p=>["prefecture-"+p.id,"capital-"+p.id]).filter(id=>expected.some((r:Row)=>r.id===id));
  expect(prompts.map((r:{id:string})=>r.id)).toEqual(expectedOrder);
  expect(report(["--prompts","--stage=cover","--region=kanto","--limit=2"])).toHaveLength(Math.min(2,expected.length));
  expect(report(["--batches"]).reduce((n:number,r:{cover:number})=>n+r.cover,0)).toBe(report(["--prompts","--stage=cover"]).length);
  expect(visualPlan.find(r=>r.id==="prefecture-hiroshima")?.subject).toBe("尾道の町並み");
 });
 it("tracks prepared originals independently of registered images",()=>{
  const all=report(["--all","--json"]);
  const row=all.records.find((r:Row)=>r.id==="prefecture-ibaraki");
  const prepared=report(["--prepared"]);
  if(row.status==="prepared"){
   expect(prepared.some((r:{id:string;registered:boolean;packFile:string})=>r.id===row.id&&!r.registered&&r.packFile==="todofuken_kanto_cover_batch01.zip")).toBe(true);
   expect(report(["--prompts"]).some((r:{id:string})=>r.id===row.id)).toBe(false);
  }else expect(["candidate","approved"]).toContain(row.status);
  expect(all.total.total).toBe(all.total.approved+all.total.candidate+all.total.missing+all.total.prepared+all.total.separateReview);
 });
 it("generates prompts only for missing subjects, never separate-review or approved items",()=>{
  const all=report(["--all","--json"]);
  const prompts:{id:string;prompt:string;reviewRequired:boolean}[]=report(["--prompts"]);
  expect(prompts.map(r=>r.id).sort()).toEqual(all.records.filter((r:Row)=>r.status==="missing").map((r:Row)=>r.id).sort());
  expect(prompts.every(r=>r.reviewRequired&&r.prompt.includes("文字・ラベル・画面UI"))).toBe(true);
  const incomplete=all.records.some((r:Row)=>r.status!=="approved"&&r.status!=="separate-review");
  const gate=spawnSync(process.execPath,["scripts/report-atlas-art.mjs","--require-complete"],{encoding:"utf8"});
  expect(gate.status).toBe(incomplete?1:0);
 });
});
