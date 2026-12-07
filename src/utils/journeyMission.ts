import { prefectures, prefectureById } from "../data/prefectures";
import { journeyKinds, journeyRecords, journeyById, type JourneyKind } from "../data/journeyCatalog";
import { shuffleItems } from "./foodMission";

export type JourneyCourse=JourneyKind|"mixed";
export type JourneyQuestion={id:string;choiceIds:string[];answerIndex:number;prefectureId:string;kind:JourneyKind};
export function scopedJourney(course:JourneyCourse,region:string,solved:readonly string[],missingOnly:boolean) {
  const seen=new Set(solved);
  return journeyRecords.filter(r=>(course==="mixed"||r.kind===course)&&(region==="all"||prefectureById.get(r.prefectureId)?.regionId===region)&&(!missingOnly||!seen.has(r.id)));
}
export function createJourneyMission(course:JourneyCourse,region:string,solved:readonly string[],missingOnly:boolean,limit:number|undefined,rng=Math.random):JourneyQuestion[] {
  const targets=shuffleItems(scopedJourney(course,region,solved,missingOnly),rng);
  return (limit===undefined?targets:targets.slice(0,limit)).map(target=>{
    const targetRegion=prefectureById.get(target.prefectureId)?.regionId;
    const eligible=journeyRecords.filter(r=>r.kind===target.kind&&r.id!==target.id&&r.name!==target.name);
    const same=eligible.filter(r=>prefectureById.get(r.prefectureId)?.regionId===targetRegion);
    const others=eligible.filter(r=>!same.some(s=>s.id===r.id));
    const candidates=[...shuffleItems(same,rng),...shuffleItems(others,rng)];
    const selected=[target.id];
    const names=new Set([target.name]);
    for(const candidate of candidates){
      if(names.has(candidate.name))continue;
      names.add(candidate.name);selected.push(candidate.id);
      if(selected.length===3)break;
    }
    const choiceIds=shuffleItems(selected,rng);
    return {id:target.id,kind:target.kind,prefectureId:target.prefectureId,choiceIds,answerIndex:choiceIds.indexOf(target.id)};
  });
}
export function journeyCounts(solved:readonly string[]){
  const seen=new Set(solved.filter(id=>journeyById.has(id)));
  const byKind=Object.fromEntries(journeyKinds.map(k=>[k.id,journeyRecords.filter(r=>r.kind===k.id&&seen.has(r.id)).length])) as Record<JourneyKind,number>;
  const prefectureCounts=Object.fromEntries(prefectures.map(p=>[p.id,journeyKinds.filter(k=>seen.has(k.id+"-"+p.id)).length]));
  return {total:seen.size,byKind,prefectureCounts,complete:prefectures.filter(p=>prefectureCounts[p.id]===journeyKinds.length).length};
}
