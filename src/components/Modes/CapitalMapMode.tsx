import {useRef,useState} from "react";
import {JourneyArt} from "./JourneyArt";
import {prefectures} from "../../data/prefectures";
import {regions} from "../../data/regions";
import {capitalMapById,capitalMapPoints,CAPITAL_MAP_SOURCE} from "../../data/capitalMapPoints";
import {capitalQuestionBox,loadCapitalMapRecord,makeCapitalMapQuestions,saveCapitalMapRecord,mergeCapitalMapRecord,scopeCapitalMap,type CapitalMapKind,type CapitalMapQuestion,type CapitalMapRecord} from "../../utils/capitalMapMission";
import "../../styles/capital-map.css";

const LETTERS=["A","B","C"];
type Mode="study"|CapitalMapKind;
function Ruby({name,kana}:{name:string;kana:string}){return <ruby>{name}<rt>{kana}</rt></ruby>;}
function CapitalMap({ids,kind,answer,targetId,study=false,onChoose}:{ids:readonly string[];kind:CapitalMapKind;answer:number|null;targetId:string;study?:boolean;onChoose?:(i:number)=>void}){
 const box=capitalQuestionBox(ids);
 const r=Math.max(box.width,box.height)*.027;
 const target=capitalMapById.get(targetId)!;
 const showAnswer=study||answer!==null;
 const selection=new Set(ids);
 const canChoose=!study&&answer===null&&!!onChoose;
 return <div className="capital-map-wrap">
  <svg className="capital-location-map" viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img" aria-label={showAnswer?target.prefecture.capital+"の位置":"3つの位置候補を示す地図"}>
   {prefectures.map(p=><path key={p.id} d={p.path} className={`capital-location-shape${kind==="label"&&selection.has(p.id)?" is-candidate":""}${showAnswer&&targetId===p.id?" is-answer":""}`} vectorEffect="non-scaling-stroke" onClick={canChoose&&kind==="label"&&selection.has(p.id)?()=>onChoose?.(ids.indexOf(p.id)):undefined} style={{cursor:canChoose&&kind==="label"&&selection.has(p.id)?"pointer":undefined}}/>)}
   {ids.map((id,i)=>{const p=capitalMapById.get(id)!;const isCorrect=showAnswer&&id===targetId;const wrong=answer===i&&!isCorrect;
    return <g key={id} className={`capital-map-marker${isCorrect?" correct":""}${wrong?" wrong":""}`} data-capital-id={id} onClick={canChoose?()=>onChoose?.(i):undefined} style={{cursor:canChoose?"pointer":undefined}}>
      <circle cx={p.point.x} cy={p.point.y} r={r*1.5} className="capital-marker-halo" vectorEffect="non-scaling-stroke"/>
      <circle cx={p.point.x} cy={p.point.y} r={r} className="capital-marker-core" vectorEffect="non-scaling-stroke"/>
      <text x={p.point.x} y={p.point.y} dominantBaseline="central" textAnchor="middle" fontSize={r*1.15}>{study?"●":LETTERS[i]}</text>
    </g>;
   })}
  </svg>
  <p className="atlas-caption">点は庁舎付近の位置。学習用に簡略化した地図なので、海岸線・県境付近に表示のずれが出ることがあります。{canChoose&&" 地図の点を押すか、下のA・B・Cボタンで答えよう。"}</p>
 </div>;
}
export function CapitalMapMode({initialRegion="all",initialMode="study"}:{initialRegion?:string;initialMode?:Mode}){
 const [region,setRegion]=useState(initialRegion);
 const [mode,setMode]=useState<Mode>(initialMode);
 const [selected,setSelected]=useState("gunma");
 const [record,setRecord]=useState(loadCapitalMapRecord);
 const recordRef=useRef(record);
 const [questions,setQuestions]=useState<CapitalMapQuestion[]>([]);
 const [index,setIndex]=useState(0);
 const [answer,setAnswer]=useState<number|null>(null);
 const [score,setScore]=useState(0);
 const [finished,setFinished]=useState(false);
 const [message,setMessage]=useState("");
 const locked=useRef(false);
 const selection=capitalMapPoints.filter(p=>region==="all"||p.prefecture.regionId===region);
 const active=selection.find(p=>p.id===selected)??selection[0];
 const question=questions[index];
 const target=question?capitalMapById.get(question.targetId):undefined;
 const reset=()=>{setQuestions([]);setIndex(0);setAnswer(null);setScore(0);setFinished(false);locked.current=false;};
 const changeMode=(next:Mode)=>{reset();setMode(next);};
 const changeRegion=(r:string)=>{reset();setRegion(r);};
 const start=(missing:boolean,limit?:number)=>{
  if(mode==="study")return;
  const next=makeCapitalMapQuestions(mode,region,recordRef.current,missing,limit);
  if(!next.length)return;
  reset();setQuestions(next);
 };
 const choose=(i:number)=>{
  if(mode==="study"||!question||answer!==null||locked.current||finished)return;
  locked.current=true;setAnswer(i);
  if(i===question.answerIndex){
    setScore(n=>n+1);
    const next=mergeCapitalMapRecord(mergeCapitalMapRecord(loadCapitalMapRecord(),recordRef.current),{schemaVersion:1,label:mode==="label"?[question.targetId]:[],pin:mode==="pin"?[question.targetId]:[]});
    recordRef.current=next;setRecord(next);
    setMessage(saveCapitalMapRecord(next)?"":"端末に保存できません。現在の画面では記録を保持します。");
  }
 };
 const next=()=>{
  if(!locked.current||answer===null||finished)return;
  locked.current=false;
  if(index===questions.length-1)setFinished(true);else{setIndex(n=>n+1);setAnswer(null);}
 };
 const remaining=mode==="study"?0:scopeCapitalMap(region,mode,record,true).length;
 return <section className="atlas-panel capital-map-mode" aria-label="県庁所在地 地図トレーニング">
  <div className="capital-map-hero"><p className="atlas-kicker">CAPITAL MAP TRAINING</p><h2><ruby>県庁所在地<rt>けんちょうしょざいち</rt></ruby>を地図で覚えよう</h2><p>県名・市区名・位置を結びつけよう。東京都は都庁のある新宿区を表示します。</p><div className="capital-map-stats"><span>県名ラベル <strong>{record.label.length}/47</strong></span><span>位置ピン <strong>{record.pin.length}/47</strong></span></div></div>
  <div className="capital-map-modes" aria-label="学び方">
   {([["study","地図で覚える","県名を選んで位置を確認"],["label","県名ラベル","市区名から県の位置を選ぶ"],["pin","位置ピン","庁舎付近の3つの点から選ぶ"]] as const).map(([id,label,desc])=><button key={id} type="button" aria-pressed={mode===id} onClick={()=>changeMode(id)}><strong>{label}</strong><small>{desc}</small></button>)}
  </div>
  <div className="atlas-options capital-map-regions" aria-label="地方"><button type="button" aria-pressed={region==="all"} onClick={()=>changeRegion("all")}>全国</button>{regions.map(r=><button key={r.id} type="button" aria-pressed={region===r.id} onClick={()=>changeRegion(r.id)}>{r.name}</button>)}</div>
  {message&&<p role="status" className="atlas-notice">{message}</p>}
  {mode==="study"&&active?<div className="capital-study-layout">
   <CapitalMap ids={[active.id]} targetId={active.id} kind="pin" answer={null} study/>
   <div><div className="capital-study-answer" aria-live="polite"><span>{active.prefecture.name}の県庁所在地</span><strong><Ruby name={active.prefecture.capital} kana={active.prefecture.capitalKana}/></strong></div><JourneyArt id={"capital-"+active.id}/>
    <div className="capital-study-list">{selection.map(p=><button type="button" key={p.id} aria-pressed={active.id===p.id} onClick={()=>setSelected(p.id)}><Ruby name={p.prefecture.name} kana={p.prefecture.kana}/></button>)}</div></div>
  </div>:mode!=="study"&&(questions.length===0?<div className="capital-map-start">
   <h3>{mode==="label"?"県名ラベルに挑戦":"位置ピンに挑戦"}</h3><p>{mode==="label"?"市区名を見て、対応する県の場所をA・B・Cから選ぼう。":"市区名を見て、庁舎付近に置かれたA・B・Cの点から位置を選ぼう。"}</p>
   <p>未正解 {remaining}県 / この地方 {selection.length}県</p>
   <div className="atlas-options"><button type="button" className="atlas-primary" disabled={!remaining} onClick={()=>start(true,5)}>まだの県から5問</button><button type="button" onClick={()=>start(false,5)}>5問練習</button><button type="button" onClick={()=>start(false)}>全{selection.length}問</button></div>
  </div>:finished?<div className="capital-map-result" aria-live="polite"><h3>地図トレーニング 完了！</h3><p className="atlas-score">{score} / {questions.length} 問正解</p><button type="button" className="atlas-primary" onClick={reset}>もう一度選ぶ</button></div>:question&&target?<div className="capital-map-question" data-target={target.id} data-answer={question.answerIndex}>
   <div className="capital-map-question-top"><span>QUESTION {index+1} / {questions.length}</span><button type="button" onClick={reset}>もどる</button></div>
   <h3><Ruby name={target.prefecture.capital} kana={target.prefecture.capitalKana}/>は{mode==="label"?"どの県の場所？":"どの点の場所？"}</h3>
   <CapitalMap ids={question.choiceIds} targetId={target.id} kind={mode} answer={answer} onChoose={choose}/>
   <div className="capital-map-choices">{question.choiceIds.map((id,i)=><button type="button" key={id} disabled={answer!==null} className={answer!==null&&id===target.id?"correct":answer===i?"wrong":""} onClick={()=>choose(i)}><strong>{LETTERS[i]}</strong>{answer!==null?<span>{capitalMapById.get(id)?.prefecture.name}{id===target.id?" ✓":answer===i?" ×":""}</span>:<span>{mode==="label"?"この県":"この点"}</span>}</button>)}</div>
   {answer!==null&&<div className="atlas-feedback" role="status"><strong>{answer===question.answerIndex?"正解！":"ここで覚えよう"}</strong><p>{target.prefecture.name} — {target.prefecture.capital}</p><JourneyArt id={"capital-"+target.id}/></div>}
   {answer!==null&&<button type="button" className="atlas-primary" onClick={next}>{index===questions.length-1?"結果を見る":"次の問題"} →</button>}
  </div>:null)}
  <details className="capital-map-source"><summary>資料と学習記録について</summary><p>県庁所在地の緯度経度は公開されている代表座標を参照し、既存地図の変換を元のGeoJSONで再現して配置しています。庁舎位置の厳密な測量や最新の現地案内ではありません。3択の選択肢IDで採点し、画面上の距離では採点しません。県名ラベルと位置ピンの正解済み県は端末内に別々に保存します。</p><p><a href={CAPITAL_MAP_SOURCE.coordinatesUrl} target="_blank" rel="noreferrer">座標参照表</a>・<a href={CAPITAL_MAP_SOURCE.gsiUrl} target="_blank" rel="noreferrer">国土地理院の位置確認方法</a>・<a href={CAPITAL_MAP_SOURCE.projectionRun} target="_blank" rel="noreferrer">地図変換検証</a>（2026年12月8日参照）</p></details>
 </section>;
}
