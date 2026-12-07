import {journeyRecords,type JourneyKind,type JourneyRecord} from "../data/journeyCatalog";
import {prefectureById} from "../data/prefectures";
export type GalleryKind=JourneyKind|"all";
export type GalleryStatus="all"|"collected"|"missing";
export function normalizeSearch(value:string){
  return value.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/\s+/g,"");
}
export function filterJourneyGallery(query:string,kind:GalleryKind,region:string,status:GalleryStatus,solved:readonly string[]):JourneyRecord[]{
  const term=normalizeSearch(query);
  const collected=new Set(solved);
  return journeyRecords.filter(r=>{
    const p=prefectureById.get(r.prefectureId);
    if(kind!=="all"&&r.kind!==kind)return false;
    if(region!=="all"&&p?.regionId!==region)return false;
    if(status==="collected"&&!collected.has(r.id))return false;
    if(status==="missing"&&collected.has(r.id))return false;
    return !term||[r.name,r.reading,r.category,p?.name??"",p?.kana??""].some(x=>normalizeSearch(x).includes(term));
  });
}
