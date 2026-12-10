import {useState} from "react";
import {prefectures,prefectureById,JAPAN_BBOX} from "../../data/prefectures";
import {regions} from "../../data/regions";
import {productionStudy,productionById,industryExamples,industryExampleById,industryRanking,industryRank,industryBand,industryMetrics,formatIndustry,specialtySource,GI_SOURCE,INDUSTRY_SOURCE,type IndustryMetric} from "../../data/productionStudy";
import {regionalFoodRecords,regionalFoodForPrefecture,filterRegionalFood,extraRegionalFoods,type RegionalFoodKind} from "../../data/regionalFoodCatalog";
import {RegionalFoodDetails} from "./RegionalFoodDetails";
import {JourneyArt} from "./JourneyArt";
import {mediaFor,journeyMediaById} from "../../data/journeyMedia";
import "../../styles/production-study.css";
function Reading({text,reading}:{text:string;reading:string}){return <ruby>{text}<rt>{reading}</rt></ruby>;}
function ProductionSource({id}:{id:string}){const s=specialtySource(id);const r=productionById.get(id)!;return <p className="atlas-caption">{r.gi? "GI登録番号 第"+r.gi+"号・": "地域の産品例・"}資料：{s.title}</p>;}
export function PrefectureProduction({id,onOpen}:{id:string;onOpen?:()=>void}){
 const r=productionById.get(id);const example=industryExampleById.get(id);if(!r)return null;
 return <section className="regional-feature production-pref-card">
   <p className="atlas-kicker">05 / PRODUCTS & INDUSTRY</p><h4>特産品（{regionalFoodForPrefecture(id,"specialty").length}件）・工業</h4>
   <p className="regional-food-title"><Reading text={r.name} reading={r.reading}/></p><span className="regional-category">{r.kind}</span>
   <JourneyArt id={"specialty-"+id}/>
   {mediaFor("specialty-"+id)?.description&&<p>{mediaFor("specialty-"+id)?.description}</p>}
   <ProductionSource id={id}/>
   <RegionalFoodDetails prefectureId={id} kind="specialty"/>
   <p>製造品出荷額等（2023年）：<strong>{formatIndustry(r.shipments,"shipments")}</strong></p>
   {example&&<div className="production-local-example"><strong>{example.name}</strong><JourneyArt id={"industry-product-"+example.id}/><p>{example.summary}</p></div>}
   {onOpen&&<button type="button" onClick={onOpen}>産業・特産品をしらべる →</button>}
 </section>;
}
const kinds=["すべて","野菜","果実","豆・穀物","畜産","水産","茶","加工食品","その他"];
export function ProductionStudy({initialId,onExplore,initialTab="specialty",initialPrefectureId}:{initialId?:string;onExplore:(id:string)=>void;initialTab?:"specialty"|"industry"|"food";initialPrefectureId?:string}){
 const [tab,setTab]=useState<"specialty"|"industry"|"food">(initialTab);
 const [region,setRegion]=useState(initialPrefectureId?prefectureById.get(initialPrefectureId)?.regionId??"all":"all");
 const [prefectureId,setPrefectureId]=useState(initialPrefectureId??"all");
 const [illustratedOnly,setIllustratedOnly]=useState(false);
 const [query,setQuery]=useState("");
 const [kind,setKind]=useState("すべて");
 const [metric,setMetric]=useState<IndustryMetric>("shipments");
 const [selected,setSelected]=useState(initialId??"gunma");
 const [compare,setCompare]=useState(initialId==="aichi"?"gunma":"aichi");
 const [slot,setSlot]=useState<"a"|"b">("a");
 const [onlyGi,setOnlyGi]=useState(false);
 const foodKind:RegionalFoodKind=tab==="food"?"food":"specialty";
 const catalog=regionalFoodRecords.filter(r=>r.kind===foodKind);
 const allFiltered=filterRegionalFood({kind:foodKind,region,prefectureId,query,category:tab==="food"?"すべて":kind,onlyGi:tab==="specialty"&&onlyGi});
 const filtered=illustratedOnly?allFiltered.filter(r=>journeyMediaById.has(r.id)):allFiltered;
 const changeTab=(next:"specialty"|"industry"|"food")=>{setTab(next);setQuery("");setKind("すべて");setOnlyGi(false);setIllustratedOnly(false);};
 const changeRegion=(r:string)=>{setRegion(r);setPrefectureId("all");};
 const sorted=industryRanking(metric,region);
 const m=industryMetrics.find(x=>x.id===metric)!;
 const left=productionById.get(selected)!;
 const right=productionById.get(compare)!;
 const max=Math.max(left[metric],right[metric]);
 const nationwideMax=industryRanking(metric)[0][metric];
 const bands=["#edf4f7","#c6e1e8","#8abdcf","#437f9c","#184d70"];
 const pick=(id:string)=>{if(slot==="a"&&id!==compare)setSelected(id);if(slot==="b"&&id!==selected)setCompare(id);};
 return <section className="atlas-panel production-study" aria-label="産業・特産品">
  <div className="production-hero"><p className="atlas-kicker">JAPAN PRODUCTS & INDUSTRY</p><h2>日本の産業・特産品・郷土料理</h2><p>地域でつくるもの、食べるもの、工業の規模を調べよう。全47都道府県を収録。</p></div>
  <div className="production-tabs"><button type="button" aria-pressed={tab==="specialty"} onClick={()=>changeTab("specialty")}><strong>特産品ずかん</strong><small>{regionalFoodRecords.filter(r=>r.kind==="specialty").length}題材</small></button><button type="button" aria-pressed={tab==="industry"} onClick={()=>changeTab("industry")}><strong>工業の地図と比較</strong><small>3指標・47県・製品6例</small></button><button type="button" aria-pressed={tab==="food"} onClick={()=>changeTab("food")}><strong>郷土料理ずかん</strong><small>{regionalFoodRecords.filter(r=>r.kind==="food").length}題材</small></button></div>
  <div className="atlas-options production-regions" aria-label="地方"><button type="button" aria-pressed={region==="all"} onClick={()=>changeRegion("all")}>全国</button>{regions.map(r=><button key={r.id} type="button" aria-pressed={region===r.id} onClick={()=>changeRegion(r.id)}>{r.name}</button>)}</div>
  {tab!=="industry"?<>
   {region!=="all"&&<div className="atlas-options production-pref-filter" aria-label="都道府県で絞る"><button type="button" aria-pressed={prefectureId==="all"} onClick={()=>setPrefectureId("all")}>地方の全県</button>{prefectures.filter(p=>p.regionId===region).map(p=><button key={p.id} type="button" aria-pressed={prefectureId===p.id} onClick={()=>setPrefectureId(p.id)}>{p.name}</button>)}</div>}
   <div className="gallery-query"><label htmlFor={tab==="food"?"local-food-search":"specialty-search"}>県名・題材名・よみで探す</label><div><input id={tab==="food"?"local-food-search":"specialty-search"} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={tab==="food"?"例：やきまんじゅう、ぐんま":"例：ふかや、ぐんま"}/><button type="button" onClick={()=>setQuery("")}>消す</button></div></div>
   {tab==="specialty"&&<><div className="atlas-options" aria-label="産品の種類">{kinds.map(k=><button key={k} type="button" aria-pressed={kind===k} onClick={()=>setKind(k)}>{k}</button>)}</div><label className="production-gi-filter"><input type="checkbox" checked={onlyGi} onChange={e=>setOnlyGi(e.target.checked)}/>GI登録産品だけ</label></>}
   <div className="regional-food-results"><p className="production-result-count" role="status">{filtered.length} 件の{tab==="food"?"郷土料理":"産品"}</p><button type="button" className="regional-food-illustrated" aria-pressed={illustratedOnly} onClick={()=>setIllustratedOnly(v=>!v)}>{illustratedOnly?"✓ イラストありだけ":"イラストありだけ見る"}</button></div>
   <p className="atlas-caption">イラスト掲載 {catalog.filter(r=>journeyMediaById.has(r.id)).length} / {catalog.length}点。未掲載の題材も解説を読めます。全47都道府県に特産品3件・郷土料理2件を収録。</p>
   <p className="atlas-caption">{tab==="specialty"?"GIは地域に結びついた産品名を保護する制度です。GI登録44品と公的資料の産品例を区別しています。生産量の順位・唯一の産品という意味ではありません。":"郷土料理は地域で受け継がれる食文化の例。同じ料理が複数の地域に伝わる場合もあります。従来の141スタンプとは別の図鑑です。"}</p>
   <div className="production-grid">{filtered.map(r=><button type="button" key={r.id} data-regional-card={r.id} className={"production-product-card "+(tab==="specialty"?"specialty-product-card":"local-food-card")} onClick={()=>onExplore(r.prefectureId)}><span className="atlas-kicker">{prefectureById.get(r.prefectureId)?.name} / {r.category}</span><JourneyArt id={r.id} variant="thumb" caption={false}/><strong className="specialty-name"><Reading text={r.name} reading={r.reading}/></strong>{r.extra&&<span className="regional-food-card-summary">{r.summary}</span>}<span className="atlas-caption">{tab==="specialty"?(r.gi?"GI登録 第"+r.gi+"号":"公的資料の産品例"):r.area??"地域の料理例"}</span><span className="specialty-card-link">県の特色と解説をしらべる →</span></button>)}</div>
   {filtered.length===0&&<p>{illustratedOnly?"イラスト付きの題材がまだありません。絞り込みを外すと解説を読めます。":"条件を変えて探してみよう。"}</p>}
  </>:<>
   <div className="atlas-options production-metrics" aria-label="くらべる指標">{industryMetrics.map(x=><button key={x.id} type="button" aria-pressed={metric===x.id} onClick={()=>setMetric(x.id)}>{x.label}（{x.year}年）</button>)}</div>
   <div className="production-industry-layout"><div>
   <svg className="production-map" viewBox={`${JAPAN_BBOX.x-22} ${JAPAN_BBOX.y-22} ${JAPAN_BBOX.width+44} ${JAPAN_BBOX.height+44}`} aria-hidden="true">{prefectures.map(p=>{const r=productionById.get(p.id)!;return <path key={p.id} d={p.path} fill={bands[industryBand(r[metric],metric)]} className={p.id===selected||p.id===compare?"production-map-selected":""} vectorEffect="non-scaling-stroke" onClick={()=>pick(p.id)}/>;})}</svg>
   <div className="production-legend">{bands.map((color,i)=><span key={color}><i style={{background:color}}/>{i===4?Math.ceil(nationwideMax*.8).toLocaleString("ja-JP")+"以上":Math.ceil(nationwideMax*i/5).toLocaleString("ja-JP")+"〜"+(Math.ceil(nationwideMax*(i+1)/5)-1).toLocaleString("ja-JP")}</span>)}</div>
   <p className="atlas-caption">全国最大値を5段階に区分（{m.unit}）。地方を選んでも地図の尺度は同じです。太い輪郭は比較中の県。</p></div>
   <div className="production-compare"><h3>2県をくらべる</h3><p className="atlas-caption">AまたはBを押して、地図や順位表から県を選ぼう。</p>
   {[{r:left,key:"a" as const},{r:right,key:"b" as const}].map(({r,key})=><article key={key}><button type="button" aria-pressed={slot===key} onClick={()=>setSlot(key)}>{key.toUpperCase()}：{prefectureById.get(r.id)?.name}</button><strong>{formatIndustry(r[metric],metric)}</strong><div className="regional-total-bar" aria-hidden="true"><span style={{width:r[metric]/max*100+"%"}}/></div><small>全国{industryRank(r.id,metric)}位</small></article>)}
   <p>差：<strong>{formatIndustry(Math.abs(left[metric]-right[metric]),metric)}</strong></p><p className="atlas-caption">棒は同じ単位と尺度。産出額・出荷額・利益は別の指標です。</p></div></div>
   <h3>{region==="all"?"全国":"選んだ地方"}の順位表</h3>
   <div className="production-ranking">{sorted.map(r=><button type="button" key={r.id} disabled={slot==="a"?r.id===compare:r.id===selected} onClick={()=>pick(r.id)}><span className="production-rank-number">{industryRank(r.id,metric)}位</span><strong>{prefectureById.get(r.id)?.name}</strong><span>{formatIndustry(r[metric],metric)}</span><i aria-hidden="true" style={{width:r[metric]/nationwideMax*100+"%"}}/></button>)}</div>
   <h3>身近な工業製品の例</h3><p className="atlas-caption">個別の公的・地域資料で確認できた6地域を紹介。全国順位を示すものではありません。</p>
   <div className="production-grid">{industryExamples.filter(e=>region==="all"||prefectureById.get(e.id)?.regionId===region).map(e=><article key={e.id} className="production-product-card"><p className="atlas-kicker">{prefectureById.get(e.id)?.name}</p><h3>{e.name}</h3><JourneyArt id={"industry-product-"+e.id}/><p>{e.summary}</p><button type="button" onClick={()=>onExplore(e.id)}>都道府県カード →</button></article>)}</div>
  </>}
  <details className="capital-map-source"><summary>資料・基準年・利用上の注意</summary><p><a href={GI_SOURCE.url} target="_blank" rel="noreferrer">{GI_SOURCE.title}</a>。地域名と産品名を学ぶための例示。GIのマーク・商品画像・ロゴは使用していません。</p>{productionStudy.filter(r=>!r.gi).map(r=><p key={r.id}><a href={specialtySource(r.id).url} target="_blank" rel="noreferrer">{specialtySource(r.id).title}</a></p>)}<p><a href={INDUSTRY_SOURCE.url} target="_blank" rel="noreferrer">{INDUSTRY_SOURCE.title}</a>。製造品出荷額等は2023年、従業者・事業所数は2024年6月1日。個人経営等を除く公表推計値。<a href={INDUSTRY_SOURCE.corrections} target="_blank" rel="noreferrer">統計表・訂正情報</a>。資料参照日2026年12月8日。</p>{industryExamples.map(e=><p key={e.id}><a href={e.url} target="_blank" rel="noreferrer">{e.title}</a></p>)}<h4>追加した特産品・郷土料理の資料</h4><ul>{extraRegionalFoods.map(r=><li key={r.id}>{r.name}：<a href={r.sourceUrl} target="_blank" rel="noreferrer">{r.sourceTitle}</a>（{r.checkedAt}）</li>)}</ul></details>
 </section>;
}
