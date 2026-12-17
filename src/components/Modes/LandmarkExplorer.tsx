import {useEffect,useRef,useState} from "react";
import {prefectures,prefectureById} from "../../data/prefectures";
import {regions} from "../../data/regions";
import {landmarkRecords,landmarkById,landmarksForPrefecture,filterLandmarks,extraLandmarks,type LandmarkRecord} from "../../data/landmarkCatalog";
import {mediaFor} from "../../data/journeyMedia";
import {completeLandmark,filterLandmarkStudy,landmarkInquiry,landmarkStudyStats,loadLandmarkProgress,nextUnfinishedLandmark,persistLandmarkProgress,type LandmarkStudyFilter} from "../../utils/landmarkProgress";
import {JourneyArt} from "./JourneyArt";
import "../../styles/landmark-explorer.css";
const PAGE=12;
const categories=[...new Set(landmarkRecords.map(r=>r.category))];
function Name({r}:{r:LandmarkRecord}){return <ruby>{r.name}<rt>{r.reading}</rt></ruby>;}
export function LandmarkCard({record:r,onOpen,completed=false}:{record:LandmarkRecord;onOpen:()=>void;completed?:boolean}){
 return <button type="button" className="landmark-card" data-landmark-id={r.id} onClick={onOpen}>
  <span className="landmark-card-label">{prefectureById.get(r.prefectureId)?.name}{r.area?"・"+r.area:""}</span>
  {mediaFor(r.id)&&<JourneyArt id={r.id} variant="thumb" caption={false}/>}
  <span className="landmark-name"><Name r={r}/></span><span className="landmark-card-meta"><span className="landmark-category">{r.category}</span>{completed&&<span className="landmark-completed">探究済み</span>}</span>
  <span className="landmark-summary">{r.summary}</span><span className="landmark-card-action">詳しく見る →</span>
 </button>;
}
export function PrefectureLandmarks({id,onExplore,onTravel}:{id:string;onExplore:(prefectureId:string,landmarkId?:string)=>void;onTravel:()=>void}){
 const records=landmarksForPrefecture(id);
 const completed=new Set(loadLandmarkProgress().completed);
 return <section className="regional-feature regional-place prefecture-landmarks"><p className="atlas-kicker">04 / LANDMARK & CULTURE</p><h4>名所・文化をめぐる（{records.length}件）</h4>
  <div className="landmark-pref-grid">{records.map(r=><LandmarkCard record={r} key={r.id} completed={completed.has(r.id)} onOpen={()=>onExplore(id,r.id)}/>)}</div>
  <button className="landmark-open" type="button" onClick={()=>onExplore(id)}>この県の名所をまとめて見る →</button>
  <button type="button" onClick={onTravel}>名所・文化の旅（スタンプ）へ →</button></section>;
}
export function LandmarkExplorer({initialPrefectureId,initialLandmarkId,onExplore}:{initialPrefectureId?:string;initialLandmarkId?:string;onExplore:(id:string)=>void}){
 const initial=initialPrefectureId?prefectureById.get(initialPrefectureId):undefined;
 const [region,setRegion]=useState(initial?.regionId??"all");
 const [prefectureId,setPrefectureId]=useState(initial?.id??"all");
 const [category,setCategory]=useState("all");
 const [query,setQuery]=useState("");
 const [active,setActive]=useState(initialLandmarkId);
 const [limit,setLimit]=useState(PAGE);
 const [progress,setProgress]=useState(loadLandmarkProgress);
 const [study,setStudy]=useState<LandmarkStudyFilter>("all");
 const [illustratedOnly,setIllustratedOnly]=useState(false);
 const [saveError,setSaveError]=useState(false);
 const detailRef=useRef<HTMLElement>(null);
 const lastCard=useRef<HTMLButtonElement|null>(null);
 const current=active?landmarkById.get(active):undefined;
 const filtered=filterLandmarks({region,prefectureId,category,query});
 const results=filterLandmarkStudy(filtered,progress,study,illustratedOnly);
 const stats=landmarkStudyStats(progress);
 const completed=new Set(progress.completed);
 const next=study==="done"?undefined:nextUnfinishedLandmark(filterLandmarkStudy(filtered,progress,"all",illustratedOnly),progress,active);
 const imageCount=landmarkRecords.filter(r=>mediaFor(r.id)).length;
 const scope=prefectures.filter(p=>region==="all"||p.regionId===region);
 const change=()=>{setActive(undefined);setLimit(PAGE);};
 useEffect(()=>{if(active)detailRef.current?.focus();},[active]);
 const close=()=>{setActive(undefined);if(lastCard.current?.isConnected)lastCard.current.focus();else document.getElementById("landmark-query")?.focus();};
 const mark=()=>{if(!current||completed.has(current.id))return;const outcome=persistLandmarkProgress(completeLandmark(progress,current.id));setProgress(outcome.progress);setSaveError(!outcome.saved);};
 return <section className="atlas-panel landmark-explorer" aria-label="日本の名所・文化図鑑">
  <div className="landmark-hero"><div><p className="atlas-kicker">JAPAN LANDMARK ATLAS</p><h2>日本の名所・文化をめぐろう</h2><p>自然・歴史・産業の名所を見比べ、地域のくらしにつなげよう。</p><strong>{landmarkRecords.length}件の名所・文化</strong><p className="atlas-caption">イラスト掲載 {imageCount}/{landmarkRecords.length}件。全国{prefectures.length}都道府県の名所を収録。各都道府県から3題材以上を学べます。</p></div><div className="landmark-hero-art" aria-hidden="true"><JourneyArt id="landmark-gunma-kusatsu" variant="thumb" caption={false}/><JourneyArt id="landmark-saitama-tokinokane" variant="thumb" caption={false}/></div></div>
  <section className="landmark-passport" aria-label="名所探究パスポート">
   <div className="landmark-passport-head"><div><p className="atlas-kicker">MY LANDMARK JOURNEY</p><h3>名所探究パスポート</h3></div><strong className="landmark-passport-count" aria-live="polite">{stats.completed} / {stats.total} 題材</strong></div>
   <progress value={stats.completed} max={stats.total} aria-label="探究した名所の数"/>
   <p>全題材を探究した都道府県 <strong>{stats.completePrefectures} / {prefectures.length}</strong></p>
   {stats.completed===stats.total&&<p className="landmark-completed" role="status">全国の名所を探究したね！もう一度気になる場所をしらべよう。</p>}
   <div className="landmark-passport-regions">{regions.map(r=>{const count=r.prefectureIds.reduce((sum,id)=>sum+(stats.prefectureCounts[id]??0),0);const total=r.prefectureIds.reduce((sum,id)=>sum+landmarksForPrefecture(id).length,0);return <button key={r.id} type="button" onClick={()=>{change();setRegion(r.id);setPrefectureId("all");setCategory("all");setQuery("");setStudy("all");setIllustratedOnly(false);}}><span>{r.name}</span><progress value={count} max={total} aria-label={r.name+"の探究進捗"}/><strong>{count}/{total}</strong></button>;})}</div>
   <p className="atlas-caption">「調べたよ！」は自分で振り返った記録です。正誤や定着度の採点ではありません。</p>
   {saveError&&<p className="landmark-save-error" role="status">端末に保存できませんでした。この画面では続けられますが、画面を閉じると未保存の記録が失われる場合があります。</p>}
  </section>
  <div className="atlas-options landmark-regions" aria-label="名所の地方"><button type="button" aria-pressed={region==="all"} onClick={()=>{change();setRegion("all");setPrefectureId("all");}}>全国</button>{regions.map(r=><button key={r.id} type="button" aria-pressed={region===r.id} onClick={()=>{change();setRegion(r.id);setPrefectureId("all");}}>{r.name}</button>)}</div>
  <div className="gallery-query"><label htmlFor="landmark-query">名所・都道府県・よみでさがす</label><div><input id="landmark-query" type="search" value={query} onChange={e=>{change();setQuery(e.target.value);}} placeholder="例：富岡、ながとろ"/><button type="button" onClick={()=>{change();setQuery("");}} disabled={!query}>消す</button></div></div>
  <div className="landmark-pref-filter" aria-label="都道府県で絞り込む"><button type="button" aria-pressed={prefectureId==="all"} onClick={()=>{change();setPrefectureId("all");}}>すべての県</button>{scope.map(p=><button type="button" key={p.id} aria-pressed={prefectureId===p.id} onClick={()=>{change();setPrefectureId(p.id);}}>{p.name}<small>探究 {stats.prefectureCounts[p.id]??0}/{landmarksForPrefecture(p.id).length}</small></button>)}</div>
  <div className="atlas-options landmark-categories" aria-label="名所の種類">{["all",...categories].map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>{change();setCategory(c);}}>{c==="all"?"すべて":c}</button>)}</div>
  <div className="atlas-options landmark-study-filters" aria-label="探究の記録で絞り込む">
   {([["all","すべての学習"],["todo","まだの名所"],["done","探究した名所"]] as const).map(([id,label])=><button key={id} type="button" aria-pressed={study===id} onClick={()=>{change();setStudy(id);}}>{label}</button>)}
   <button type="button" aria-pressed={illustratedOnly} onClick={()=>{change();setIllustratedOnly(v=>!v);}}>イラストありのみ</button>
  </div>
  <p className="landmark-result-count" role="status">{results.length}件の名所・文化</p>
  {current&&<article className="landmark-detail" ref={detailRef} tabIndex={-1} aria-label="選んだ名所の解説"><div className="landmark-detail-head"><span>{prefectureById.get(current.prefectureId)?.name}{current.area?"・"+current.area:""}</span><button type="button" onClick={close}>閉じる</button></div><h3><Name r={current}/></h3><JourneyArt id={current.id}/><p>{current.summary}</p><div className="landmark-observe"><strong>探究ミッション</strong><p>{landmarkInquiry(current)}</p><p className="atlas-caption">地図・資料を見て、自分の言葉で説明してみよう。</p><div className="landmark-inquiry-actions"><button className="atlas-primary" type="button" disabled={completed.has(current.id)} onClick={mark}>{completed.has(current.id)?"探究済み ✓":"調べたよ！"}</button>{next&&next.id!==current.id&&<button type="button" onClick={()=>setActive(next.id)}>次のまだの名所 →</button>}</div></div><p className="atlas-caption">資料：{current.sourceTitle}（{current.checkedAt}確認）</p><button type="button" className="atlas-primary" onClick={()=>onExplore(current.prefectureId)}>この都道府県を調べる →</button></article>}
  <div className="landmark-grid">{results.slice(0,limit).map(r=><LandmarkCard key={r.id} record={r} completed={completed.has(r.id)} onOpen={()=>{lastCard.current=document.activeElement as HTMLButtonElement;setActive(r.id);}}/>)}</div>
  {!results.length&&<p>{study==="todo"&&filtered.length>0&&!illustratedOnly?"この条件でまだの名所はないよ。ほかの地方やすべての学習を選ぼう。":"見つからなかったよ。地方・種類・検索語・学習の絞り込みを変えてみよう。"}</p>}
  {results.length>limit&&<button type="button" className="atlas-primary" onClick={()=>setLimit(n=>n+PAGE)}>もっと見る（あと{results.length-limit}件）</button>}
  <p className="atlas-caption">名所の探究パスポートは、従来の141スタンプとは別の自己確認記録です。イラストは参考資料をもとにした生成イラストで、実際の写真や正確な測量図ではありません。</p>
 </section>;
}
export function LandmarkSources(){return <details className="capital-map-source"><summary>追加した名所・文化の資料（{extraLandmarks.length}件）</summary><ul>{extraLandmarks.map(r=><li key={r.id}>{r.name}：<a href={r.sourceUrl} target="_blank" rel="noreferrer">{r.sourceTitle}</a>（{r.checkedAt}）</li>)}</ul></details>;}
