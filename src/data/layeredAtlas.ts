import {prefectures,prefectureById} from "./prefectures";
import {regionalStudyById,AGRICULTURE_SOURCE} from "./regionalStudy";
import {productionById,INDUSTRY_SOURCE} from "./productionStudy";
import {mapFeatures,type MapFeatureKind} from "./landIndustryMap";
export type LayerMetric="agriculture"|"shipments"|"workers"|"sites";
export const layerMetrics=[
 {id:"agriculture",label:"農業産出額",year:AGRICULTURE_SOURCE.year,unit:"億円"},
 {id:"shipments",label:"製造品出荷額等",year:INDUSTRY_SOURCE.shipYear,unit:"億円"},
 {id:"workers",label:"製造業従業者数",year:INDUSTRY_SOURCE.countYear,unit:"人"},
 {id:"sites",label:"製造業事業所数",year:INDUSTRY_SOURCE.countYear,unit:"か所"}
] as const;
export const layerRows=prefectures.map(p=>{
 const a=regionalStudyById.get(p.id),b=productionById.get(p.id);
 return {id:p.id,agriculture:a?.total??null,shipments:b?.shipments??null,workers:b?.workers??null,sites:b?.sites??null};
});
export const layerById=new Map(layerRows.map(r=>[r.id,r]));
export function layerMax(metric:LayerMetric){return Math.max(0,...layerRows.map(r=>r[metric]??0));}
export function layerBand(value:number|null,max:number):number|null{
 if(value===null||!Number.isFinite(value)||value<0||!Number.isFinite(max)||max<=0)return null;
 return Math.min(4,Math.floor(value*5/max));
}
export function layerRanges(metric:LayerMetric){
 const max=layerMax(metric);
 return Array.from({length:5},(_,i)=>({low:Math.ceil(max*i/5),high:i===4?max:Math.ceil(max*(i+1)/5)-1}));
}
export function layerValue(metric:LayerMetric,id:string){
 const v=layerById.get(id)?.[metric];return v===undefined||v===null?"資料なし":v.toLocaleString("ja-JP")+" "+layerMetrics.find(m=>m.id===metric)!.unit;
}
export function scopedFeatures(region:string,kinds:readonly MapFeatureKind[]){
 return mapFeatures.filter(f=>kinds.includes(f.kind)&&(region==="all"||prefectureById.get(f.anchorPrefectureId)?.regionId===region));
}
export function compareLayer(metric:LayerMetric,a:string,b:string){
 const x=layerById.get(a)?.[metric],y=layerById.get(b)?.[metric];
 if(x==null||y==null)return null;
 return {left:x,right:y,delta:Math.abs(x-y),larger:x===y?null:x>y?a:b};
}
