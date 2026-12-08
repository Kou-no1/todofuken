import {prefectures,prefectureById} from "./prefectures";
import {journeyRecords} from "./journeyCatalog";
import {extraLandmarks} from "./landmarkCatalog";
import {extraRegionalFoods,regionalFoodRecords} from "./regionalFoodCatalog";
import {regionalStudy,formatAgriculture,AGRICULTURE_SOURCE} from "./regionalStudy";
import {atlasTopics} from "./atlasTopics";
import {mapFeatures,mapFeatureKinds,mapFeatureSource,featureDistractors} from "./landIndustryMap";
import {productionStudy,industryExamples,specialtySource,INDUSTRY_SOURCE,formatIndustry} from "./productionStudy";

export const geoCategories=[
 {id:"shape",label:"都道府県の形",reading:"とどうふけんのかたち"},
 {id:"capital",label:"県庁所在地",reading:"けんちょうしょざいち"},
 {id:"agriculture",label:"農業",reading:"のうぎょう"},
 {id:"food",label:"郷土食",reading:"きょうどしょく"},
 {id:"craft",label:"伝統工芸",reading:"でんとうこうげい"},
 {id:"place",label:"名所・文化",reading:"めいしょ・ぶんか"},
 {id:"theme",label:"地形・産業",reading:"ちけい・さんぎょう"},
 {id:"specialty",label:"特産品",reading:"とくさんひん"},
 {id:"industry",label:"工業",reading:"こうぎょう"}
] as const;
export type GeoCategory=typeof geoCategories[number]["id"];
export type GeoOption={text:string;reading?:string};
export type GeoQuestion={
 id:string;category:GeoCategory;prefectureIds:readonly string[];prompt:string;reading?:string;
 answer:GeoOption;distractors:readonly GeoOption[];explanation:string;shapeId?:string;mapFeatureId?:string;source?:string;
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
const specialtyQuestions:GeoQuestion[]=productionStudy.map(r=>{
 const p=prefectureById.get(r.id)!;
 const options=productionStudy.filter(o=>o.id!==r.id&&o.name!==r.name);
 const same=options.filter(o=>prefectureById.get(o.id)?.regionId===p.regionId);
 const ordered=[...same,...options.filter(o=>!same.includes(o))];
 return {id:"specialty-"+r.id,category:"specialty",prefectureIds:[r.id],prompt:p.name+"の産品として、この図鑑で紹介しているものは？",reading:p.kana,answer:{text:r.name,reading:r.reading},distractors:distinct(ordered.map(o=>({text:o.name,reading:o.reading})),r.name).slice(0,6),explanation:r.name+"は"+p.name+"の産品の例です。"+(r.gi?"GI登録番号は第"+r.gi+"号。":"県の産品紹介を参照。")+"生産量の順位や唯一の特産品という意味ではありません。",source:specialtySource(r.id).title};
});
const industrialProducts:Record<string,GeoOption>={
 gunma:{text:"自動車・部品",reading:"じどうしゃ・ぶひん"},aichi:{text:"自動車・部品",reading:"じどうしゃ・ぶひん"},hiroshima:{text:"自動車・部品",reading:"じどうしゃ・ぶひん"},
 fukui:{text:"眼鏡枠",reading:"めがねわく"},shizuoka:{text:"楽器",reading:"がっき"},ehime:{text:"タオル",reading:"たおる"}
};
const industryProductQuestions:GeoQuestion[]=industryExamples.map(r=>{
 const p=prefectureById.get(r.id)!;
 const answer=industrialProducts[r.id];
 return {id:"industry-product-"+r.id,category:"industry",prefectureIds:[r.id],prompt:p.name+"の"+r.area+"について、この図鑑で紹介している工業製品は？",answer,distractors:distinct(Object.values(industrialProducts),answer.text),explanation:r.summary,source:r.title};
});
// Read a displayed set of actual statistics rather than memorizing exact monetary values.
const industryTriplets=new Set<string>();
const industryDataQuestions:GeoQuestion[]=productionStudy.map(r=>{
 const others=productionStudy.filter(o=>o.id!==r.id&&prefectureById.get(o.id)?.regionId===prefectureById.get(r.id)?.regionId&&o.shipments!==r.shipments);
 const groups=others.flatMap((a,i)=>others.slice(i+1).map(b=>[r,a,b].sort((x,y)=>prefectures.findIndex(p=>p.id===x.id)-prefectures.findIndex(p=>p.id===y.id))));
 const key=(group:typeof groups[number])=>group.map(o=>o.id).join("/");
 const group=groups.find(g=>!industryTriplets.has(key(g))&&new Set(g.map(o=>o.shipments)).size===3);
 if(!group)throw Error("No distinct industrial comparison for "+r.id);
 industryTriplets.add(key(group));
 const highest=[...group].sort((a,b)=>b.shipments-a.shipments)[0];
 const prompt="2023年の製造品出荷額等を比べよう。"+group.map(o=>prefectureById.get(o.id)!.name+"："+formatIndustry(o.shipments,"shipments")).join("、")+"。この3県で最も大きいのは？";
 return {id:"industry-data-"+r.id,category:"industry",prefectureIds:group.map(o=>o.id),prompt,answer:names(prefectureById.get(highest.id)!),distractors:group.filter(o=>o.id!==highest.id).map(o=>names(prefectureById.get(o.id)!)),explanation:"この3県の中では"+prefectureById.get(highest.id)!.name+"が"+formatIndustry(highest.shipments,"shipments")+"で最大です。製造品出荷額等は利益ではありません。",source:INDUSTRY_SOURCE.title};
});
const featureQuestions:GeoQuestion[]=mapFeatures.map(r=>({
 id:"map-feature-"+r.id,category:"theme",prefectureIds:[r.anchorPrefectureId],
 prompt:"地図の印が示す"+mapFeatureKinds.find(k=>k.id===r.kind)!.label+"の名前は？",mapFeatureId:r.id,
 answer:{text:r.name,reading:r.reading},distractors:featureDistractors(r).map(o=>({text:o.name,reading:o.reading})),
 explanation:r.name+"。"+r.location+"を示しています。"+r.summary+" 印は題材の正確な範囲ではありません。",source:mapFeatureSource(r).title
}));
const landmarkQuestions:GeoQuestion[]=extraLandmarks.map(r=>{
 const p=prefectureById.get(r.prefectureId)!;
 return {id:"geo-"+r.id,category:"place",prefectureIds:[r.prefectureId],prompt:r.id==="landmark-tokushima-naruto"?"鳴門の渦潮を観察できる鳴門市がある都道府県は？":r.name+"がある都道府県は？",reading:r.reading,answer:names(p),distractors:distinct(nearbyPrefectures(r.prefectureId).map(names),p.name).slice(0,6),explanation:p.name+"・"+r.area+"。"+r.summary+" "+r.observe,source:r.sourceTitle};
});
const regionalFoodQuestions:GeoQuestion[]=extraRegionalFoods.map(r=>{
 const p=prefectureById.get(r.prefectureId)!;
 // Use a description clue rather than implying a food or crop exists in only one prefecture.
 const pool=regionalFoodRecords.filter(o=>o.kind===r.kind&&o.id!==r.id&&o.prefectureId!==r.prefectureId);
 const ordered=[...pool.filter(o=>prefectureById.get(o.prefectureId)?.regionId===p.regionId),...pool.filter(o=>prefectureById.get(o.prefectureId)?.regionId!==p.regionId)];
 return {id:"geo-"+r.id,category:r.kind,prefectureIds:[p.id],prompt:p.name+"の題材として、次の説明に合うものは？ "+r.clue,answer:{text:r.name,reading:r.reading},distractors:distinct(ordered.map(o=>({text:o.name,reading:o.reading})),r.name).slice(0,6),explanation:r.summary+" "+r.observe+" 他地域にも同じ作物・料理がある場合があります。",source:r.sourceTitle};
});
export const geographyQuestions:readonly GeoQuestion[]=[...baseQuestions,...agriQuestions,...cultureQuestions,...themeQuestions,...specialtyQuestions,...industryProductQuestions,...industryDataQuestions,...featureQuestions,...landmarkQuestions,...regionalFoodQuestions];
export const geographyQuestionById=new Map(geographyQuestions.map(q=>[q.id,q]));
