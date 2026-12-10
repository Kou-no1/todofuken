import {regionalFoodForPrefecture,type RegionalFoodKind} from "../../data/regionalFoodCatalog";
import {JourneyArt} from "./JourneyArt";
export function RegionalFoodDetails({prefectureId,kind}:{prefectureId:string;kind:RegionalFoodKind}){
 const items=regionalFoodForPrefecture(prefectureId,kind).filter(r=>r.extra);
 if(!items.length)return null;
 return <div className="regional-food-extra" aria-label={kind==="food"?"追加の郷土料理":"追加の特産品"}>{items.map(r=><article key={r.id} data-regional-food-id={r.id} className="regional-food-entry">
  <span className="atlas-kicker">{r.category}・{r.area}</span><h5><ruby>{r.name}<rt>{r.reading}</rt></ruby></h5><JourneyArt id={r.id}/>
  <p>{r.summary}</p><p className="regional-food-observe"><strong>考えてみよう</strong>　{r.observe}</p>
  <p className="atlas-caption">資料：{r.sourceTitle}（{r.checkedAt}確認）</p>
 </article>)}</div>;
}
