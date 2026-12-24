import { earn } from "../../utils/treasureProgress";
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import treasure from "../../data/treasureArt.json";
import { mediaFor, mediaUrl } from "../../data/journeyMedia";
import { compass } from "../../data/mapSkills";
import { lengths, memo, scales, scaleNames, script, station, stops, twice } from "../../data/treasureStages";
import { advance, meters, startStage } from "../../utils/treasureStage";
import "../../styles/treasure.css";

function StopPicture({index,visible}:{index:number;visible:boolean}){
  const art=mediaFor(treasure.stops[index]);
  const [failed,setFailed]=useState(false);
  const picture=useRef<HTMLImageElement>(null);
  useEffect(()=>{
    // Decode while the sign is visible. Keep the same image node on arrival.
    picture.current?.decode().catch(()=>{ /* onError renders the stop name */ });
  },[index]);
  if(!art||art.status!=="approved"||failed)return visible?<span>{stops[index].name}</span>:null;
  return <img ref={picture} decoding="async" hidden={!visible} src={mediaUrl(art.detail.path)} alt={art.alt} onError={()=>setFailed(true)}/>;
}

function Sign({index}:{index:number}){
  // Map symbols, separate from the pending illustrations.
  return <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3">
    {index===0?<><circle cx="20" cy="20" r="17"/><path d="M11 12H29M10 19H30M20 19V32"/></>:
     index===1?<text x="20" y="32" fontSize="31" textAnchor="middle" fill="currentColor" stroke="none">文</text>:
     index===2?<><circle cx="20" cy="23" r="12"/><path d="M20 11V3"/></>:
     <path d="M3 8H37M6 16H34M12 8L10 35M28 8L30 35"/>}
  </svg>;
}

type Point={x:number;y:number};
const grid=({x,y}:Point)=>({gridColumn:x+1,gridRow:y+1});
const point=({x,y}:Point)=>[10+20*x,10+20*y].join(",");

function Terrain({trail,glow}:{trail:readonly Point[];glow?:Point}){
  const line=trail.map(point).join(" ");
  return <svg className="land" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <pattern id="fields" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M1 7L7 1M4 10L10 4" stroke="#aacc83" strokeWidth="1.2"/></pattern>
      <pattern id="grove" width="11" height="12" patternUnits="userSpaceOnUse"><path d="M2 10L6 2L10 10Z" fill="#62aa81"/><path d="M6 9V12" stroke="#599674"/></pattern>
    </defs>
    <path fill="#f9f3ce" d="M0 0H100V100H0Z"/>
    <path fill="#c3dfa1" d="M0 0H100V16Q82 2 63 20T36 36T0 43Z"/>
    <path fill="url(#grove)" d="M0 0H52L23 33H0Z"/>
    <path fill="url(#fields)" d="M57 42H100V83L76 76Z"/>
    <path d="M-2 54Q20 37 39 65T76 89T105 72" fill="none" stroke="#86d4ea" strokeWidth="8"/>
    <path d="M-2 54Q20 37 39 65T76 89T105 72" fill="none" stroke="#d3f5ff" strokeDasharray="3 4"/>
    <path d="M10 0V100M30 0V100M50 0V100M70 0V100M90 0V100M0 10H100M0 30H100M0 50H100M0 70H100M0 90H100" stroke="#fff" strokeWidth="2"/>
    <polyline points={line} stroke="#116963" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    {glow&&<polyline points={point(trail[trail.length-1])+" "+point(glow)} stroke="#ef9d20" strokeWidth="2" strokeDasharray="2 2"/>}
  </svg>;
}

export function TreasureStage({entry,onNext,onPuzzle}:{entry:number;onNext:(stage:number)=>void;onPuzzle:()=>void}){
  const [s,move]=useReducer(advance,entry,startStage);
  const [guess,choose]=useState<number>();
  const [tip,setTip]=useState(0);
  const title=useRef<HTMLHeadingElement>(null);
  const next=useRef<HTMLButtonElement>(null);
  const {stage,step,position,scale,done}=s;
  useEffect(()=>{ if(done) earn(stage); },[done,stage]);
  const words=script[stage];
  const dist=meters(scale,1);
  const reveal=(stage===2&&step>=3)||(stage===3&&step>=1)||(stage===4&&s.compared);
  const trail=stage===2?[station[2],...stops.slice(0,step)]:
    stage===3?[station[3],{x:2,y:3},{x:1,y:2}].slice(0,step+1):[station[4],position];
  useLayoutEffect(()=>{
    (done?next:title).current?.focus({preventScroll:true});
  },[done,stage]);
  useEffect(()=>{
    if(!s.hint)return;
    const timer=setTimeout(()=>setTip(s.attempt),850);
    return ()=>clearTimeout(timer);
  },[s.hint,s.attempt]);
  return <section className="hunt" data-hunt={stage} onKeyDown={e=>{
    if(e.key==="Escape"){
      const details=e.currentTarget.querySelector("details");
      if(details?.open){details.open=false;details.querySelector("summary")?.focus();}
      else title.current?.focus();
    }
  }}>
    <div className="hunt-map">
      <h2 ref={title} tabIndex={-1}><span>{stage}</span> {memo[stage]}</h2>
      {stage===2&&<div className="map-note">{stops.map((stop,i)=>
        <span key={stop.name} aria-current={step===i?"step":undefined} className={i<step?"passed":""}><Sign index={i}/></span>)}</div>}
      <div className="map-grid">
        <Terrain trail={trail} glow={stage===2?stops[step]:undefined}/>
        <span className="north" key={s.attempt} data-wrong={!!s.hint}>N</span>
        <span className="station" style={grid(station[stage])}>駅</span>
        {stage===2&&stops.map((v,i)=>
          <span key={i} style={grid(v)} className={i<step?"visited":"stop-sign"}>
            <StopPicture index={i} visible={i<step}/>
            {i>=step&&<button aria-label={v.name} data-stop={i} onClick={()=>move({stop:i})}><Sign index={i}/></button>}
          </span>)}
        {stage===3&&<>
          {trail.slice(1).map((p,i)=><span className="tracks" key={i} style={grid(p)}>👣</span>)}
          {!done&&compass.filter(d=>step||!d.dx||!d.dy).map(d=>
            <button key={d.label} className="way" style={grid({x:position.x+d.dx,y:position.y+d.dy})}
              data-way={d.label} onClick={()=>move({direction:d.label})}>{d.label}</button>)}
        </>}
        {stage===4&&<>
          <div className="cm-arrow">1cm</div>
          {s.distance>0&&<span className="tracks" style={grid(position)}>👣</span>}
        </>}
      </div>
    </div>
    <div className="hunt-panel">
      {stage===4&&!done&&<>
        <div className="scale-buttons">{scales.map(n=>
          <button className={s.solved.includes(scale)&&n!==scale?"next-scale":""} key={n} data-scale={n} aria-pressed={n===scale} onClick={()=>move({scale:n})}>
          {scaleNames[n]}{s.solved.includes(n)?" ✓":""}</button>)}</div>
        <div className="measure">
          <div className="meter-label"><b>{dist}m</b><span>25mプール{dist/25}個ぶん</span></div>
          <div className="ruler"><div className="meter-fill" style={{width:dist/500*100+"%"}}/>
            {Array.from({length:20},(_,i)=><i key={i}/>)}</div>
          <div className="ticks"><span>0</span><span>250m</span><span>500m</span></div>
        </div>
        <div className="lengths">{lengths.map(cm=><button key={cm} data-cm={cm}
          aria-pressed={position.x===cm} onClick={()=>move({cm})}>{cm}cm</button>)}</div>
      </>}
      <div className="discovery" role="status">
        {s.feedback&&!done&&<div key={s.attempt} className="hint" aria-hidden={stage===2 ? true : undefined}>{s.distance>0&&s.distance!==500? s.distance+"m ":""}{s.hint&&tip===s.attempt?s.hint:s.feedback}</div>}
        {reveal&&<div className="badge">{words.badge}{stage===4&&<b>{twice}</b>}</div>}
      </div>
      {!done&&<div className="forecast">
        <p>{words.question}</p>
        <div>{words.choices.map((option,i)=><button key={i} aria-pressed={guess===i} onClick={()=>choose(i)}>{option}</button>)}</div>
      </div>}
      {done&&<article className="learned">
        <h3>わかった！</h3><p>{words.meaning}</p>
        <details><summary aria-label="理由">？</summary>{words.why.map(v=><p key={v}>{v}</p>)}</details>
        <p>{words.outside}</p>
        <div className="stage-exits"><button className="continue-play" ref={next} onClick={()=>onNext(stage+1)}>
          {stage===4?"地形と産業 →":memo[stage===2?3:4]+" →"}</button>
        {stage===4&&<button onClick={()=>onPuzzle()}>全国パズル</button>}</div>
      </article>}
    </div>
  </section>;
}
