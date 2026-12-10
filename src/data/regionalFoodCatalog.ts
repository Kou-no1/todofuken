import raw from "./regionalFoodEntries.json";
import {prefectures,prefectureById} from "./prefectures";
import {foodRecords} from "./journeyCatalog";
import {productionStudy,specialtySource} from "./productionStudy";
export type RegionalFoodKind="specialty"|"food";
export type RegionalFoodRecord={id:string;kind:RegionalFoodKind;prefectureId:string;name:string;reading:string;category:string;area?:string;summary:string;observe?:string;clue?:string;gi:number;sourceTitle:string;sourceUrl:string;checkedAt:string;extra:boolean};
export const extraRegionalFoods=raw as RegionalFoodRecord[];
const baseSpecialties:RegionalFoodRecord[]=productionStudy.map(r=>{const s=specialtySource(r.id);return {id:"specialty-"+r.id,kind:"specialty",prefectureId:r.id,name:r.name,reading:r.reading,category:r.kind,summary:"地域の産品の例。つくられる場所や、加工・出荷の工夫を調べよう。",gi:r.gi,sourceTitle:s.title,sourceUrl:s.url,checkedAt:"2026-12-08",extra:false};});
const baseFoods:RegionalFoodRecord[]=foodRecords.map(r=>({id:r.id,kind:"food",prefectureId:r.prefectureId,name:r.name,reading:r.reading,category:"郷土料理",summary:r.summary,gi:0,sourceTitle:r.sourceTitle,sourceUrl:r.sourceUrl,checkedAt:r.checkedAt,extra:false}));
const base=[...baseSpecialties,...baseFoods];
export const regionalFoodRecords:readonly RegionalFoodRecord[]=prefectures.flatMap(p=>[...base.filter(r=>r.prefectureId===p.id),...extraRegionalFoods.filter(r=>r.prefectureId===p.id)]);
export const regionalFoodById=new Map(regionalFoodRecords.map(r=>[r.id,r]));
export const regionalFoodForPrefecture=(id:string,kind:RegionalFoodKind)=>regionalFoodRecords.filter(r=>r.prefectureId===id&&r.kind===kind);
export type RegionalFoodFilter={kind:RegionalFoodKind;region:string;prefectureId:string;category:string;query:string;onlyGi:boolean};
const normalize=(v:string)=>v.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/\s+/g,"");
export function filterRegionalFood(f:RegionalFoodFilter){
 const term=normalize(f.query);
 return regionalFoodRecords.filter(r=>{const p=prefectureById.get(r.prefectureId)!;return r.kind===f.kind&&(f.region==="all"||p.regionId===f.region)&&(f.prefectureId==="all"||r.prefectureId===f.prefectureId)&&(f.category==="すべて"||r.category===f.category)&&(!f.onlyGi||r.gi>0)&&(!term||[r.name,r.reading,r.category,r.area??"",p.name,p.kana].some(s=>normalize(s).includes(term)));});
}
