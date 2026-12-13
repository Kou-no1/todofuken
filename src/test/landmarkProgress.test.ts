import {describe,it,expect,vi} from "vitest";
import {landmarkRecords,landmarkById,landmarksForPrefecture} from "../data/landmarkCatalog";
import {prefectures} from "../data/prefectures";
import {journeyMedia} from "../data/journeyMedia";
import {LANDMARK_PROGRESS_KEY,emptyLandmarkProgress,completeLandmark,parseLandmarkProgress,persistLandmarkProgress,loadLandmarkProgress,landmarkStudyStats,filterLandmarkStudy,nextUnfinishedLandmark,landmarkInquiry} from "../utils/landmarkProgress";
describe("landmark inquiry passport",()=>{
 it("counts explicit self-confirmation only, deduplicates, and completes prefectures and the nation",()=>{
  let p=emptyLandmarkProgress();expect(landmarkStudyStats(p).completed).toBe(0);
  const gunma=landmarksForPrefecture("gunma");
  for(const r of gunma)p=completeLandmark(p,r.id);
  expect(completeLandmark(p,"invalid")).toBe(p);expect(completeLandmark(p,gunma[0].id)).toBe(p);
  expect(landmarkStudyStats(p)).toMatchObject({completed:3,total:141,completePrefectures:1,prefectureCounts:{gunma:3}});
  for(const r of landmarkRecords)p=completeLandmark(p,r.id);
  expect(landmarkStudyStats(p)).toMatchObject({completed:141,total:141,completePrefectures:prefectures.length});
  expect(parseLandmarkProgress(JSON.stringify(p))).toEqual(p);
 });
 it("filters pending, completed and illustrated items, chooses next without repeats, and has prompts for all records",()=>{
  const pool=landmarksForPrefecture("gunma");const p=completeLandmark(emptyLandmarkProgress(),pool[0].id);
  expect(filterLandmarkStudy(pool,p,"done").map(r=>r.id)).toEqual([pool[0].id]);
  expect(filterLandmarkStudy(pool,p,"todo")).toHaveLength(2);
  const expectedIds=journeyMedia.filter(m=>landmarkById.has(m.id)).map(m=>m.id).sort();
  expect(expectedIds.length).toBeGreaterThanOrEqual(8);
  expect(filterLandmarkStudy(landmarkRecords,p,"all",true).map(r=>r.id).sort()).toEqual(expectedIds);
  expect(nextUnfinishedLandmark(pool,p,pool[2].id)?.id).toBe(pool[1].id);
  expect(nextUnfinishedLandmark([],p)).toBeUndefined();
  expect(landmarkRecords.every(r=>landmarkInquiry(r).length>0)).toBe(true);
  expect(landmarkInquiry(landmarkById.get("place-hiroshima")!)).toContain("平和");
 });
 it("merges valid saved records, does not overwrite unknown schemas, and tolerates storage errors",()=>{
  const map=new Map<string,string>();map.set("pref-puzzle:atlas:v1","keep");
  vi.stubGlobal("localStorage",{getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>map.set(k,v)});
  try{
   const one=completeLandmark(emptyLandmarkProgress(),"place-gunma");
   const two=completeLandmark(emptyLandmarkProgress(),"place-tokyo");
   expect(persistLandmarkProgress(one).saved).toBe(true);
   expect(persistLandmarkProgress(two)).toEqual({progress:{schemaVersion:1,completed:["place-gunma","place-tokyo"]},saved:true});
   expect(loadLandmarkProgress().completed).toHaveLength(2);
   map.set(LANDMARK_PROGRESS_KEY,'{"schemaVersion":2,"completed":[]}');
   expect(persistLandmarkProgress(one).saved).toBe(false);
   expect(map.get(LANDMARK_PROGRESS_KEY)).toBe('{"schemaVersion":2,"completed":[]}');
   expect(map.get("pref-puzzle:atlas:v1")).toBe("keep");
   expect(parseLandmarkProgress('{"schemaVersion":1,"completed":["invalid"]}')).toBeNull();
   vi.stubGlobal("localStorage",{getItem:()=>null,setItem:()=>{throw Error("quota");}});
   expect(persistLandmarkProgress(one)).toEqual({progress:one,saved:false});
  }finally{vi.unstubAllGlobals();}
 });
});
