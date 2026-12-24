import {describe,expect,it} from "vitest";
import {compass} from "../data/mapSkills";
import {industryMatch,advance,startStage,t1,t2} from "../utils/treasureStage";
import {stageRequest} from "../utils/startScreen";
import {layerScript,script} from "../data/treasureStages";

describe("B51",()=>{
  it("B02 matches prompts and limits the explanation",()=>{
    for(const {question,why,meaning,outside,badge,correct,choices} of [...Object.values(script),layerScript]){
      expect(why).toHaveLength(3);
      expect(choices[correct]).toBeTruthy();
      expect([...question+why.join("")+meaning+outside+badge].length).toBeLessThanOrEqual(250);
    }
  });
  it.each(compass)("B02 inserts the exact $label",({label})=>{
    expect(t1(label).match(/^そこは (北|北東|東|南東|南|南西|西|北西)だよ$/)?.[1]).toBe(label);
    expect(t2(label).match(/^もう少し (北|北東|東|南東|南|南西|西|北西)！$/)?.[1]).toBe(label);
  });
  it("B03/B04 preserves the route on retries and double taps",()=>{
    let s=startStage(2);
    for(const [stop,[x,y]] of [[1,4],[1,2],[3,2],[3,0]].entries()){
      for(const i of [-1,stop+1,99]) expect(advance(s,{stop:i}).position).toEqual(s.position);
      s=advance(s,{stop});
      expect(s.position).toMatchObject({x,y});
      expect(advance(s,{stop})).toBe(s);
    }
    expect(s.done).toBe(true);
  });
  it("B04 only advances east then northwest",()=>{
    let s=startStage(3);
    for(const direction of ["東","北西"] as const){
      for(const {label} of compass) if(label!==direction)
        expect(advance(s,{direction:label})).toMatchObject({feedback:t1(label),hint:t2(direction),position:s.position,step:s.step});
      s=advance(s,{direction});
      expect(s.position).toEqual(direction==="東"?{x:2,y:3}:{x:1,y:2});
    }
    expect(s.done).toBe(true);
  });
  it("B05 compares distinct scales, retaining the actual distance",()=>{
    let s=startStage(4);
    for(const scale of [25000,50000] as const){
      s=advance(s,{scale});
      expect(s.position).toEqual({x:0,y:2});
      expect(s.compared).toBe(scale===50000);
      for(const cm of [1,2,4] as const){
        const r=advance(s,{cm});
        expect(r.distance).toBe(cm*scale/100);
        expect(r.position).toEqual({x:cm,y:2});
        expect(r.solved.includes(scale)).toBe(r.distance===500);
      }
      s=advance(s,{cm:scale===25000?2:1});
      expect(advance(s,{cm:scale===25000?2:1}).solved).toEqual(s.solved);
    }
    expect(s.done).toBe(true);
  });
  it("B11 accepts one stage without manufacturing history",()=>{
    for(const n of [1,2,3,4,5])expect(stageRequest("?stage="+n)).toBe(n);
    for(const q of ["","0","6","1.5","02","2&stage=2"])expect(stageRequest("?stage="+q)).toBeNull();
    expect(()=>startStage(5)).toThrow(RangeError);
    expect(startStage(4)).toMatchObject({stage:4,done:false,solved:[],step:0,compared:false});
  });
});

it("B06 requires both layers and the right product",()=>{
  for(const [land,work] of [[false,false],[true,false],[false,true]]){
    expect(industryMatch(land,work,"hokkaido","hokkaido")).toBe("hidden");
  }
  expect(industryMatch(true,true,"gunma","hokkaido")).toBe("retry");
  expect(industryMatch(true,true,"gunma","gunma")).toBe("found");
  expect(layerScript.choices[layerScript.correct]).toBe("大きな川と広い平野");
});
