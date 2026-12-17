import {describe,it,expect,vi} from "vitest";
import {landmarkRecords,landmarkById,landmarksForPrefecture} from "../data/landmarkCatalog";
import {prefectures} from "../data/prefectures";
import {journeyMedia} from "../data/journeyMedia";
import {LANDMARK_PROGRESS_KEY,emptyLandmarkProgress,completeLandmark,parseLandmarkProgress,persistLandmarkProgress,loadLandmarkProgress,landmarkStudyStats,filterLandmarkStudy,nextUnfinishedLandmark,landmarkInquiry,mergeLandmarkProgress,isStoredLandmarkId,MAX_LANDMARK_PROGRESS_IDS} from "../utils/landmarkProgress";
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
 it("keeps retired landmark IDs without breaking counts, saving or merging",()=>{
  expect(landmarkRecords.every(r=>isStoredLandmarkId(r.id))).toBe(true);
  const retired="landmark-kyoto-retired-example";expect(landmarkById.has(retired)).toBe(false);
  const stored=parseLandmarkProgress(JSON.stringify({schemaVersion:1,completed:["place-gunma",retired,retired]}));
  expect(stored).toEqual({schemaVersion:1,completed:["place-gunma",retired]});
  expect(landmarkStudyStats(stored!)).toMatchObject({completed:1,total:landmarkRecords.length,prefectureCounts:{gunma:1}});
  expect(filterLandmarkStudy(landmarkRecords,stored!,"done").map(r=>r.id)).toEqual(["place-gunma"]);
  const map=new Map<string,string>([[LANDMARK_PROGRESS_KEY,JSON.stringify(stored)]]);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>map.set(k,v)});
  try{
   const outcome=persistLandmarkProgress(completeLandmark(emptyLandmarkProgress(),"place-tokyo"));
   expect(outcome.saved).toBe(true);
   expect(JSON.parse(map.get(LANDMARK_PROGRESS_KEY)!).completed).toEqual(["place-gunma",retired,"place-tokyo"]);
  }finally{vi.unstubAllGlobals();}
  const many=Array.from({length:MAX_LANDMARK_PROGRESS_IDS},(_,i)=>"landmark-retired-"+i);
  const merged=mergeLandmarkProgress({schemaVersion:1,completed:many},{schemaVersion:1,completed:["place-gunma"]});
  expect(merged.completed).toHaveLength(MAX_LANDMARK_PROGRESS_IDS);expect(merged.completed[0]).toBe("place-gunma");
  expect(parseLandmarkProgress(JSON.stringify(merged))).toEqual(merged);
  expect(parseLandmarkProgress(JSON.stringify({schemaVersion:1,completed:[...many,"place-gunma"]}))).toBeNull();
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
   for(const bad of ['""','"Place Gunma"','"place_gunma"','1','null','"'+"a".repeat(81)+'"'])
    expect(parseLandmarkProgress('{"schemaVersion":1,"completed":['+bad+']}')).toBeNull();
   vi.stubGlobal("localStorage",{getItem:()=>null,setItem:()=>{throw Error("quota");}});
   expect(persistLandmarkProgress(one)).toEqual({progress:one,saved:false});
  }finally{vi.unstubAllGlobals();}
 });
});
