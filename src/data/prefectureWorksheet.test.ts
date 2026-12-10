import {describe,it,expect} from "vitest";
import {prefectures} from "./prefectures";
import {prefectureWorksheet} from "./prefectureWorksheet";
import {mediaFor} from "./journeyMedia";
describe("prefecture worksheets",()=>{
 it("uses the actual data for all 47 prefectures without cross-region imagery",()=>{
  for(const p of prefectures){
   const w=prefectureWorksheet(p.id)!;
   expect(w.prefecture.id).toBe(p.id);
   expect(w.region.prefectureIds).toContain(p.id);
   expect(w.groups.map(g=>g.items.length)).toEqual([3,3,2,1]);
   const topicIds=w.groups.flatMap(g=>g.items.map(t=>t.id));
   expect(new Set(topicIds).size).toBe(9);
   expect(w.groups.every(g=>g.items.every(t=>t.sourceUrl.startsWith("https://")))).toBe(true);
   for(const pic of w.pictures){
    expect(pic.id==="prefecture-"+p.id||topicIds.includes(pic.id)).toBe(true);
    expect(mediaFor(pic.id)?.status).toBe(pic.status);
    expect(pic.id).not.toBe("place-hiroshima");
   }
   if(w.capitalPicture)expect(w.capitalPicture.id).toBe("capital-"+p.id);
  }
  expect(prefectureWorksheet("invalid")).toBeUndefined();
 });
});
