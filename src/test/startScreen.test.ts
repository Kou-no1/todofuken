import {describe,it,expect} from "vitest";
import {detectSavedLearning} from "../utils/learningBackup";
import {directionToTarget, parseStartOption, stageRequest, LEVEL_KEY, START_KEY} from "../utils/startScreen";

function fixture(records:Record<string,string>) {
  return {length:Object.keys(records).length, key:(i:number)=>Object.keys(records)[i],
    getItem:(key:string)=>records[key], setItem:()=>{throw Error("unexpected write")}, removeItem:()=>{throw Error("unexpected removal")}};
}
describe("entry",()=>{
  it("accepts a single known stage",()=>{
    for(let i=1;i<=5;i++) expect(stageRequest("?stage="+i)).toBe(i);
    for(const s of ["","?stage=01","?stage=6","?stage=1&stage=2","?stage=2.0"]) expect(stageRequest(s)).toBeNull();
  });
  it("never treats settings, invalid or empty records as learning",()=>{
    expect(detectSavedLearning(fixture({
      [LEVEL_KEY]:"time-attack",[START_KEY]:"パズル","todofuken:onboarding:v1:seen":"1","pref-puzzle:settings:sound":"on",
      "pref-puzzle:atlas:v1":"{","pref-puzzle:landmarks:v1":'{"schemaVersion":2,"completed":["old-id"]}',
      "pref-puzzle:learning:v1":"{}","pref-puzzle:best:prefecture-region:unknown":'{"mode":"prefecture-region","regionId":"unknown","bestTimeSeconds":4,"bestMistakes":0,"achievedAt":"2026-01-01"}',
      "pref-puzzle:feature-map:v1":'{"schemaVersion":1,"solved":[]}'
    }))).toBe("none");
  });
  it("keeps valid older records and reports access errors",()=>{
    const r=fixture({"pref-puzzle:landmarks:v1":'{"schemaVersion":1,"completed":["old-id"]}'});
    expect(detectSavedLearning(r)).toBe("has");
    expect(detectSavedLearning({...r,getItem:()=>{throw Error("denied")}})).toBe("unavailable");
  });
});

describe("screen directions and settings",()=>{
  it.each([
    [0,-50,"北"], [52,-48,"北東"], [50,3,"東"], [49,50,"南東"],
    [2,50,"南"], [-50,48,"南西"], [-50,-1,"西"], [-50,-48,"北西"]
  ] as const)("rounds (%i,%i) to %s",(dx,dy,expected)=>{
    expect(directionToTarget(dx,dy)).toBe(expected);
  });
  it("reads both generations of start-screen values",()=>{
    for(const v of ["パズル","puzzle",null,"invalid"]) expect(parseStartOption(v)).toBe("puzzle");
    for(const v of ["もっと遊ぶ","home"]) expect(parseStartOption(v)).toBe("home");
  });
});
