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
import {prefectures} from "../../data/prefectures";
import {projectCapital} from "../../data/capitalMapPoints";
import {candidateSites,sites} from "../../data/inquiry";
import {coolingOnly} from "../../utils/inquiry";

const outlines=prefectures.map(p=><path key={p.id} d={p.path}/>);
type Pin={id:string;name:string;facts?:Partial<Record<Layer,string>>};
function SiteMap({items,task,layer,active,choose}:{items:Pin[];task:TaskId;layer?:Layer;active:string|null;choose:(id:string)=>void}){
 const quiz=!layer;
 const local=quiz||task==="dairy";
 const box=task==="dairy"?[713,10,320,220]:task==="apply"?[652,382,96,64]:[657,388,88,48];
 const [x,y,w,h]=local?box:[0,0,1150,960];
 const pins=items.map((p,i)=>{
  const id=candidateSites[p.id]??p.id;
  const pos=projectCapital(sites[id]);
  const left=id==="tsumagoi"||id==="nobeyama"||id==="foothill";
  const labelX=id==="obihiro"&&!local?49:left?16:84;
  const labelY=id==="forest"?23:id==="obihiro"&&!local?15:left?39:73;
  return {...p,i,labelX,labelY,px:100*(pos.x-x)/w,py:100*(pos.y-y)/h};
 });
 return <div className={"site-map"+(quiz?" site-quiz":"")} role="group" aria-label={quiz?"候補地":"調べる地図"}>
  <svg aria-hidden="true" viewBox={x+" "+y+" "+w+" "+h} preserveAspectRatio="none">
   <g fill="#f6f4d9" stroke="#75a899" strokeWidth={w/600}>{outlines}</g>
  </svg>
  <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
   {pins.map(p=><line key={p.id} x1={p.px} y1={p.py} x2={p.labelX} y2={p.labelY} stroke="#174959" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>)}
  </svg>
  <div className="site-caption">↑ 北　イメージ</div>
  {pins.map(p=><div key={p.id}>
   <i style={{left:p.px+"%",top:p.py+"%"}} className={active===p.id?"marked":""}/>
   <button data-point={quiz?undefined:p.id} data-place={quiz?p.id:undefined} aria-pressed={active===p.id} style={{left:p.labelX+"%",top:p.labelY+"%"}} onClick={()=>choose(p.id)}>
    {quiz?<>{active===p.id&&<CropIcon cow={task==="dairy"}/>}{'ABC'[p.i]}</>:<>{task==="dairy"?<>十勝の<br/><span>{p.name.slice(3)}</span></>:p.name}<small>{p.facts?.[layer!]}</small></>}
   </button>
  </div>)}
 </div>;
}
function Observation({task,layer,setLayer,active,setActive,collect,count,retry,onNext}:{task:TaskId;layer:Layer;setLayer:(l:Layer)=>void;active:string|null;setActive:(id:string)=>void;collect:(id:string)=>void;count:number;retry:boolean;onNext:()=>void}){
 const data=tasks[task],point=data.points.find(p=>p.id===active);
 return <div className="inquiry-observe">
  <div className="inquiry-layers" role="group" aria-label="地図の層">{data.layers.map(l=><button key={l} data-layer={l} aria-pressed={l===layer} onClick={()=>{if(l!==layer)setLayer(l)}}>{layerLabels[l]}</button>)}</div>
  <SiteMap items={data.points} task={task} layer={layer} active={active} choose={id=>{setActive(id);collect(id)}}/>
  <div className="inquiry-fact" aria-live="polite">{point?point.name+"　"+point.facts[layer]:"地点を おして しらべよう"}</div>
  <div className="inquiry-progress" role="status">根拠カード {count} / {data.cards.length}</div>
  {retry?<button className="continue-play" data-inquiry="back" disabled={!point?.facts[layer]} onClick={onNext}>札にもどる</button>:<button className="continue-play" data-inquiry="observe-next" disabled={count!==data.cards.length} onClick={onNext}>次へ</button>}
 </div>;
}
export function IndustryStage({onPuzzle}:{onPuzzle:()=>void}){
 const [s,setState]=useState(()=>readInquiry()??initialInquiry());
 const current=useRef(s);
 const [layer,setLayer]=useState<Layer>(()=>tasks[taskFor(s.phase)].layers[0]);
 const [active,setActive]=useState<string|null>(null);
 const [cooling,setCooling]=useState(false);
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
  if(action.type==="check")setCooling(coolingOnly(before));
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
  </div>:showMap?<><p className="inquiry-prediction">{s.retry?(cooling?"すずしさと 土地の ようすを 1まいずつ えらぼう":retryText):task==="dairy"?"予想："+data.places.find(p=>p.id===s.dairyPrediction)?.name:"予想："+s.prediction}</p>
   <Observation task={task} layer={layer} setLayer={l=>{setLayer(l);setActive(null)}} active={active} setActive={setActive} collect={point=>send({type:"observe",point,layer})} count={s.collected.length} retry={s.retry} onNext={()=>send(s.retry?{type:"backToCards"}:{type:"next"})}/>
  </>:placing(s)?<div className="inquiry-place">
   <p>{task==="dairy"?"牧草を生かして 牛を飼う場所": "夏のキャベツに向く場所"}と 根拠2枚をえらぼう</p>
   <SiteMap items={places} task={task} active={s.place} choose={id=>send({type:"place",id})}/>
   <div className="inquiry-cards" role="group" aria-label="根拠カード">{cards.map(c=><button key={c.id} data-card={c.id} aria-pressed={s.selected.includes(c.id)} onClick={()=>send({type:"card",id:c.id})}>{c.text}</button>)}</div>
   <p role="status">根拠 {s.selected.length} / 2</p>
   <button className="continue-play" data-inquiry="check" disabled={!canCheck(s)} onClick={()=>send({type:"check"})}>たしかめる</button>
  </div>:s.phase==="reason"?<div className="inquiry-reason">
   <p className="inquiry-prediction">予想：{s.prediction}</p>
   <div className="inquiry-reason-columns">{["嬬恋","帯広"].map((name,i)=><div key={name}><h3>{name}　{i===0?"19.6":"20.3"}℃</h3><p>すずしい わけは？</p>{reasonChoices.map(c=><button key={c} data-reason={i+":"+c} disabled={s.reasoned} aria-pressed={s.reasons[i]===c} onClick={()=>send({type:"reason",index:i as 0|1,choice:c})}>{c}</button>)}</div>)}</div>
   {s.reasoned?<><strong role="status">同じ すずしさでも、わけが ちがう！</strong><p>{s.prediction==="高いところ"?"嬬恋は予想どおり。帯広では北の位置も関係するよ。":s.prediction==="北のほう"?"帯広は予想どおり。嬬恋では高さも関係するよ。":"海の上ではなく、嬬恋は高さ、帯広は北の位置が関係するよ。"}</p><button className="continue-play" data-inquiry="reason-next" onClick={()=>send({type:"next"})}>次へ</button></>:<><p role="status">{reasonMiss?retryText:""}</p><button className="continue-play" data-inquiry="reason-check" disabled={!s.reasons.every(Boolean)} onClick={()=>send({type:"reasonCheck"})}>たしかめる</button></>}
  </div>:<div className="inquiry-finish learned">
   <p role="status">{s.dairyPrediction==="foothill"?"予想どおり、山のふもとに 牧草の畑があったね。":"予想は平野の真ん中。山のふもとに 牧草の畑があったね。"}</p><p>土地のようすと仕事を くらべられたね！</p><div className="industry-wins"><IndustryCard index={0}/><IndustryCard index={1}/></div>
   <details><summary aria-label="理由">？</summary><p>高いところや北のほうはすずしいことがある。</p><p>畑や牧草地など、土地の使われ方も大切。</p><p>十勝には平野の真ん中にも酪農があるよ。</p></details>
   <button className="continue-play" data-inquiry="puzzle" onClick={()=>onPuzzle()}>全国パズル</button>
   <button className="continue-play" data-inquiry="restart" onClick={()=>{const next=initialInquiry();current.current=next;setState(next);saveInquiry(next);setOrderVersion(v=>v+1);setLayer("height");setActive(null)}}>もう一度</button>
  </div>}
 </section>;
}
