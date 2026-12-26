import {describe,it,expect} from "vitest";
import {BACKUP_FORMAT,createLearningBackup,parseLearningBackup,restoreLearningBackup,planLearningRestore,isLearningKey,type LearningBackup} from "../utils/learningBackup";
class Memory {
 map=new Map<string,string>(); failOn="";
 get length(){return this.map.size;}
 key(i:number){return [...this.map.keys()][i]??null;}
 getItem(k:string){return this.map.get(k)??null;}
 setItem(k:string,v:string){if(k===this.failOn)throw Error("quota");this.map.set(k,v);}
 removeItem(k:string){this.map.delete(k);}
}
const date="2026-12-08T00:00:00Z";
const atlas="pref-puzzle:atlas:v1",best="pref-puzzle:best:prefecture-national",geo="pref-puzzle:geography-test:v1",capital="pref-puzzle:capital-map:v1",feature="pref-puzzle:feature-map:v1",writing="pref-puzzle:handwriting:v1",learning="pref-puzzle:learning:v1",daily="pref-puzzle:best:prefecture-daily:2026-12-08";
const bestValue=(seconds:number,mistakes=0)=>JSON.stringify({mode:"prefecture-national",bestTimeSeconds:seconds,bestMistakes:mistakes,achievedAt:date});
const pack=(records:Record<string,string>):LearningBackup=>({format:BACKUP_FORMAT,schemaVersion:1,exportedAt:date,records});
const av=(visited:string[],solved:string[])=>JSON.stringify({schemaVersion:1,visited,solved});
describe("complete learning backup",()=>{
 it("exports only validated learning keys and excludes corrupt, unrelated and settings keys",()=>{
  const s=new Memory();
  s.setItem(atlas,av(["gunma"],["food-gunma"]));s.setItem(best,bestValue(100));
  s.setItem(daily,JSON.stringify({mode:"prefecture-daily",challengeId:"2026-12-08",bestTimeSeconds:21,bestMistakes:0,achievedAt:date}));
  s.setItem(capital,"{");s.setItem("other-app:secret","private");s.setItem("pref-puzzle:settings:sound","on");s.setItem("pref-puzzle:best:unknown","{}");
  const {backup,skipped}=createLearningBackup(s,new Date(date));
  expect(skipped).toBe(1);expect(Object.keys(backup!.records).sort()).toEqual([atlas,best,daily].sort());
  expect(parseLearningBackup(JSON.stringify(backup))).toEqual(backup);
  expect(s.getItem(capital)).toBe("{");
 });
 it("rejects unknown keys, dates, wrong IDs, mismatched best records and invalid types before writing",()=>{
  const invalidRecords:Record<string,string>[]=[{["other-app:secret"]:"{}"},{[atlas]:av(["bad"],[])},{[best]:JSON.stringify({mode:"prefecture-national-color",bestTimeSeconds:30,bestMistakes:0,achievedAt:date})},{[geo]:JSON.stringify({schemaVersion:1,items:{"shape-gunma":{attempts:1,correct:2,lastCorrect:true}}})}];
  for(const records of invalidRecords){
   expect(parseLearningBackup(JSON.stringify(pack(records)))).toBeNull();
  }
  expect(isLearningKey("pref-puzzle:best:prefecture-daily:2026-02-30")).toBe(false);
  expect(isLearningKey("pref-puzzle:best:capital-quiz:national")).toBe(true);
  expect(parseLearningBackup(JSON.stringify({...pack({}),schemaVersion:2}))).toBeNull();
 });
 it("merges sets, best times and review histories without double counting repeated imports",()=>{
  const s=new Memory();s.setItem(atlas,av(["gunma"],["food-gunma"]));s.setItem(best,bestValue(100,1));
  s.setItem(capital,JSON.stringify({schemaVersion:1,label:["gunma"],pin:[]}));
  s.setItem(writing,JSON.stringify({prefecture:["gunma"],capital:[]}));
  s.setItem(feature,JSON.stringify({schemaVersion:1,solved:[]}));
  s.setItem(geo,JSON.stringify({schemaVersion:1,items:{"shape-gunma":{attempts:2,correct:1,lastCorrect:false}}}));
  s.setItem(learning,JSON.stringify({gunma:{mistakes:4,cleanStreak:0,needsReview:true,lastPracticedAt:"2026-12-01T00:00:00Z"}}));
  const incoming=pack({[atlas]:av(["tokyo"],["food-tokyo"]),[best]:bestValue(90,4),[capital]:JSON.stringify({schemaVersion:1,label:["tokyo"],pin:["gunma"]}),[writing]:JSON.stringify({prefecture:[],capital:["tokyo"]}),[geo]:JSON.stringify({schemaVersion:1,items:{"shape-gunma":{attempts:3,correct:2,lastCorrect:true}}}),[learning]:JSON.stringify({gunma:{mistakes:1,cleanStreak:2,needsReview:false,lastPracticedAt:date}})});
  expect(planLearningRestore(s,incoming)?.changes).toHaveLength(6);
  expect(restoreLearningBackup(s,incoming).status).toBe("ok");
  expect(JSON.parse(s.getItem(atlas)!)).toEqual({schemaVersion:1,visited:["gunma","tokyo"],solved:["food-gunma","food-tokyo"]});
  expect(JSON.parse(s.getItem(best)!).bestTimeSeconds).toBe(90);
  expect(JSON.parse(s.getItem(capital)!).pin).toEqual(["gunma"]);
  expect(JSON.parse(s.getItem(learning)!).gunma).toEqual({mistakes:4,cleanStreak:2,needsReview:false,lastPracticedAt:date});
  expect(JSON.parse(s.getItem(geo)!).items["shape-gunma"].attempts).toBe(3);
  expect(restoreLearningBackup(s,incoming)).toEqual({status:"ok",changed:0,kept:6,blocked:0});
 });
 it("protects unrecognized local data and better times; does not touch unrelated keys",()=>{
  const s=new Memory();s.setItem(atlas,"corrupt");s.setItem(best,bestValue(80));s.setItem("other-app:key","keep");
  const result=restoreLearningBackup(s,pack({[atlas]:av(["tokyo"],[]),[best]:bestValue(100)}));
  expect(result).toEqual({status:"ok",changed:0,kept:1,blocked:1});expect(s.getItem(atlas)).toBe("corrupt");expect(s.getItem("other-app:key")).toBe("keep");
 });
 it("backs up and merges landmark inquiry progress without changing old stamp IDs",()=>{
  const key="pref-puzzle:landmarks:v1",s=new Memory();
  s.setItem(atlas,av(["gunma"],["food-gunma"]));
  s.setItem(key,JSON.stringify({schemaVersion:1,completed:["place-gunma"]}));
  expect(isLearningKey(key)).toBe(true);
  expect(createLearningBackup(s,new Date(date)).backup?.records[key]).toBe(s.getItem(key));
  const input=pack({[key]:JSON.stringify({schemaVersion:1,completed:["place-gunma","landmark-okinawa-iriomote"]})});
  expect(restoreLearningBackup(s,input).changed).toBe(1);
  expect(JSON.parse(s.getItem(key)!).completed).toEqual(["place-gunma","landmark-okinawa-iriomote"]);
  expect(restoreLearningBackup(s,input).changed).toBe(0);
  expect(s.getItem(atlas)).toBe(av(["gunma"],["food-gunma"]));
  expect(parseLearningBackup(JSON.stringify(pack({[key]:'{"schemaVersion":1,"completed":["Not An ID"]}'})))).toBeNull();
  // A backup made before a landmark was retired or renamed must still restore everything else.
  const retired=pack({[key]:JSON.stringify({schemaVersion:1,completed:["landmark-retired-example"]}),[atlas]:av(["tokyo"],[])});
  expect(parseLearningBackup(JSON.stringify(retired))).not.toBeNull();
  expect(restoreLearningBackup(s,retired).changed).toBe(2);
  expect(JSON.parse(s.getItem(key)!).completed).toEqual(["place-gunma","landmark-okinawa-iriomote","landmark-retired-example"]);
  expect(JSON.parse(s.getItem(atlas)!).visited).toEqual(["gunma","tokyo"]);
  s.setItem(key,'{"schemaVersion":2,"completed":[]}');
  expect(restoreLearningBackup(s,input).blocked).toBe(1);
  expect(s.getItem(key)).toBe('{"schemaVersion":2,"completed":[]}');
 });
 it("rolls back successful writes after a later quota failure",()=>{
  const s=new Memory();s.setItem(atlas,av(["gunma"],[]));s.failOn=best;
  const result=restoreLearningBackup(s,pack({[atlas]:av(["tokyo"],[]),[best]:bestValue(80)}));
  expect(result.status).toBe("rolled-back");expect(s.getItem(atlas)).toBe(av(["gunma"],[]));expect(s.getItem(best)).toBeNull();
 });
});

it("merges stage clears and industry cards without adding skipped stages",()=>{
 const key="pref-puzzle:treasure:v1";
 const source=new Memory(),target=new Memory();
 source.setItem(key,JSON.stringify({schemaVersion:1,cards:["hokkaido"],cleared:[5]}));
 target.setItem(key,JSON.stringify({schemaVersion:1,cards:["gunma"],cleared:[2]}));
 const {backup}=createLearningBackup(source,new Date(date));
 const parsed=parseLearningBackup(JSON.stringify(backup));
 expect(restoreLearningBackup(target,parsed!).status).toBe("ok");
 expect(JSON.parse(target.getItem(key)!)).toEqual({schemaVersion:1,cards:["gunma","hokkaido"],cleared:[2,5]});
 expect(parseLearningBackup(JSON.stringify({...backup,records:{[key]:'{"schemaVersion":1,"cards":["unknown"],"cleared":[0]}'}}))).toBeNull();
});

it("keeps master and hard records independent across export and restore",()=>{
 const source=new Memory(), target=new Memory();
 const master="pref-puzzle:best:prefecture-national-master";
 const time=JSON.stringify({...JSON.parse(bestValue(45)),mode:"prefecture-national-master"});
 source.setItem(master,time);
 target.setItem(best,bestValue(120));
 const {backup}=createLearningBackup(source,new Date(date));
 expect(backup?.records).toEqual({[master]:time});
 const parsed=parseLearningBackup(JSON.stringify(backup));
 expect(restoreLearningBackup(target,parsed!).status).toBe("ok");
 expect(target.getItem(master)).toBe(time);
 expect(target.getItem(best)).toBe(bestValue(120));
});

it("backs up inquiry progress without replacing malformed or future records",async()=>{
 const {INQUIRY_KEY,initialInquiry,changeInquiry}=await import("../utils/inquiry");
 const {detectSavedLearning}=await import("../utils/learningBackup");
 const source=new Memory(),target=new Memory();
 source.setItem(INQUIRY_KEY,JSON.stringify(initialInquiry()));
 expect(detectSavedLearning(source)).toBe("none");
 const first=changeInquiry(initialInquiry(),{type:"predict",choice:"高いところ"});
 source.setItem(INQUIRY_KEY,JSON.stringify(first));
 expect(detectSavedLearning(source)).toBe("has");
 const {backup}=createLearningBackup(source,new Date(date));
 expect(backup?.records[INQUIRY_KEY]).toBe(source.getItem(INQUIRY_KEY));
 expect(restoreLearningBackup(target,backup!).changed).toBe(1);
 expect(restoreLearningBackup(target,backup!).changed).toBe(0);
 for(const raw of ["{broken",JSON.stringify({...first,schemaVersion:2})]){
  target.setItem(INQUIRY_KEY,raw);
  expect(restoreLearningBackup(target,backup!).blocked).toBe(1);
  expect(target.getItem(INQUIRY_KEY)).toBe(raw);
 }
});
