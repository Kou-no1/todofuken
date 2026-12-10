import {useRef,useState} from "react";
import {JourneyArt} from "./JourneyArt";
import {prefectures,prefectureById,JAPAN_BBOX} from "../../data/prefectures";
import {projectCapital} from "../../data/capitalMapPoints";
import {mapFeatures,mapFeatureKinds,mapFeatureById,mapFeatureSource,MAP_FEATURE_CHECKED,featureDistractors,type MapFeatureKind,type MapFeature} from "../../data/landIndustryMap";
import {shuffleItems} from "../../utils/foodMission";
import {readStoredValue,writeStoredValue} from "../../utils/storage";
import "../../styles/feature-map.css";
const KEY="pref-puzzle:feature-map:v1";
const kinds=mapFeatureKinds;
function parse(raw:string|null):string[]|null{
 try{const v=JSON.parse(raw??"null");if(v?.schemaVersion!==1||!Array.isArray(v.solved)||!v.solved.every((id:unknown)=>typeof id==="string"&&mapFeatureById.has(id)))return null;return [...new Set<string>(v.solved)];}catch{return null;}
}
function load(){return parse(readStoredValue(KEY))??[];}
function Reading({r}:{r:MapFeature}){return <ruby>{r.name}<rt>{r.reading}</rt></ruby>;}
export function FeatureMap({id,reveal=false,closeup=false}:{id:string;reveal?:boolean;closeup?:boolean}){
 const r=mapFeatureById.get(id);if(!r)return null;
 const point=projectCapital({lat:r.lat,lon:r.lon});
 const b=closeup?{x:point.x-100,y:point.y-75,width:200,height:150}:{x:JAPAN_BBOX.x-24,y:JAPAN_BBOX.y-24,width:JAPAN_BBOX.width+48,height:JAPAN_BBOX.height+48};
 const rad=closeup?6:16;
 return <figure className={"feature-map-figure"+(closeup?" is-closeup":"")}>
  <svg viewBox={`${b.x} ${b.y} ${b.width} ${b.height}`} className="feature-study-map" role="img" aria-label={reveal?r.name+"の代表地点を示す学習地図":"問題の代表地点を示す学習地図"}>
    {prefectures.map(p=><path key={p.id} d={p.path} className="feature-map-shape" vectorEffect="non-scaling-stroke"/>)}
    <circle className="feature-map-halo" cx={point.x} cy={point.y} r={rad*1.55} vectorEffect="non-scaling-stroke"/>
    <circle className={"feature-map-dot dot-"+r.kind} cx={point.x} cy={point.y} r={rad} vectorEffect="non-scaling-stroke"/>
    <text x={point.x} y={point.y} fontSize={rad*1.15} dominantBaseline="central" textAnchor="middle">{kinds.find(k=>k.id===r.kind)?.marker}</text>
  </svg>
  <figcaption>{closeup?"代表地点の周辺":"全国での位置"}：{reveal?r.location:"地図の印に注目しよう"}。地形や工業地域の正確な広がりは示しません。</figcaption>
 </figure>;
}
type Question={target:MapFeature;choices:MapFeature[]};
export function makeFeatureQuiz(kind:MapFeatureKind,solved:readonly string[],missing:boolean,rng=Math.random):Question[]{
 const pool=mapFeatures.filter(r=>r.kind===kind);
 return shuffleItems(pool.filter(r=>!missing||!solved.includes(r.id)),rng).map(target=>({target,choices:shuffleItems([target,...shuffleItems(featureDistractors(target),rng).slice(0,2)],rng)}));
}
export function FeatureMapStudy({initialKind="mountain"}:{initialKind?:MapFeatureKind}={}){
 const [kind,setKind]=useState<MapFeatureKind>(initialKind);
 const [mode,setMode]=useState<"study"|"quiz">("study");
 const [selected,setSelected]=useState(mapFeatures[0].id);
 const [solved,setSolved]=useState(load);
 const solvedRef=useRef(solved);
 const [run,setRun]=useState<Question[]>([]);
 const [index,setIndex]=useState(0);
 const [answer,setAnswer]=useState<string|null>(null);
 const [score,setScore]=useState(0);
 const [done,setDone]=useState(false);
 const [warning,setWarning]=useState("");
 const [closeup,setCloseup]=useState(false);
 const lock=useRef(false);
 const records=mapFeatures.filter(r=>r.kind===kind);
 const active=records.find(r=>r.id===selected)??records[0];
 const q=run[index];
 const remaining=records.filter(r=>!solved.includes(r.id)).length;
 const reset=()=>{setRun([]);setIndex(0);setAnswer(null);setScore(0);setDone(false);setCloseup(false);lock.current=false;};
 const change=(id:MapFeatureKind)=>{reset();setKind(id);};
 const start=(missing:boolean)=>{const next=makeFeatureQuiz(kind,solved,missing);if(next.length){reset();setRun(next);}};
 const pick=(id:string)=>{if(!q||answer!==null||lock.current||done)return;lock.current=true;setAnswer(id);
  if(id===q.target.id){setScore(n=>n+1);const raw=readStoredValue(KEY);const saved=parse(raw);
   const next=[...new Set([...solvedRef.current,...(saved??[]),id])];solvedRef.current=next;setSolved(next);
   setWarning((raw===null||saved!==null)&&writeStoredValue(KEY,JSON.stringify({schemaVersion:1,solved:next}))?"":"保存できません。現在の画面では記録を保持します。");}};
 const next=()=>{if(!lock.current||answer===null||done)return;lock.current=false;if(index===run.length-1)setDone(true);else{setIndex(i=>i+1);setAnswer(null);setCloseup(false);}};
 return <section className="atlas-panel feature-map-study" aria-label="日本の地形と工業地域">
  <div className="feature-map-hero"><p className="atlas-kicker">LAND & INDUSTRIAL AREAS</p><h2>地形・工業地域マップ</h2><p>山、川、平野、工業の集まる地域。日本地図と名前を結びつけよう。</p><strong className="feature-total">{solved.length} / {mapFeatures.length} 題材 正解済み</strong></div>
  <div className="feature-kind-grid">{kinds.map(k=><button type="button" key={k.id} aria-pressed={kind===k.id} onClick={()=>change(k.id)}><span aria-hidden="true">{k.marker}</span><strong>{k.label}</strong><small>{mapFeatures.filter(r=>r.kind===k.id).length}件</small></button>)}</div>
  <div className="atlas-options feature-study-tabs"><button type="button" aria-pressed={mode==="study"} onClick={()=>{reset();setMode("study");}}>地図で覚える</button><button type="button" aria-pressed={mode==="quiz"} onClick={()=>{reset();setMode("quiz");}}>位置クイズ</button></div>
  {mode==="study"?<div className="feature-study-layout">
   <div><div className="atlas-options feature-zoom"><button type="button" aria-pressed={!closeup} onClick={()=>setCloseup(false)}>全国</button><button type="button" aria-pressed={closeup} onClick={()=>setCloseup(true)}>周辺を拡大</button></div><FeatureMap id={active.id} reveal closeup={closeup}/></div>
   <div><article className="feature-detail" aria-live="polite"><p className="atlas-kicker">{kinds.find(k=>k.id===kind)?.label}</p><h3><Reading r={active}/></h3><JourneyArt id={"feature-"+active.id}/><p><strong>{active.location}</strong></p><p>{active.summary}</p><p className="atlas-caption">資料：{mapFeatureSource(active).title}</p></article><div className="feature-list">{records.map(r=><button type="button" key={r.id} aria-pressed={active.id===r.id} onClick={()=>setSelected(r.id)}><Reading r={r}/><small>{solved.includes(r.id)?"✓ 正解済み":r.location}</small></button>)}</div></div>
  </div>:!run.length?<div className="feature-quiz-start"><h3>この分野の位置クイズ</h3><p>{records.length}題材・未正解 {remaining}件。地図の代表地点から名前を選ぶよ。</p><div className="atlas-options"><button type="button" className="atlas-primary" onClick={()=>start(false)}>全{records.length}問に挑戦</button><button type="button" disabled={!remaining} onClick={()=>start(true)}>まだの問題（{remaining}問）</button></div></div>:done?<div className="feature-quiz-result" aria-live="polite"><h3>位置クイズ 完了！</h3><p className="atlas-score">{score} / {run.length} 問正解</p><button type="button" className="atlas-primary" onClick={reset}>問題を選び直す</button></div>:q?<div className="feature-quiz-question" data-feature-id={q.target.id}><div className="feature-question-top"><span>QUESTION {index+1} / {run.length}</span><button type="button" onClick={reset}>もどる</button></div><h3>印が示す題材の名前は？</h3>
   <div className="atlas-options feature-zoom"><button type="button" aria-pressed={!closeup} onClick={()=>setCloseup(false)}>全国</button><button type="button" aria-pressed={closeup} onClick={()=>setCloseup(true)}>周辺を拡大</button></div><FeatureMap id={q.target.id} reveal={answer!==null} closeup={closeup}/>
   <div className="feature-choices">{q.choices.map(r=><button type="button" key={r.id} data-choice-id={r.id} disabled={answer!==null} className={answer!==null&&r.id===q.target.id?"correct":answer===r.id?"incorrect":""} onClick={()=>pick(r.id)}><Reading r={r}/>{answer!==null&&r.id===q.target.id?" ✓ 正解":answer===r.id?" ×":""}</button>)}</div>
   {answer!==null&&<><div className="atlas-feedback" role="status"><strong>{answer===q.target.id?"正解！":"ここで覚えよう"}</strong><p>{q.target.name}：{q.target.summary}</p><JourneyArt id={"feature-"+q.target.id}/></div><button type="button" className="atlas-primary" onClick={next}>{index===run.length-1?"結果を見る":"次の問題"} →</button></>}
  </div>:null}
  {warning&&<p className="atlas-notice" role="status">{warning}</p>}
  <details className="capital-map-source"><summary>地図・資料と学習記録について</summary><p>印は代表地点（山地・平野の例示地点、川の河口付近、工業集積の一例）。県境・流路・山脈や工業地域の実際の範囲を示すものではありません。工業地帯・地域の名称や区分は教科書によって異なります。この教材では北九州を工業地帯、北関東を工業地域とする資料の呼称を採用し、他の呼称を誤りと扱いません。正解済み数は端末内の一度でも正解した題材数です。</p><ul>{[...new Map(mapFeatures.map(r=>[r.source,mapFeatureSource(r)])).values()].map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul><p className="atlas-caption">資料確認：{MAP_FEATURE_CHECKED}。位置の厳密な測量・地図帳の代替ではありません。</p></details>
 </section>;
}
