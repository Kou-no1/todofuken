import { describe, expect, it } from "vitest";
import { prefectures } from "../data/prefectures";
import { regions } from "../data/regions";
import { regionalStudy, regionalStudyById, AGRICULTURE_SOURCE, foodMissionId, sectorShare } from "../data/regionalStudy";
import { createFoodMission, getFoodCollections } from "../utils/foodMission";
import { parseAtlasProgress, addAtlasProgress, emptyAtlasProgress } from "../utils/atlasProgress";

describe("47 prefecture study records",()=>{
  it("covers every prefecture and unique agriculture rank",()=>{
    expect(regionalStudy).toHaveLength(47);
    expect(new Set(regionalStudy.map(r=>r.id))).toEqual(new Set(prefectures.map(p=>p.id)));
    expect(regionalStudy.map(r=>r.rank).sort((a,b)=>a-b)).toEqual(Array.from({length:47},(_,i)=>i+1));
    expect(new Set(regionalStudy.map(r=>r.food)).size).toBe(47);
    expect(AGRICULTURE_SOURCE.year).toBe(2024);
  });
  it("has valid top three ordered sectors and totals",()=>{
    const ranks=[...regionalStudy].sort((a,b)=>a.rank-b.rank);
    expect(ranks.every((r,i)=>i===0||ranks[i-1].total>=r.total)).toBe(true);
    for(const r of regionalStudy){
      expect(r.total).toBeGreaterThan(0);
      expect(r.sectors).toHaveLength(3);
      expect(new Set(r.sectors.map(s=>s.label)).size).toBe(3);
      expect(r.sectors.every((s,i)=>i===0||r.sectors[i-1].amount>=s.amount)).toBe(true);
      expect(r.sectors.reduce((a,s)=>a+s.amount,0)).toBeLessThanOrEqual(r.total+1);
      expect(sectorShare(r.sectors[0].amount,r.total)).toBeLessThanOrEqual(100);
    }
  });
  it("preserves verified sample values",()=>{
    expect(regionalStudyById.get("hokkaido")?.total).toBe(14817);
    expect(regionalStudyById.get("niigata")?.sectors[0]).toEqual({label:"米",amount:2069});
    expect(regionalStudyById.get("okinawa")?.sectors[1]).toEqual({label:"工芸農作物",amount:226});
    expect(regionalStudyById.get("gunma")?.food).toBe("おっきりこみ");
    expect(regionalStudyById.get("saitama")?.food).toBe("中津川いも田楽");
  });
});
describe("food journey questions and collection",()=>{
  it("covers all 47 with unique valid choices and exactly one correct mapping",()=>{
    const q=createFoodMission("all",[],false,()=>0.42);
    expect(q).toHaveLength(47);
    for(const item of q){
      expect(new Set(item.choiceIds).size).toBe(3);
      expect(item.choiceIds[item.answerIndex]).toBe(item.prefectureId);
      expect(item.choiceIds.every(id=>regionalStudyById.has(id))).toBe(true);
    }
  });
  it("respects six regional scopes and missing-only missions",()=>{
    for(const region of regions){
      const q=createFoodMission(region.id,[],false,()=>0.6);
      expect(new Set(q.map(x=>x.prefectureId))).toEqual(new Set(region.prefectureIds));
      const solved=q.map(x=>x.id);
      expect(createFoodMission(region.id,solved,true)).toHaveLength(0);
      expect(createFoodMission(region.id,solved.slice(1),true)).toHaveLength(1);
    }
  });
  it("extends v1 without discarding existing theme IDs",()=>{
    const old=parseAtlasProgress('{"schemaVersion":1,"visited":["tokyo"],"solved":["land-fuji"]}')!;
    const p=addAtlasProgress(old,"solved",foodMissionId("gunma"));
    expect(parseAtlasProgress(JSON.stringify(p))).toEqual(p);
    expect(p.solved).toEqual(["land-fuji","food-gunma"]);
    expect(getFoodCollections(p.solved)).toEqual(["gunma"]);
    expect(addAtlasProgress(emptyAtlasProgress(),"solved","food-fake")).toEqual(emptyAtlasProgress());
  });
});
