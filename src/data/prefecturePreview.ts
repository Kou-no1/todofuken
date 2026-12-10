import {mediaFor} from "./journeyMedia";
import {landmarksForPrefecture} from "./landmarkCatalog";
import {regionalFoodForPrefecture} from "./regionalFoodCatalog";
import {journeyRecord} from "./journeyCatalog";
import {prefectureById} from "./prefectures";
import visualPlan from "./atlasVisualPlan.json";
export type PrefecturePreview={id:string;name:string;dedicated:boolean;status:"approved"|"candidate"};
/** Preview only: no cross-prefecture substitute; no reuse counted as completed artwork. */
export function prefecturePreview(id:string):PrefecturePreview|undefined{
 if(!prefectureById.has(id))return undefined;
 const dedicated=mediaFor("prefecture-"+id);
 if(dedicated)return {id:dedicated.id,name:visualPlan.find(p=>p.id===dedicated.id)?.subject??prefectureById.get(id)!.name,dedicated:true,status:dedicated.status};
 const records=[...landmarksForPrefecture(id),...regionalFoodForPrefecture(id,"specialty"),...regionalFoodForPrefecture(id,"food"),journeyRecord("craft",id)].filter(r=>r!==undefined);
 for(const r of records){if(r&&r.id!=="place-hiroshima"&&mediaFor(r.id)?.status==="approved")return {id:r.id,name:r.name,dedicated:false,status:"approved"};}
 return undefined;
}
