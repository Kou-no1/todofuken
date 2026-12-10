import {useRef,useState} from "react";
import {prefectureById} from "../../data/prefectures";
import {regions} from "../../data/regions";
import {geoCategories,geographyQuestions,type GeoQuestion} from "../../data/geographyQuestions";
import {GEO_TEST_KEY,geoCategoryStats,loadGeoProgress,makeGeoTest,parseGeoProgress,recordGeoAnswer,saveGeoProgress,scopeGeoQuestions,summarizeGeoRun,type GeoScope,type GeoCount,type GeoTestQuestion} from "../../utils/geographyTest";
import {readStoredValue} from "../../utils/storage";
import {FeatureMap} from "./FeatureMapStudy";
import {JourneyArt} from "./JourneyArt";
import "../../styles/geography-test.css";
const ABC=["A","B","C","D"];
function Name({text,reading}:{text:string;reading?:string}){return reading?<ruby>{text}<rt>{reading}</rt></ruby>:<>{text}</>;}
function Shape({id}:{id:string}){
 const p=prefectureById.get(id);if(!p)return null;
 const b=p.dragBbox??p.bbox;
 const margin=Math.max(b.width,b.height)*.13;
 return <figure className="geo-test-shape"><svg viewBox={`${b.x-margin} ${b.y-margin} ${b.width+margin*2} ${b.height+margin*2}`} role="img" aria-label="都道府県の形（学習用簡略地図）"><path d={p.path} vectorEffect="non-scaling-stroke"/></svg><figcaption>主な地域の形を示す学習用地図</figcaption></figure>;
}
export function GeographyTest({initialCategory="all",initialCount=10}:{initialCategory?:GeoScope;initialCount?:GeoCount}={}){
 const [category,setCategory]=useState<GeoScope>(initialCategory);
 const [region,setRegion]=useState("all");
 const [count,setCount]=useState<GeoCount>(initialCount);
 const [progress,setProgress]=useState(loadGeoProgress);
 const progressRef=useRef(progress);
 const [warning,setWarning]=useState("");
 const [run,setRun]=useState<GeoTestQuestion[]>([]);
 const [answers,setAnswers]=useState<number[]>([]);
 const [choice,setChoice]=useState<number|null>(null);
 const lastCommitted=useRef(-1);
 const heading=useRef<HTMLHeadingElement>(null);
 const pool=scopeGeoQuestions(category,region,progress);
 const missedPool=scopeGeoQuestions(category,region,progress,true);
 const stats=geoCategoryStats(progress,region);
 const actual=Math.min(count,pool.length);
 const finished=run.length>0&&answers.length===run.length;
 const current=run[answers.length];
 const correct=answers.filter((a,i)=>run[i]?.answerIndex===a).length;
 const misses=run.filter((q,i)=>i<answers.length&&answers[i]!==q.answerIndex);
 const focus=()=>requestAnimationFrame(()=>heading.current?.focus());
 const start=(items:readonly GeoQuestion[],limit:number)=>{
  const next=makeGeoTest(items,limit);if(!next.length)return;
  setRun(next);setAnswers([]);setChoice(null);lastCommitted.current=-1;focus();
 };
 const reset=()=>{setRun([]);setAnswers([]);setChoice(null);lastCommitted.current=-1;focus();};
 const submit=()=>{
  if(!current||choice===null||lastCommitted.current===answers.length)return;
  lastCommitted.current=answers.length;
  const raw=readStoredValue(GEO_TEST_KEY);
  // Use the latest valid saved data, retaining in-memory progress if saving is unavailable.
  const stored=raw===null?null:parseGeoProgress(raw);
  const existing=stored?{schemaVersion:1 as const,items:{...progressRef.current.items,...stored.items}}:progressRef.current;
  const next=recordGeoAnswer(existing,current.question.id,choice===current.answerIndex);
  progressRef.current=next;setProgress(next);
  setWarning(saveGeoProgress(next)?"":"記録を端末に保存できません。現在の画面では学習記録を保持します。");
  setAnswers(prev=>[...prev,choice]);setChoice(null);focus();
 };
 const setScope=(id:GeoScope)=>{setCategory(id);};
 return <section className="atlas-panel geo-test" aria-label="総合地理テスト">
  {run.length===0?<><div className="geo-test-hero"><p className="atlas-kicker">JAPAN GEOGRAPHY TEST</p><h2 ref={heading} tabIndex={-1}>総合地理テスト</h2><p>形・県庁所在地・産業・文化をまとめて確認しよう。全{geographyQuestions.length}問の問題データから出題します。</p></div>
  <section className="geo-test-section"><h3>1　学ぶ分野</h3><div className="geo-category-grid">
   <button type="button" aria-pressed={category==="all"} onClick={()=>setScope("all")}><strong>全分野ミックス</strong><small>偏らないように出題</small></button>
   {geoCategories.map(c=><button key={c.id} type="button" aria-pressed={category===c.id} onClick={()=>setScope(c.id)}><strong>{c.label}</strong><small>{scopeGeoQuestions(c.id,region,progress).length}問</small></button>)}
  </div></section>
  <section className="geo-test-section"><h3>2　出題する地方</h3><div className="atlas-options geo-region"><button type="button" aria-pressed={region==="all"} onClick={()=>setRegion("all")}>全国</button>{regions.map(r=><button key={r.id} type="button" aria-pressed={region===r.id} onClick={()=>setRegion(r.id)}>{r.name}</button>)}</div></section>
  <section className="geo-test-section"><h3>3　問題数</h3><div className="geo-count-grid">{([10,30,50] as const).map(n=><button type="button" key={n} aria-pressed={count===n} onClick={()=>setCount(n)}><strong>{n}</strong>問</button>)}</div><p className="atlas-caption">選んだ条件に問題が足りない場合は、ある分だけ出題します。同じ問題は1回のテスト内で重複しません。</p></section>
  <div className="geo-test-start"><p role="status">この条件で {actual} 問（候補 {pool.length} 問）</p><button type="button" className="atlas-primary" disabled={!actual} onClick={()=>start(pool,actual)}>{actual}問のテストを始める</button><button type="button" disabled={!missedPool.length} onClick={()=>start(missedPool,Math.min(count,missedPool.length))}>苦手だけ復習（{missedPool.length}問）</button></div>
  <section className="geo-test-section"><h3>分野ごとの学習記録</h3><p className="atlas-caption">それぞれの問題の最後の回答を集計。正解済みは定着度を保証するものではありません。途中でやめても確定した回答は記録します。</p><div className="geo-history">{stats.map(s=><div key={s.id}><strong>{s.label}</strong><span>正解済み {s.correct}/{s.total}</span><button type="button" disabled={!s.wrong} onClick={()=>start(scopeGeoQuestions(s.id,region,progress,true),count)}>復習 {s.wrong}問</button><progress value={s.correct} max={s.total||1} aria-label={s.label+"の正解済み問題数"}/></div>)}</div></section>
  </>:finished?<div className="geo-test-result"><p className="atlas-kicker">TEST RESULT</p><h2 ref={heading} tabIndex={-1}>テストおつかれさま！</h2><div className="geo-score"><strong>{correct}<small> / {run.length} 問</small></strong><span>{Math.round(correct/run.length*100)}％ 正解</span></div><h3>分野ごとの結果</h3><div className="geo-result-stats">{summarizeGeoRun(run,answers).map(s=><div key={s.id}><span>{s.label}</span><progress value={s.correct} max={s.total} aria-label={s.label+"の正答数"}/><strong>{s.correct}/{s.total}</strong></div>)}</div>
   <div className="atlas-options"><button type="button" className="atlas-primary" disabled={!misses.length} onClick={()=>start(misses.map(q=>q.question),misses.length)}>まちがえた問題だけ再挑戦（{misses.length}問）</button><button type="button" onClick={reset}>問題を選び直す</button></div>
   <h3>答え合わせ・解説</h3>{run.map((q,i)=>{const ok=answers[i]===q.answerIndex;return <details key={q.question.id} className={"geo-answer-review "+(ok?"is-correct":"is-wrong")} open={!ok}><summary>{i+1}. {ok?"✓ 正解":"× まちがい"}　{q.question.prompt}</summary>{q.question.shapeId&&<Shape id={q.question.shapeId}/>} {q.question.mapFeatureId&&<FeatureMap id={q.question.mapFeatureId} reveal/>}<p>あなたの答え：{q.options[answers[i]]?.text}</p><p><strong>正解：{q.question.answer.text}</strong></p><p>{q.question.explanation}</p>{(q.question.id.startsWith("culture-")||q.question.id.startsWith("specialty-")||q.question.id.startsWith("geo-landmark-")||q.question.id.startsWith("geo-food-extra-")||q.question.id.startsWith("geo-specialty-extra-")||q.question.id.startsWith("theme-")||q.question.id.startsWith("industry-product-"))&&<JourneyArt id={q.question.id.replace(/^(culture-|geo-)/,"")}/>} {q.question.shapeId&&<JourneyArt id={"prefecture-"+q.question.shapeId}/>} {q.question.category==="capital"&&<JourneyArt id={"capital-"+q.question.prefectureIds[0]}/>} {q.question.mapFeatureId&&<JourneyArt id={"feature-"+q.question.mapFeatureId}/>} {q.question.source&&<p className="atlas-caption">資料：{q.question.source}</p>}</details>;})}</div>
  :current?<div className="geo-test-playing" data-question-id={current.question.id}><div className="geo-question-top"><strong>QUESTION {answers.length+1} / {run.length}</strong><button type="button" onClick={reset}>中断して戻る</button></div><progress className="geo-run-progress" value={answers.length} max={run.length} aria-label="テストの進み具合"/><span className="geo-question-category">{geoCategories.find(c=>c.id===current.question.category)?.label}</span><h2 ref={heading} tabIndex={-1}>{current.question.prompt}</h2>{current.question.reading&&<p className="atlas-caption">よみ：{current.question.reading}</p>}{current.question.shapeId&&<Shape id={current.question.shapeId}/>} {current.question.mapFeatureId&&<FeatureMap id={current.question.mapFeatureId}/> }
   <div className="geo-options">{current.options.map((o,i)=><button key={o.text} type="button" aria-pressed={choice===i} onClick={()=>setChoice(i)}><span className="geo-option-letter">{ABC[i]}</span><strong><Name {...o}/></strong></button>)}</div>
   <p className="atlas-caption">答えを選び、確定ボタンを押そう。答え合わせは最後に行います。</p><button type="button" className="atlas-primary geo-submit" disabled={choice===null} onClick={submit}>{answers.length+1===run.length?"答えを確定して結果を見る":"答えを確定して次へ"}</button></div>:null}
  {warning&&<p role="status" className="atlas-notice">{warning}</p>}
 </section>;
}
