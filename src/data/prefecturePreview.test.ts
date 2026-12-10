import {describe,it,expect} from "vitest";
import {prefectures} from "./prefectures";
import {prefecturePreview} from "./prefecturePreview";
import {landmarksForPrefecture} from "./landmarkCatalog";
import {regionalFoodForPrefecture} from "./regionalFoodCatalog";
import {journeyRecord} from "./journeyCatalog";
import {mediaFor} from "./journeyMedia";
describe("prefecture preview",()=>{
 it("never substitutes another prefecture's imagery or an unapproved fallback",()=>{
  for(const p of prefectures){
   const result=prefecturePreview(p.id);
   const dedicated=mediaFor("prefecture-"+p.id);
   if(dedicated){expect(result?.id).toBe(dedicated.id);expect(result?.dedicated).toBe(true);continue;}
   const ids=[...landmarksForPrefecture(p.id),...regionalFoodForPrefecture(p.id,"specialty"),...regionalFoodForPrefecture(p.id,"food"),journeyRecord("craft",p.id)].filter(r=>r&&r.id!=="place-hiroshima"&&mediaFor(r.id)?.status==="approved").map(r=>r!.id);
   expect(result?.id).toBe(ids[0]);
   if(result){expect(result.status).toBe("approved");expect(result.dedicated).toBe(false);expect(result.name.length).toBeGreaterThan(0);}
  }
  expect(prefecturePreview("missing")).toBeUndefined();
 });
});
