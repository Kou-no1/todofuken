import { industryMatch } from "../../utils/treasureStage";
import { useLayoutEffect, useRef, useState } from "react";
import { prefectureById } from "../../data/prefectures";
import { industries, layerScript as words, type IndustryId } from "../../data/treasureStages";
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

function MapLayers({index,land,work}:{index:number;land:boolean;work:boolean}){
  const {id,x,y,radius:r}=industries[index];
  const pref=prefectureById.get(id)!;
  const b=pref.bbox;
  return <svg className="industry-map" role="img" aria-label={pref.name+"の地図"} viewBox={`${b.x-4} ${b.y-4} ${b.width+8} ${b.height+8}`}>
    <defs><clipPath id="region-outline"><path d={pref.path}/></clipPath></defs>
    <path d={pref.path} fill="#fff9e3" stroke="#356c66" strokeWidth={r/9}/>
    <g clipPath="url(#region-outline)">
      <g transform={`translate(${x} ${y}) scale(${r})`}>
        {land&&<>
          <ellipse rx="1.35" ry="1.6" fill="#a6d690"/>
          <path d="M-2 0L-1 -1.8L-.6 -1L0 -2L1 -1L1.3 -1.4L2 0L0 -.7Z" fill="#47906d"/>
          {index===0&&<path d="M-.6 -2Q.5 -1 -.3 0T1 1.6" stroke="#368ccc" strokeWidth=".18" fill="none"/>}
        </>}
        {work&&<g stroke="#985920" strokeWidth=".075" fill="#ffd66f">
          <path d="M-.65 .25L.1 -.15L.8 .18L.1 .6Z"/>
          <path d="M-.4 .36L.32 -.04M-.16 .46L.56 .06"/>
          {index===0&&<path d="M-.5 .14V-.42L-.15 -.72L.2 -.42V.14Z" fill="#da754b"/>}
        </g>}
      </g>
    </g>
    {land&&work&&<g className="industry-glow" fill="none">
      <circle cx={x} cy={y} r={r} stroke="#fff2a0" strokeWidth={r/2} opacity=".75"/>
      <circle cx={x} cy={y} r={r} stroke="#ffab0a" strokeWidth={r/5}/>
    </g>}
  </svg>;
}

export function IndustryStage({onPuzzle}:{onPuzzle:()=>void}){
  const [index,setIndex]=useState(0);
  const [land,toggleLand]=useState(false);
  const [work,toggleWork]=useState(false);
  const [guess,predict]=useState<number>();
  const [miss,setMiss]=useState(false);
  const [won,setWon]=useState<IndustryId[]>([]);
  const title=useRef<HTMLHeadingElement>(null);
  const next=useRef<HTMLButtonElement>(null);
  const item=industries[index];
  const matched=land&&work;
  const done=won.includes(item.id);
  const complete=won.length===industries.length;
  useLayoutEffect(()=>{(done?next:title).current?.focus({preventScroll:true});},[done,index]);
  function pick(id:IndustryId){
    const outcome=industryMatch(land,work,item.id,id);
    if(outcome==="hidden" || done) return;
    if(outcome==="retry"){setMiss(true);return;}
    const cards=[...won,id];
    setWon(cards);
    earn(cards.length===industries.length?5:null,id);
  }
  return <section data-hunt="5" className="industry" onKeyDown={event=>{
    if(event.key==="Escape"){
      const details=event.currentTarget.querySelector("details");
      if(details?.open){details.open=false;details.querySelector("summary")?.focus();}
      else title.current?.focus();
    }
  }}>
    <div className="industry-board">
      <h2 ref={title} tabIndex={-1}>⑤ {prefectureById.get(item.id)!.name}・{item.area}</h2>
      {done?<div className="industry-wins">{won.map((id,i)=><IndustryCard key={id} index={i}/>)}</div>:<>
        <MapLayers index={index} land={land} work={work}/>
        <div className="layer-toggles">
          <button aria-pressed={land} onClick={()=>{toggleLand(!land);setMiss(false)}}>地形{land&&<small>{item.terrain}</small>}</button>
          <button aria-pressed={work} onClick={()=>{toggleWork(!work);setMiss(false)}}>産業{work&&<small>{item.work}</small>}</button>
        </div>
      </>}
    </div>
    <div className="industry-actions">
      {!done&&<><strong role="status">{matched?words.badge:"地形と産業を重ねよう"}</strong>
        {!matched&&index===0&&<div className="industry-guess">
          <p>{words.question}</p>
          {words.choices.map((choice,i)=><button key={choice} aria-pressed={guess===i} onClick={()=>predict(i)}>{choice}</button>)}
        </div>}
        {matched&&<><p>ここの名産品はどっち？</p>
          <div className="industry-products">{industries.map(entry=><button key={entry.id} data-product={entry.id}
            onClick={()=>pick(entry.id)}>{entry.id==="hokkaido"?"チーズ":"キャベツ"}</button>)}</div>
          <span role="status">{miss&&"もう一度、地図を見てみよう"}</span></>}
      </>}
      {done&&!complete&&<button className="continue-play" ref={next} onClick={()=>{
        setIndex(index+1);toggleLand(false);toggleWork(false);setMiss(false);
      }}>群馬県へ →</button>}
      {complete&&<article className="learned">
        <h3>わかった！</h3><p>{words.meaning}</p>
        <details><summary aria-label="理由">？</summary>{words.why.map(v=><p key={v}>{v}</p>)}</details>
        <p>{words.outside}</p>
        <button ref={next} className="continue-play" onClick={()=>onPuzzle()}>全国パズル</button>
      </article>}
    </div>
  </section>;
}
