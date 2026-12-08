import {prefectures,prefectureById} from "./prefectures";
import {journeyRecords} from "./journeyCatalog";
import {regionalStudy,formatAgriculture,AGRICULTURE_SOURCE} from "./regionalStudy";
import {atlasTopics} from "./atlasTopics";

export const geoCategories=[
 {id:"shape",label:"都道府県の形",reading:"とどうふけんのかたち"},
 {id:"capital",label:"県庁所在地",reading:"けんちょうしょざいち"},
 {id:"agriculture",label:"農業",reading:"のうぎょう"},
 {id:"food",label:"郷土食",reading:"きょうどしょく"},
 {id:"craft",label:"伝統工芸",reading:"でんとうこうげい"},
 {id:"place",label:"名所・文化",reading:"めいしょ・ぶんか"},
 {id:"theme",label:"地形・産業",reading:"ちけい・さんぎょう"}
] as const;
export type GeoCategory=typeof geoCategories[number]["id"];
export type GeoOption={text:string;reading?:string};
export type GeoQuestion={
 id:string;category:GeoCategory;prefectureIds:readonly string[];prompt:string;reading?:string;
 answer:GeoOption;distractors:readonly GeoOption[];explanation:string;shapeId?:string;source?:string;
};
const names=(p:typeof prefectures[number]):GeoOption=>({text:p.name,reading:p.kana});
const capitals=(p:typeof prefectures[number]):GeoOption=>({text:p.capital,reading:p.capitalKana});
function distinct(options:readonly GeoOption[],answer:string){
 const seen=new Set([answer]);
 return options.filter(o=>{if(seen.has(o.text))return false;seen.add(o.text);return true;});
}
function nearbyPrefectures(id:string){
 const p=prefectureById.get(id)!;
 return [...prefectures.filter(q=>q.id!==id&&q.regionId===p.regionId),...prefectures.filter(q=>q.regionId!==p.regionId)];
}
const baseQuestions:GeoQuestion[]=prefectures.flatMap(p=>{
 const near=nearbyPrefectures(p.id);
 const note=p.id==="tokyo"?" 東京都は都庁のある新宿区を答えとします。":"";
 return [
  {id:"shape-"+p.id,category:"shape",prefectureIds:[p.id],prompt:"この形の都道府県はどこ？",shapeId:p.id,answer:names(p),distractors:distinct(near.map(names),p.name).slice(0,6),explanation:p.name+"（"+p.kana+"）です。県庁所在地は"+p.capital+"。"},
  {id:"capital-name-"+p.id,category:"capital",prefectureIds:[p.id],prompt:p.name+"の県庁所在地は？",reading:p.kana,answer:capitals(p),distractors:distinct(near.map(capitals),p.capital).slice(0,6),explanation:p.name+"の県庁所在地は"+p.capital+"（"+p.capitalKana+"）です。"+note},
  {id:"capital-pref-"+p.id,category:"capital",prefectureIds:[p.id],prompt:p.capital+"はどの都道府県の県庁所在地？",reading:p.capitalKana,answer:names(p),distractors:distinct(near.map(names),p.name).slice(0,6),explanation:p.capital+"は"+p.name+"の県庁所在地です。"+note}
 ] satisfies GeoQuestion[];
});
const cultureQuestions:GeoQuestion[]=journeyRecords.map(r=>{
 const p=prefectureById.get(r.prefectureId)!;
 const labels={food:"郷土食",craft:"伝統的工芸品",place:"名所・文化"};
 const options=journeyRecords.filter(other=>other.kind===r.kind&&other.id!==r.id);
 const ordered=[...options.filter(o=>prefectureById.get(o.prefectureId)?.regionId===p.regionId),...options.filter(o=>prefectureById.get(o.prefectureId)?.regionId!==p.regionId)];
 return {id:"culture-"+r.id,category:r.kind,prefectureIds:[p.id],prompt:p.name+"について、この図鑑で紹介している"+labels[r.kind]+"は？",reading:p.kana,
 answer:{text:r.name,reading:r.reading},distractors:distinct(ordered.map(o=>({text:o.name,reading:o.reading})),r.name).slice(0,6),
 explanation:p.name+"の例は「"+r.name+"」。"+r.summary+" 他地域にも同じ題材がある場合があります。",source:r.sourceTitle};
});
const agriQuestions:GeoQuestion[]=regionalStudy.filter(r=>r.sectors[0].amount>r.sectors[1].amount).map(r=>{
 const p=prefectureById.get(r.id)!;
 return {id:"agriculture-"+r.id,category:"agriculture",prefectureIds:[r.id],prompt:p.name+"で、2024年の農業産出額が最も大きい部門は？",reading:p.kana,
 answer:{text:r.sectors[0].label},distractors:r.sectors.slice(1).map(s=>({text:s.label})),explanation:"2024年の"+p.name+"の農業産出額は"+formatAgriculture(r.total)+"。最大の部門は"+r.sectors[0].label+"（"+formatAgriculture(r.sectors[0].amount)+"）です。生産量や利益とは異なります。",source:AGRICULTURE_SOURCE.title};
});
const themeQuestions:GeoQuestion[]=atlasTopics.map(t=>({id:"theme-"+t.id,category:"theme",prefectureIds:t.prefectureIds,prompt:t.question,answer:{text:t.choices[t.answerIndex]},distractors:t.choices.filter((_,i)=>i!==t.answerIndex).map(text=>({text})),explanation:t.summary,source:t.source.title}));
export const geographyQuestions:readonly GeoQuestion[]=[...baseQuestions,...agriQuestions,...cultureQuestions,...themeQuestions];
export const geographyQuestionById=new Map(geographyQuestions.map(q=>[q.id,q]));
