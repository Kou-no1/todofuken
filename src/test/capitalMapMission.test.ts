import {describe,it,expect,vi} from "vitest";
import {capitalMapPoints,capitalMapById,projectCapital} from "../data/capitalMapPoints";
import {regions} from "../data/regions";
import {emptyCapitalMapRecord,makeCapitalMapQuestions,capitalQuestionBox,parseCapitalMapRecord,mergeCapitalMapRecord,saveCapitalMapRecord,scopeCapitalMap,CAPITAL_MAP_KEY} from "../utils/capitalMapMission";
describe("capital map points",()=>{
 it("has exactly 47 unique actual coordinate reference points",()=>{
  expect(capitalMapPoints).toHaveLength(47);
  expect(capitalMapById.size).toBe(47);
  expect(capitalMapById.get("tokyo")?.prefecture.capital).toBe("新宿区");
  expect(capitalMapById.get("gunma")?.point.x).toBeCloseTo(711.5,2);
  expect(capitalMapById.get("okinawa")?.point.y).toBeCloseTo(838.227,2);
  expect(projectCapital({lat:43.0642,lon:141.3469}).y).toBeCloseTo(134.159,2);
  for(const p of capitalMapPoints){expect(Number.isFinite(p.point.x)&&Number.isFinite(p.point.y)).toBe(true);}
 });
 it("uses unique correct IDs and region-specific targets and candidates",()=>{
  for(const kind of ["label","pin"] as const)for(const region of regions){
   const q=makeCapitalMapQuestions(kind,region.id,emptyCapitalMapRecord(),false,undefined,()=>.42);
   expect(q).toHaveLength(region.prefectureIds.length);
   for(const item of q){
    expect(new Set(item.choiceIds).size).toBe(3);
    expect(item.choiceIds[item.answerIndex]).toBe(item.targetId);
    expect(item.choiceIds.every(id=>region.prefectureIds.includes(id))).toBe(true);
    const box=capitalQuestionBox(item.choiceIds);
    for(const id of item.choiceIds){const p=capitalMapById.get(id)!.point;expect(p.x).toBeGreaterThan(box.x);expect(p.y).toBeGreaterThan(box.y);expect(p.x).toBeLessThan(box.x+box.width);expect(p.y).toBeLessThan(box.y+box.height);}
   }
  }
 });
 it("limits practice and separates label and pin progress",()=>{
  const r={schemaVersion:1,label:["gunma"],pin:[]} as const;
  const rec={schemaVersion:1,label:[...r.label],pin:[...r.pin]} as ReturnType<typeof emptyCapitalMapRecord>;
  expect(scopeCapitalMap("kanto","label",rec,true)).toHaveLength(6);
  expect(scopeCapitalMap("kanto","pin",rec,true)).toHaveLength(7);
  expect(makeCapitalMapQuestions("label","all",rec,true,5,()=>.3)).toHaveLength(5);
  expect(parseCapitalMapRecord('{"schemaVersion":1,"label":["fake"],"pin":[]}')).toBeNull();
  expect(mergeCapitalMapRecord(rec,{schemaVersion:1,label:["gunma"],pin:["tokyo"]})).toEqual({schemaVersion:1,label:["gunma"],pin:["tokyo"]});
 });
 it("protects unknown stored schema and existing puzzle data",()=>{
  const data=new Map<string,string>([[CAPITAL_MAP_KEY,'{"schemaVersion":2}'],["pref-puzzle:learning:v1","legacy"]]);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)});
  expect(saveCapitalMapRecord(emptyCapitalMapRecord())).toBe(false);
  expect(data.get(CAPITAL_MAP_KEY)).toBe('{"schemaVersion":2}');
  expect(data.get("pref-puzzle:learning:v1")).toBe("legacy");
  vi.unstubAllGlobals();
 });
});
