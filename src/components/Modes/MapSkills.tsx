import {useRef,useState} from "react";
import {compass,fourDirections,mapSkillModes,questionsForMapSkill,straightGridLength,MAP_SKILL_SOURCES,SYMBOL_APP_URL,type MapSkillMode,type MapSkillQuestion,type Cell} from "../../data/mapSkills";
import "../../styles/map-skills.css";
const dirs=Object.fromEntries(compass.map(d=>[d.label,d.reading]));
const cellText=(p:Cell)=>"上から"+(p.y+1)+"行、左から"+(p.x+1)+"列";
function Compass({eight=true}:{eight?:boolean}){
 return <div className="map-skills-compass" role="img" aria-label={eight?"北を上にした八方位の図":"北を上にした四方位の図"}>
 {Array.from({length:9},(_,i)=>{const dx=i%3-1,dy=Math.floor(i/3)-1,d=(eight?compass:fourDirections).find(d=>d.dx===dx&&d.dy===dy);return <span key={i}>{d?<ruby>{d.label}<rt>{d.reading}</rt></ruby>:i===4?"＋":""}</span>;})}
 </div>;
}
function PracticeMap({q,reveal}:{q:MapSkillQuestion;reveal:boolean}){
 return <div className="map-skills-map-area">
  <div className="map-skills-map-caption"><strong>学習用の架空の地図</strong><span>↑ 北（きた）</span></div>
  <div className="map-skills-grid" role="img" aria-label={"A："+cellText(q.from)+"。B："+cellText(q.to)+"。北は上。"}>
   {Array.from({length:25},(_,i)=>{const x=i%5,y=Math.floor(i/5),a=x===q.from.x&&y===q.from.y,b=x===q.to.x&&y===q.to.y;const onLine=reveal&&q.denominator!==undefined&&(q.from.x===q.to.x?x===q.from.x&&y>=Math.min(q.from.y,q.to.y)&&y<=Math.max(q.from.y,q.to.y):y===q.from.y&&x>=Math.min(q.from.x,q.to.x)&&x<=Math.max(q.from.x,q.to.x));return <div key={i} className={"map-skills-cell"+(onLine?" is-line":"")+(a?" is-start":b?" is-goal":"")}>{a?<span>A</span>:b?<span>B</span>:null}</div>;})}
  </div>
  <p className="map-skills-legend"><b>A</b> 出発地点　<b>B</b> 目的地</p>
  {q.denominator!==undefined&&<div className="map-skills-scale"><strong>模型の縮尺 1 : {q.denominator.toLocaleString("ja-JP")}</strong><span>中心と中心の間隔 1マス = 地図上の1 cmとする。実際の画面を定規で測る問題ではありません。</span><div className="map-skills-scale-bar" aria-label={"1マスは実際の"+q.denominator/100+"メートル"}><i/><span>0</span><span>{(q.denominator/100).toLocaleString("ja-JP")} m</span></div>{reveal&&<span>中心間の長さ：{straightGridLength(q.from,q.to)}マス</span>}</div>}
 </div>;
}
function AnswerText({value}:{value:string}){
 return <>{value.split("・").map((v,i)=><span key={i}>{i>0?"・":""}{dirs[v]?<ruby>{v}<rt>{dirs[v]}</rt></ruby>:v}</span>)}</>;
}
export function MapSkills(){
 const [mode,setMode]=useState<MapSkillMode>("four");
 const [run,setRun]=useState<MapSkillQuestion[]>([]);
 const [index,setIndex]=useState(0);
 const [answers,setAnswers]=useState<string[]>([]);
 const [selected,setSelected]=useState<string|null>(null);
 const [finished,setFinished]=useState(false);
 const heading=useRef<HTMLHeadingElement>(null);
 const q=run[index];
 const start=(pool:MapSkillQuestion[]=questionsForMapSkill(mode))=>{setRun(pool);setIndex(0);setAnswers([]);setSelected(null);setFinished(false);};
 const reset=()=>{setRun([]);setSelected(null);setAnswers([]);setIndex(0);setFinished(false);};
 const next=()=>{if(!q||selected===null)return;const updated=[...answers,selected];setAnswers(updated);if(index===run.length-1)setFinished(true);else{setIndex(index+1);setSelected(null);}requestAnimationFrame(()=>heading.current?.focus());};
 const missed=run.filter((item,i)=>answers[i]!==item.answer);
 const score=run.length-missed.length;
 return <section className="atlas-panel map-skills" aria-label="地図探検ラボ">
  <header className="map-skills-hero"><p className="atlas-kicker">MAP READING LAB</p><h2>地図探検ラボ</h2><p>地図を見て、どちらへ・どれだけ離れているかを読み取ろう。</p></header>
  {!q?<><div className="map-skills-modes" role="group" aria-label="練習する分野">{mapSkillModes.map(m=><button type="button" key={m.id} data-map-mode={m.id} aria-pressed={mode===m.id} onClick={()=>setMode(m.id)}><strong>{m.label}</strong><span>{m.description}</span><small>8問</small></button>)}</div><div className="map-skills-setup"><Compass eight={mode!=="four"}/><div><h3>地図の読み方</h3><p>この地図では上が北。Aを基準にBを見よう。縮尺の問題では、模型上の1マスを1 cmとして計算します。</p><p className="atlas-caption">時間制限はありません。途中の成績や学習結果はこの画面だけに保持します。</p></div></div><button type="button" className="atlas-primary map-skills-start" onClick={()=>start()}>8問の練習を始める →</button></>:finished?<div className="map-skills-result"><h3 ref={heading} tabIndex={-1}>練習の結果</h3><strong className="map-skills-score">{score} / {run.length} 問正解</strong><p>できなかった問題も、理由を確認してもう一度試そう。</p><ol>{run.map((item,i)=><li key={item.id} className={answers[i]===item.answer?"is-correct":"is-wrong"}><strong>{i+1}. {answers[i]===item.answer?"正解":"復習しよう"}</strong><p>選んだ答え：{answers[i]} ／ 正解：{item.answer}</p><p>{item.explanation}</p></li>)}</ol><div className="atlas-options">{missed.length>0&&<button type="button" className="atlas-primary" onClick={()=>start(missed)}>まちがえた問題をもう一度（{missed.length}問）</button>}<button type="button" onClick={reset}>練習する分野を選び直す</button></div></div>:<div className="map-skills-playing" data-map-question={q.id}>
    <p className="map-skills-progress">問題 {index+1} / {run.length}</p><h3 ref={heading} tabIndex={-1}>{q.prompt}</h3>
    <div className="map-skills-layout"><PracticeMap q={q} reveal={selected!==null}/><div><Compass eight={q.mode!=="four"}/><p className="atlas-caption">方位の図は北を上にして読みます。</p><details><summary>ヒント</summary><p>{q.hint}</p></details><div className="map-skills-answers" role="group" aria-label="答えを選ぶ">{q.choices.map((v,i)=><button type="button" key={v} disabled={selected!==null} data-answer-index={i} className={selected!==null&&v===q.answer?"is-correct":selected===v?"is-wrong":""} onClick={()=>setSelected(v)}><AnswerText value={v}/></button>)}</div></div></div>
    {selected!==null&&<div className={"map-skills-feedback "+(selected===q.answer?"is-correct":"is-wrong")} role="status"><strong>{selected===q.answer?"正解！":"答えを確認しよう"}</strong><p>{q.explanation}</p><button type="button" className="atlas-primary" onClick={next}>{index===run.length-1?"結果を見る →":"次の問題 →"}</button></div>}
    <button type="button" className="map-skills-back" onClick={reset}>分野の選択に戻る（この練習を終了）</button>
  </div>}
  <section className="map-skills-linked"><h3>地図記号や宝探しも学ぶ</h3><p>地図記号たんけん隊では、地図記号の図鑑・町づくり・宝探し・地図ラボに取り組めます。別のアプリなので、学習記録はそれぞれの端末内で管理されます。</p><a href={SYMBOL_APP_URL} target="_blank" rel="noopener noreferrer">地図記号たんけん隊を開く（別タブ） →</a></section>
  <details className="map-skills-sources"><summary>保護者・先生へ：資料と教材の使い方</summary><p>地図はこの教材専用の模式図で、実在する道路・施設や実測距離は示しません。縮尺は距離の比を扱い、直線距離だけを計算します。画面サイズや印刷倍率は採点に影響しません。地図帳や実際の地域地図と組み合わせて活用してください。</p><ul>{MAP_SKILL_SOURCES.map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}</ul></details>
 </section>;
}
