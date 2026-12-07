import {describe,it,expect} from "vitest";
import {prefectures} from "../data/prefectures";
import {regions} from "../data/regions";
import {journeyRecords,journeyById,journeyKinds,craftRecords,placeRecords} from "../data/journeyCatalog";
import {createJourneyMission,scopedJourney,journeyCounts} from "../utils/journeyMission";
import {parseAtlasProgress,addAtlasProgress} from "../utils/atlasProgress";

describe("journey content",()=>{
  it("has 141 distinct stable records, three per prefecture, with source references",()=>{
    expect(journeyRecords).toHaveLength(141);
    expect(journeyById.size).toBe(141);
    for(const list of [craftRecords,placeRecords]){
      expect(new Set(list.map(r=>r.prefectureId))).toEqual(new Set(prefectures.map(p=>p.id)));
      expect(new Set(list.map(r=>r.name)).size).toBe(47);
      expect(list.every(r=>r.sourceUrl.startsWith("https://")&&r.reading&&r.checkedAt)).toBe(true);
    }
    expect(journeyById.get("craft-gunma")?.name).toBe("伊勢崎絣");
    expect(journeyById.get("craft-saitama")?.name).toBe("岩槻人形");
    expect(journeyById.get("place-tottori")?.name).toBe("鳥取砂丘");
  });
  it("generates complete courses with unambiguous choices of the same kind",()=>{
    for(const course of ["food","craft","place","mixed"] as const){
      const questions=createJourneyMission(course,"all",[],false,undefined,()=>0.41);
      expect(questions.length).toBe(course==="mixed"?141:47);
      expect(new Set(questions.map(q=>q.id)).size).toBe(questions.length);
      for(const q of questions){
        expect(q.choiceIds).toHaveLength(3);
        expect(new Set(q.choiceIds.map(id=>journeyById.get(id)?.name)).size).toBe(3);
        expect(q.choiceIds[q.answerIndex]).toBe(q.id);
        expect(q.choiceIds.every(id=>journeyById.get(id)?.kind===q.kind)).toBe(true);
      }
    }
  });
  it("limits daily-size missions, regions, and excludes collected only when requested",()=>{
    for(const region of regions){
      const full=scopedJourney("mixed",region.id,[],false);
      expect(full.length).toBe(region.prefectureIds.length*3);
      const solved=full.slice(0,2).map(r=>r.id);
      const short=createJourneyMission("mixed",region.id,solved,true,5,()=>0.7);
      expect(short).toHaveLength(5);
      expect(short.every(q=>!solved.includes(q.id)&&region.prefectureIds.includes(q.prefectureId))).toBe(true);
      expect(scopedJourney("mixed",region.id,solved,false)).toHaveLength(full.length);
      expect(scopedJourney("mixed",region.id,full.map(r=>r.id),true)).toHaveLength(0);
    }
  });
  it("preserves older food/theme IDs and counts a prefecture only after three correct items",()=>{
    let p=parseAtlasProgress('{"schemaVersion":1,"visited":["gunma"],"solved":["land-fuji","food-gunma"]}')!;
    expect(journeyCounts(p.solved).complete).toBe(0);
    p=addAtlasProgress(p,"solved","craft-gunma");
    p=addAtlasProgress(p,"solved","place-gunma");
    expect(parseAtlasProgress(JSON.stringify(p))).toEqual(p);
    expect(journeyCounts([...p.solved,"place-gunma","unknown"]).total).toBe(3);
    expect(journeyCounts(p.solved).complete).toBe(1);
    expect(journeyCounts(journeyRecords.map(r=>r.id)).complete).toBe(47);
    expect(journeyKinds.every(k=>journeyCounts(p.solved).byKind[k.id]===1)).toBe(true);
  });
});
