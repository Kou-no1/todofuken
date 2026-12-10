import {prefectureById} from "./prefectures";
import {regionById} from "./regions";
import {landmarksForPrefecture} from "./landmarkCatalog";
import {regionalFoodForPrefecture} from "./regionalFoodCatalog";
import {journeyRecord} from "./journeyCatalog";
import {mediaFor} from "./journeyMedia";
import {prefecturePreview} from "./prefecturePreview";
import visualPlan from "./atlasVisualPlan.json";

export type WorksheetTopic={id:string;name:string;reading:string;summary:string;sourceTitle:string;sourceUrl:string;checkedAt:string};
export type WorksheetPicture={id:string;name:string;status:"candidate"|"approved"};
export function prefectureWorksheet(id:string){
 const prefecture=prefectureById.get(id);
 if(!prefecture)return undefined;
 const region=regionById.get(prefecture.regionId);
 if(!region)return undefined;
 const craft=journeyRecord("craft",id);
 const groups:{label:string;items:WorksheetTopic[]}[]=[
  {label:"名所・文化",items:landmarksForPrefecture(id)},
  {label:"特産品",items:regionalFoodForPrefecture(id,"specialty")},
  {label:"郷土料理",items:regionalFoodForPrefecture(id,"food")},
  {label:"伝統工芸",items:craft?[craft]:[]}
 ];
 const preview=prefecturePreview(id);
 const pictures:WorksheetPicture[]=preview?[{id:preview.id,name:preview.name,status:preview.status}]:[];
 for(const topic of groups.flatMap(g=>g.items)){
  const media=mediaFor(topic.id);
  if(topic.id!=="place-hiroshima"&&media?.status==="approved"&&!pictures.some(p=>p.id===topic.id)){
   pictures.push({id:topic.id,name:topic.name,status:media.status});
   if(pictures.length>=2)break;
  }
 }
 const capitalArt=mediaFor("capital-"+id);
 const capitalPicture=capitalArt?{id:capitalArt.id,name:visualPlan.find(p=>p.id===capitalArt.id)?.subject??prefecture.capital,status:capitalArt.status}:undefined;
 return {prefecture,region,groups,pictures,capitalPicture};
}
