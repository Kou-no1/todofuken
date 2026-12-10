import raw from "./journeyMedia.json";
import visualPlan from "./atlasVisualPlan.json";
const visualIds=new Set(visualPlan.map(r=>r.id));
import { journeyById } from "./journeyCatalog";
import { productionById } from "./productionStudy";
import { landmarkById } from "./landmarkCatalog";
import { regionalFoodById } from "./regionalFoodCatalog";
export type JourneyImageVariant = {path:string;width:number;height:number;bytes:number;sha256:string};
export type JourneyMedia = {
  id:string; status:"approved"|"candidate"; origin:"generated"; generatedAt:string; checkedAt:string; sourceUrl:string;
  alt:string; description?:string; sourceTitle?:string; approvalScope?:string; reviewNote:string; rightsNote:string; originalWidth:number; originalHeight:number; originalSha256:string;
  thumb:JourneyImageVariant; detail:JourneyImageVariant;
};
export function isKnownMediaId(id:string){return visualIds.has(id)||journeyById.has(id)||landmarkById.has(id)||regionalFoodById.has(id)||(id.startsWith("specialty-")&&productionById.has(id.slice("specialty-".length)));}
export function validateJourneyMedia(items:readonly JourneyMedia[],requireApproved=false):string[]{
  const errors:string[]=[];const seen=new Set<string>();
  const date=/^\d{4}-\d{2}-\d{2}$/;
  const hash=/^[0-9a-f]{64}$/;
  for(const m of items){
    if(!isKnownMediaId(m.id)||seen.has(m.id)||m.id==="place-hiroshima")errors.push(m.id+": invalid/duplicate id");
    seen.add(m.id);
    if((requireApproved?m.status!=="approved":!["approved","candidate"].includes(m.status))||m.origin!=="generated"||!m.reviewNote.trim()||!m.rightsNote.trim()||!m.alt.trim()||!m.sourceUrl.startsWith("https://"))errors.push(m.id+": approval metadata");
    if(!date.test(m.generatedAt)||!date.test(m.checkedAt)||!hash.test(m.originalSha256)||!Number.isInteger(m.originalWidth)||!Number.isInteger(m.originalHeight)||m.originalWidth<=0||m.originalHeight<=0)errors.push(m.id+": original metadata");
    for(const [kind,v] of [["thumb",m.thumb],["detail",m.detail]] as const){
      if(!v.path.startsWith("atlas-art/"+m.id+"-"+kind+"-")||!/^atlas-art\/[a-z0-9-]+-[0-9a-f]{12}\.webp$/.test(v.path)||!hash.test(v.sha256)||!v.path.endsWith(v.sha256.slice(0,12)+".webp")||!Number.isInteger(v.width)||!Number.isInteger(v.height)||!Number.isInteger(v.bytes)||v.width<1||v.height<1||v.width>m.originalWidth||v.height>m.originalHeight||v.bytes<1||v.bytes>450000)errors.push(m.id+": invalid "+kind);
    }
  }
  return errors;
}
export const journeyMedia = raw as JourneyMedia[];
export const journeyMediaById = new Map(journeyMedia.map(m=>[m.id,m]));
export function mediaFor(id:string){return journeyMediaById.get(id);}
export function mediaUrl(path:string){return import.meta.env.BASE_URL+path;}
