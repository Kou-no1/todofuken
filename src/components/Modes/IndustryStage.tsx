import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { prefectureById } from "../../data/prefectures";
import { industries } from "../../data/treasureStages";
import treasure from "../../data/treasureArt.json";
import { mediaFor, mediaUrl } from "../../data/journeyMedia";
import { collection, earn } from "../../utils/treasureProgress";
import "../../styles/industry.css";

function IndustryCard({index}:{index:number}) {
  const item=industries[index];
  const image=mediaFor(treasure.scenes[index])!;
  return <figure className="industry-card">
    <img src={mediaUrl(image.detail.path)} alt={image.alt} width="320" height="160"/>
    <figcaption>{prefectureById.get(item.id)!.name}・{item.area}<strong>{item.product}</strong></figcaption>
  </figure>;
}

export function Album(){
  const {cards}=collection();
  if(!cards.length) return null;
  return <section className="industry-album"><h3>産業カード　{cards.length} / {industries.length}</h3>
    <div>{industries.map(({id},i)=>cards.includes(id)&&<IndustryCard key={id} index={i}/>)}</div>
  </section>;
}

import {layerLabels,predictionChoices,reasonChoices,tasks,type Layer,type TaskId} from "../../data/inquiry";
import {initialInquiry,readInquiry,saveInquiry,changeInquiry,taskFor,observing,placing,canCheck,shuffled,type Action} from "../../utils/inquiry";

const retryText="地図を もう一度 しらべてみよう";
function CropIcon({cow=false}:{cow?:boolean}){
 return <svg aria-hidden="true" viewBox="0 0 64 44" className="inquiry-crop">
 {cow?<g fill="#fff" stroke="#36574f" strokeWidth="2"><rect x="7" y="9" width="37" height="23" rx="9"/><path d="M12 29v12m25-12v12M7 15L2 9" strokeLinecap="round"/><ellipse cx="48" cy="15" rx="13" ry="10"/><path d="M39 8l-5-5m20 5 5-5M17 10l8 0 6 13-14 5z" fill="#36574f"/><ellipse cx="49" cy="21" rx="8" ry="4" fill="#eed0ae"/><circle cx="49" cy="12" r="1.5" fill="#36574f"/></g>:
 <g stroke="#326e4b" strokeWidth="1.8"><path d="M32 39C7 37 5 20 13 11 20 3 31 6 32 12 40 1 55 7 57 20 58 34 44 40 32 39Z" fill="#8ebd65"/><path d="M32 39C13 23 23 6 32 9 45 7 48 27 32 39Z" fill="#d0df8b"/><path d="M32 38L32 15M32 30L18 19M32 30L46 19" fill="none"/></g>}
 </svg>;
}
function PointMap({point,layer}:{point:(typeof tasks.cabbage.points)[number];layer:Layer}){
 const pref=prefectureById.get(point.pref)!;
 const b=pref.bbox;
 const high=point.id==="tsumagoi"||point.id==="nobeyama"||point.id==="foothill";
 const unknown=!point.facts[layer];
 const color=layer==="temperature"?(point.id==="maebashi"?"#f5be83":"#91d2e8"):layer==="height"?(high?"#bf996a":"#b8d994"):layer==="land"?"#c7dda2":"#c8e1cb";
 return <svg aria-hidden="true" viewBox="0 0 112 64" className="inquiry-mini-map">
 <rect width="112" height="64" rx="8" fill="#dceff2"/>
 <svg x="2" y="2" width="108" height="60" viewBox={`${b.x-1} ${b.y-1} ${b.width+2} ${b.height+2}`}>
 <path d={pref.path} fill={unknown?"#e4e5e2":color} stroke="#406e70" strokeWidth={Math.max(b.width,b.height)/85}/>
 </svg>
 {!unknown&&(layer==="height"||layer==="terrain")&&<path d={high?"M5 52 29 11 46 37 60 19 86 52Z":"M5 52 25 44 38 49 60 43 108 52Z"} fill={high?"#a08a72":"#7ca777"} opacity=".83"/>}
 {layer==="land"&&!unknown&&(point.id==="maebashi"?<g fill="#8e9da3" stroke="#53666c">{[0,1,2,3].map(i=><rect key={i} x={12+i*24} y={25+(i%2)*9} width="15" height={29-(i%2)*9}/>)}</g>:point.id==="foothill"?<g><path d="M3 52Q25 29 49 45T109 49V62H3Z" fill="#80a95d"/><g fill="#f8f3e8" stroke="#36574f"><rect x="39" y="39" width="25" height="13" rx="5"/><circle cx="66" cy="42" r="6"/><path d="M43 52v7m17-7v7" strokeWidth="2"/></g></g>:<g fill="none" stroke="#6a8d51" strokeWidth="2">{[0,1,2,3].map(i=><path key={i} d={`M${12+i*24} 55l15-15`}/>)}</g>)}
 {unknown&&<text x="56" y="39" textAnchor="middle" fill="#53666c" fontSize="24">?</text>}
 </svg>;
}
function Observation({task,layer,setLayer,active,setActive,collect,count,retry,onNext}:{task:TaskId;layer:Layer;setLayer:(l:Layer)=>void;active:string|null;setActive:(id:string)=>void;collect:(id:string)=>void;count:number;retry:boolean;onNext:()=>void}){
 const data=tasks[task],point=data.points.find(p=>p.id===active);
 return <div className="inquiry-observe">
  <div className="inquiry-layers" role="group" aria-label="地図の層">{data.layers.map(l=><button key={l} data-layer={l} aria-pressed={l===layer} disabled={l===layer} onClick={()=>{setLayer(l)}}>{layerLabels[l]}</button>)}</div>
  <div className="industry-map inquiry-map" aria-label="調べる地図"><div className="inquiry-map-top"><span>イメージ</span><span>↑ 北</span></div>
   <div className="inquiry-points">{data.points.map(p=><button key={p.id} data-point={p.id} aria-pressed={active===p.id} onClick={()=>{setActive(p.id);collect(p.id)}}>
      <PointMap point={p} layer={layer}/><span>{p.name}</span>{layer==="temperature"&&p.facts[layer]&&<small>{p.facts[layer]}</small>}
    </button>)}</div>
   <div className="inquiry-fact" aria-live="polite">{point?(point.facts[layer]??"この層の資料はないよ"):"地点を おして しらべよう"}</div>
  </div>
  <div className="inquiry-progress" role="status">根拠カード {count} / {data.cards.length}</div>
  {!retry&&<button className="continue-play" data-inquiry="observe-next" disabled={count!==data.cards.length} onClick={onNext}>次へ</button>}
 </div>;
}
export function IndustryStage({onPuzzle}:{onPuzzle:()=>void}){
 const [s,setState]=useState(()=>readInquiry()??initialInquiry());
 const current=useRef(s);
 const [layer,setLayer]=useState<Layer>(()=>tasks[taskFor(s.phase)].layers[0]);
 const [active,setActive]=useState<string|null>(null);
 const [reasonMiss,setReasonMiss]=useState(false);
 const [orderVersion,setOrderVersion]=useState(0);
 const title=useRef<HTMLHeadingElement>(null);
 const task=taskFor(s.phase),data=tasks[task];
 const places=useMemo(()=>shuffled(data.places),[data,orderVersion]);
 const cards=useMemo(()=>shuffled(data.cards),[data,orderVersion]);
 const showMap=observing(s)||s.retry;
 useLayoutEffect(()=>{title.current?.focus({preventScroll:true});},[s.phase,s.retry]);
 function send(action:Action){
  const before=current.current,next=changeInquiry(before,action);
  if(next===before)return;
  current.current=next;setState(next);saveInquiry(next);
  if(taskFor(next.phase)!==taskFor(before.phase)||next.phase!==before.phase){setLayer(tasks[taskFor(next.phase)].layers[0]);setActive(null);setOrderVersion(v=>v+1);}
  else if(next.retry&&!before.retry){setActive(null);setOrderVersion(v=>v+1);}
  if(before.phase==="applyPlace"&&next.phase==="dairyPredict")earn(null,"gunma");
  if(next.phase==="complete"&&before.phase!=="complete"){earn(null,"gunma");earn(5,"hokkaido");}
  if(action.type==="reasonCheck")setReasonMiss(!next.reasoned);
  if(action.type==="reason")setReasonMiss(false);
 }
 const heading=s.phase==="predict"?"予想しよう":s.phase==="reason"?"くらべて考えよう":s.phase==="complete"?"わかった！":s.phase==="dairyPredict"?"牛を飼う場所を予想しよう":task==="apply"?"べつの土地でも":task==="dairy"?"十勝の地図をしらべよう":showMap?"地図をしらべよう":"キャベツの札を置こう";
 return <section data-hunt="5" data-inquiry-phase={s.phase} className="industry inquiry" onKeyDown={e=>{if(e.key==="Escape"){const d=e.currentTarget.querySelector("details[open]");if(d){(d as HTMLDetailsElement).open=false;d.querySelector("summary")?.focus();}else title.current?.focus({preventScroll:true});}}}>
  <h2 ref={title} tabIndex={-1}>⑤ {heading}</h2>
  {s.phase==="predict"?<div className="inquiry-intro">
   <CropIcon/><p>夏でも すずしいのは、どんなところ？</p>
   <div className="industry-guess">{predictionChoices.map(c=><button key={c} data-predict={c} aria-pressed={s.prediction===c} onClick={()=>send({type:"predict",choice:c})}>{c}</button>)}</div>
   <button className="continue-play" data-inquiry="predict-next" disabled={!s.prediction} onClick={()=>send({type:"next"})}>地図をしらべる</button>
  </div>:s.phase==="dairyPredict"?<div className="inquiry-intro">
   <CropIcon cow/><p>牧草を生かして 牛を飼うなら、どっち？</p>
   <div className="industry-guess">{places.map(p=><button key={p.id} data-dairy-predict={p.id} aria-pressed={s.dairyPrediction===p.id} onClick={()=>send({type:"dairyPredict",choice:p.id as "central"|"foothill"})}>{p.name}</button>)}</div>
   <button className="continue-play" data-inquiry="predict-next" disabled={!s.dairyPrediction} onClick={()=>send({type:"next"})}>地図をしらべる</button>
  </div>:showMap?<><p className="inquiry-prediction">{s.retry?retryText:task==="dairy"?"予想："+data.places.find(p=>p.id===s.dairyPrediction)?.name:"予想："+s.prediction}</p>
   <Observation task={task} layer={layer} setLayer={l=>{setLayer(l);setActive(null)}} active={active} setActive={setActive} collect={point=>send({type:"observe",point,layer})} count={s.collected.length} retry={s.retry} onNext={()=>send({type:"next"})}/>
  </>:placing(s)?<div className="inquiry-place">
   <p>{task==="dairy"?"牧草を生かして 牛を飼う場所": "夏のキャベツに向く場所"}と 根拠2枚をえらぼう</p>
   <div className="inquiry-places" role="group" aria-label="候補地">{places.map(p=><button key={p.id} data-place={p.id} aria-pressed={s.place===p.id} onClick={()=>send({type:"place",id:p.id})}>{s.place===p.id&&<CropIcon cow={task==="dairy"}/>}<span>{p.name}</span></button>)}</div>
   <div className="inquiry-cards" role="group" aria-label="根拠カード">{cards.map(c=><button key={c.id} data-card={c.id} aria-pressed={s.selected.includes(c.id)} onClick={()=>send({type:"card",id:c.id})}>{c.text}</button>)}</div>
   <p role="status">根拠 {s.selected.length} / 2</p>
   <button className="continue-play" data-inquiry="check" disabled={!canCheck(s)} onClick={()=>send({type:"check"})}>たしかめる</button>
  </div>:s.phase==="reason"?<div className="inquiry-reason">
   <p className="inquiry-prediction">予想：{s.prediction}</p>
   <div className="inquiry-reason-columns">{["嬬恋","帯広"].map((name,i)=><div key={name}><h3>{name}　{i===0?"19.6":"20.3"}℃</h3><p>すずしい わけは？</p>{reasonChoices.map(c=><button key={c} data-reason={i+":"+c} disabled={s.reasoned} aria-pressed={s.reasons[i]===c} onClick={()=>send({type:"reason",index:i as 0|1,choice:c})}>{c}</button>)}</div>)}</div>
   {s.reasoned?<><strong role="status">同じ すずしさでも、わけが ちがう！</strong><p>{s.prediction==="高いところ"?"嬬恋は予想どおり。帯広では北の位置も関係するよ。":s.prediction==="北のほう"?"帯広は予想どおり。嬬恋では高さも関係するよ。":"海の上ではなく、嬬恋は高さ、帯広は北の位置が関係するよ。"}</p><button className="continue-play" data-inquiry="reason-next" onClick={()=>send({type:"next"})}>次へ</button></>:<><p role="status">{reasonMiss?retryText:""}</p><button className="continue-play" data-inquiry="reason-check" disabled={!s.reasons.every(Boolean)} onClick={()=>send({type:"reasonCheck"})}>たしかめる</button></>}
  </div>:<div className="inquiry-finish learned">
   <p>土地のようすと仕事を くらべられたね！</p><div className="industry-wins"><IndustryCard index={0}/><IndustryCard index={1}/></div>
   <details><summary aria-label="理由">？</summary><p>高いところや北のほうはすずしいことがある。</p><p>畑や牧草地など、土地の使われ方も大切。</p><p>十勝には平野の真ん中にも酪農があるよ。</p></details>
   <button className="continue-play" data-inquiry="puzzle" onClick={()=>onPuzzle()}>全国パズル</button>
   <button data-inquiry="restart" onClick={()=>{const next=initialInquiry();current.current=next;setState(next);saveInquiry(next);setOrderVersion(v=>v+1);setLayer("height");setActive(null)}}>もう一度</button>
  </div>}
 </section>;
}
