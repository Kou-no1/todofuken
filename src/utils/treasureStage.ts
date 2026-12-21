import { compass, type Direction } from "../data/mapSkills";
import { type IndustryId, lengths, route, station, stops, type Scale, type Stage } from "../data/treasureStages";

export const t1 = (dir:Direction) => `そこは ${dir}だよ`;
export const t2 = (dir:Direction) => `もう少し ${dir}！`;
export const meters = (scale:Scale, cm:number) => scale * cm / 100;

export function startStage(entry:number) {
  if(entry!==2 && entry!==3 && entry!==4) throw new RangeError("Expected map stage 2–4");
  const stage:Stage = entry;
  return {
    stage, step:0, position:station[stage], scale:25000 as Scale,
    compared:false, solved:[] as Scale[], distance:0, done:false,
    feedback:"", hint:"", attempt:0, tried:false, wrong:false
  };
}
type State = ReturnType<typeof startStage>;
export type Move = {stop:number} | {direction:Direction} | {scale:Scale} | {cm:typeof lengths[number]};

export function advance(s:State, move:Move):State {
  if(s.done) return s;
  const next = {...s,attempt:s.attempt+1,feedback:"",hint:""};
  if(s.stage===2 && "stop" in move){
    if(move.stop<s.step) return s;
    if(move.stop!==s.step) return {...next,wrong:true,feedback:"↻"};
    return {...next,step:s.step+1,position:stops[s.step],done:s.step+1===stops.length};
  }
  if(s.stage===3 && "direction" in move){
    const expected=route[s.step];
    if(move.direction!==expected)
      return {...next,wrong:true,feedback:t1(move.direction),hint:t2(expected)};
    const d=compass.find(v=>v.label===expected)!;
    return {...next,step:s.step+1,position:{x:s.position.x+d.dx,y:s.position.y+d.dy},done:s.step+1===route.length};
  }
  if(s.stage===4 && "scale" in move){
    if(move.scale===s.scale) return s;
    return {...next,scale:move.scale,position:station[4],distance:0,compared:true};
  }
  if(s.stage===4 && "cm" in move){
    const distance=meters(s.scale,move.cm);
    const right=distance===500;
    const solved=right && !s.solved.includes(s.scale)?[...s.solved,s.scale]:s.solved;
    return {...next,position:{x:move.cm,y:2},distance,solved,tried:true,wrong:s.wrong||!right,
      feedback:right?"✓ 500m":distance>500?"ちょっと 通りすぎた！":t2("東"),
      done:s.compared && solved.length===2};
  }
  return s;
}

export function industryMatch(land:boolean, work:boolean, area:IndustryId, selection:IndustryId){
  if(!land || !work) return "hidden";
  return area===selection ? "found" : "retry";
}
