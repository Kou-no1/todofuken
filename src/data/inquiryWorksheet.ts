import {prefectureById} from "./prefectures";
import {regionById} from "./regions";
import {layerMetrics,layerById,compareLayer,layerMax,layerBand,type LayerMetric} from "./layeredAtlas";
import {mapFeatures,mapFeatureKinds,type MapFeatureKind} from "./landIndustryMap";
import {AGRICULTURE_SOURCE} from "./regionalStudy";
import {INDUSTRY_SOURCE} from "./productionStudy";

export type InquiryWorksheetInput={metric:LayerMetric;left:string;right:string;kinds:readonly MapFeatureKind[]};
export function makeInquiryWorksheet(input:InquiryWorksheetInput){
 const metric=layerMetrics.find(m=>m.id===input.metric);
 const a=prefectureById.get(input.left),b=prefectureById.get(input.right);
 if(!metric||!a||!b||a.id===b.id)return null;
 const comparison=compareLayer(metric.id,a.id,b.id);
 if(!comparison)return null;
 const max=layerMax(metric.id);
 const selectedKinds=mapFeatureKinds.filter(k=>input.kinds.includes(k.id));
 const rows=[{letter:"A" as const,prefecture:a,value:comparison.left},{letter:"B" as const,prefecture:b,value:comparison.right}].map(r=>{
  const region=regionById.get(r.prefecture.regionId);
  const examples=mapFeatures.filter(f=>f.anchorPrefectureId===r.prefecture.id&&selectedKinds.some(k=>k.id===f.kind)).slice(0,2);
  return {...r,regionName:region?.name??"地方区分なし",bounds:region?.bbox??r.prefecture.bbox,examples,band:layerBand(layerById.get(r.prefecture.id)?.[metric.id]??null,max)};
 });
 const source=metric.id==="agriculture"?AGRICULTURE_SOURCE:INDUSTRY_SOURCE;
 const larger=comparison.larger?prefectureById.get(comparison.larger)?.name:null;
 return {metric,rows,comparison,source,selectedKinds,max,barMax:Math.max(1,comparison.left,comparison.right),larger:larger??null,
  comparisonAnswer:larger?larger+"の方が "+comparison.delta.toLocaleString("ja-JP")+" "+metric.unit+" 大きい。":"2県の値は同じ（差は0 "+metric.unit+"）。"};
}
export type InquiryWorksheet=NonNullable<ReturnType<typeof makeInquiryWorksheet>>;
