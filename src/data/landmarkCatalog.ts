import raw from "./landmarkEntries.json";
import {placeRecords,type JourneyRecord} from "./journeyCatalog";
import {prefectures,prefectureById} from "./prefectures";
export type LandmarkRecord=JourneyRecord & {area?:string;observe?:string};
export const extraLandmarks=raw as LandmarkRecord[];
// Prefecture order groups its original stamp record and two extension records together.
export const landmarkRecords:readonly LandmarkRecord[]=prefectures.flatMap(p=>[...placeRecords.filter(r=>r.prefectureId===p.id),...extraLandmarks.filter(r=>r.prefectureId===p.id)]);
export const landmarkById=new Map(landmarkRecords.map(r=>[r.id,r]));
export function landmarksForPrefecture(id:string){return landmarkRecords.filter(r=>r.prefectureId===id);}
export type LandmarkFilter={region:string;prefectureId:string;category:string;query:string};
const normalize=(v:string)=>v.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/\s+/g,"");
export function filterLandmarks(f:LandmarkFilter){
 const term=normalize(f.query);
 return landmarkRecords.filter(r=>{const p=prefectureById.get(r.prefectureId);return (f.region==="all"||p?.regionId===f.region)&&(f.prefectureId==="all"||r.prefectureId===f.prefectureId)&&(f.category==="all"||r.category===f.category)&&(!term||[r.name,r.reading,r.category,r.area??"",p?.name??"",p?.kana??""].some(s=>normalize(s).includes(term)));});
}
