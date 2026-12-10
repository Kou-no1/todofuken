import {useEffect,useRef,useState} from "react";
import {prefectures,prefectureById} from "../../data/prefectures";
import {regions} from "../../data/regions";
import {landmarkRecords,landmarkById,landmarksForPrefecture,filterLandmarks,extraLandmarks,type LandmarkRecord} from "../../data/landmarkCatalog";
import {mediaFor} from "../../data/journeyMedia";
import {JourneyArt} from "./JourneyArt";
import "../../styles/landmark-explorer.css";
const PAGE=12;
const categories=[...new Set(landmarkRecords.map(r=>r.category))];
function Name({r}:{r:LandmarkRecord}){return <ruby>{r.name}<rt>{r.reading}</rt></ruby>;}
export function LandmarkCard({record:r,onOpen}:{record:LandmarkRecord;onOpen:()=>void}){
 return <button type="button" className="landmark-card" data-landmark-id={r.id} onClick={onOpen}>
  <span className="landmark-card-label">{prefectureById.get(r.prefectureId)?.name}{r.area?"・"+r.area:""}</span>
  {mediaFor(r.id)&&<JourneyArt id={r.id} variant="thumb" caption={false}/>}
  <span className="landmark-name"><Name r={r}/></span><span className="landmark-category">{r.category}</span>
  <span className="landmark-summary">{r.summary}</span><span className="landmark-card-action">詳しく見る →</span>
 </button>;
}
export function PrefectureLandmarks({id,onExplore,onTravel}:{id:string;onExplore:(prefectureId:string,landmarkId?:string)=>void;onTravel:()=>void}){
 const records=landmarksForPrefecture(id);
 return <section className="regional-feature regional-place prefecture-landmarks"><p className="atlas-kicker">04 / LANDMARK & CULTURE</p><h4>名所・文化をめぐる（{records.length}件）</h4>
  <div className="landmark-pref-grid">{records.map(r=><LandmarkCard record={r} key={r.id} onOpen={()=>onExplore(id,r.id)}/>)}</div>
  <button className="landmark-open" type="button" onClick={()=>onExplore(id)}>この県の名所をまとめて見る →</button>
  <button type="button" onClick={onTravel}>名所・文化の旅（スタンプ）へ →</button></section>;
}
export function LandmarkExplorer({initialPrefectureId,initialLandmarkId,onExplore}:{initialPrefectureId?:string;initialLandmarkId?:string;onExplore:(id:string)=>void}){
 const initial=initialPrefectureId?prefectureById.get(initialPrefectureId):undefined;
 const [region,setRegion]=useState(initial?.regionId??"all");
 const [prefectureId,setPrefectureId]=useState(initial?.id??"all");
 const [category,setCategory]=useState("all");
 const [query,setQuery]=useState("");
 const [illustratedOnly,setIllustratedOnly]=useState(false);
 const [allPrefecturesOpen,setAllPrefecturesOpen]=useState(false);
 const [active,setActive]=useState(initialLandmarkId);
 const [limit,setLimit]=useState(PAGE);
 const detailRef=useRef<HTMLElement>(null);
 const lastCard=useRef<HTMLButtonElement|null>(null);
 const current=active?landmarkById.get(active):undefined;
 const allResults=filterLandmarks({region,prefectureId,category,query});
 const results=illustratedOnly?allResults.filter(r=>!!mediaFor(r.id)):allResults;
 const completePrefectures=prefectures.filter(p=>landmarksForPrefecture(p.id).length>=3).length;
 const scope=prefectures.filter(p=>region==="all"||p.regionId===region);
 const change=()=>{setActive(undefined);setLimit(PAGE);};
 useEffect(()=>{if(active)detailRef.current?.focus();},[active]);
 const close=()=>{setActive(undefined);lastCard.current?.focus();};
 return <section className="atlas-panel landmark-explorer" aria-label="日本の名所・文化図鑑">
  <div className="landmark-hero"><div><p className="atlas-kicker">JAPAN LANDMARK ATLAS</p><h2>日本の名所・文化をめぐろう</h2><p>自然・歴史・産業の名所を見比べ、地域のくらしにつなげよう。</p><strong>{landmarkRecords.length}件の名所・文化</strong><p className="atlas-caption">全{completePrefectures}都道府県に各3題材。イラスト掲載 {landmarkRecords.filter(r=>mediaFor(r.id)).length} / {landmarkRecords.length}件。イラストのない題材も解説を読めます。</p></div><div className="landmark-hero-art" aria-hidden="true"><JourneyArt id="landmark-gunma-kusatsu" variant="thumb" caption={false}/><JourneyArt id="landmark-saitama-tokinokane" variant="thumb" caption={false}/></div></div>
  <div className="atlas-options landmark-regions" aria-label="名所の地方"><button type="button" aria-pressed={region==="all"} onClick={()=>{change();setRegion("all");setPrefectureId("all");}}>全国</button>{regions.map(r=><button key={r.id} type="button" aria-pressed={region===r.id} onClick={()=>{change();setRegion(r.id);setPrefectureId("all");}}>{r.name}</button>)}</div>
  <div className="gallery-query"><label htmlFor="landmark-query">名所・都道府県・よみでさがす</label><div><input id="landmark-query" type="search" value={query} onChange={e=>{change();setQuery(e.target.value);}} placeholder="例：富岡、ながとろ"/><button type="button" onClick={()=>{change();setQuery("");}} disabled={!query}>消す</button></div></div>
  {region==="all"&&<button type="button" className="landmark-pref-toggle" aria-expanded={allPrefecturesOpen} onClick={()=>setAllPrefecturesOpen(v=>!v)}>{allPrefecturesOpen?"全国の県一覧を閉じる":"全国の都道府県から選ぶ"} {allPrefecturesOpen?"↑":"↓"}</button>}
  {(region!=="all"||allPrefecturesOpen)&&<div className="landmark-pref-filter" aria-label="都道府県で絞り込む"><button type="button" aria-pressed={prefectureId==="all"} onClick={()=>{change();setPrefectureId("all");}}>すべての県</button>{scope.map(p=><button type="button" key={p.id} aria-pressed={prefectureId===p.id} onClick={()=>{change();setPrefectureId(p.id);}}>{p.name}<small>{landmarksForPrefecture(p.id).length}件</small></button>)}</div>}
  <div className="atlas-options landmark-categories" aria-label="名所の種類">{["all",...categories].map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>{change();setCategory(c);}}>{c==="all"?"すべて":c}</button>)}</div>
  <div className="landmark-results-bar"><p className="landmark-result-count" role="status">{results.length}件の名所・文化</p><button type="button" className="landmark-illustrated-toggle" aria-pressed={illustratedOnly} onClick={()=>{change();setIllustratedOnly(v=>!v);}}>{illustratedOnly?"✓ イラストありだけ":"イラストありだけ見る"}</button></div>
  {current&&<article className="landmark-detail" ref={detailRef} tabIndex={-1} aria-label="選んだ名所の解説"><div className="landmark-detail-head"><span>{prefectureById.get(current.prefectureId)?.name}{current.area?"・"+current.area:""}</span><button type="button" onClick={close}>閉じる</button></div><h3><Name r={current}/></h3><JourneyArt id={current.id}/><p>{current.summary}</p>{current.observe&&<div className="landmark-observe"><strong>探究ミッション</strong><p>{current.observe}</p></div>}<p className="atlas-caption">資料：{current.sourceTitle}（{current.checkedAt}確認）</p><button type="button" className="atlas-primary" onClick={()=>onExplore(current.prefectureId)}>この都道府県を調べる →</button></article>}
  <div className="landmark-grid">{results.slice(0,limit).map(r=><LandmarkCard key={r.id} record={r} onOpen={()=>{lastCard.current=document.activeElement as HTMLButtonElement;setActive(r.id);}}/>)}</div>
  {!results.length&&<p>{illustratedOnly?"この条件ではイラスト付きの題材がまだありません。絞り込みを外すと解説を読めます。":"見つからなかったよ。地方・種類・検索語を変えてみよう。"}</p>}
  {results.length>limit&&<button type="button" className="atlas-primary" onClick={()=>setLimit(n=>n+PAGE)}>もっと見る（あと{results.length-limit}件）</button>}
  <p className="atlas-caption">名所・文化141題材の図鑑と、食・工芸・名所の141スタンプは別の学習です。イラストは参考資料をもとにした生成イラストで、実際の写真や正確な測量図ではありません。</p>
 </section>;
}
export function LandmarkSources(){return <details className="capital-map-source"><summary>追加した名所・文化の資料（{extraLandmarks.length}件）</summary><ul>{extraLandmarks.map(r=><li key={r.id}>{r.name}：<a href={r.sourceUrl} target="_blank" rel="noreferrer">{r.sourceTitle}</a>（{r.checkedAt}）</li>)}</ul></details>;}
