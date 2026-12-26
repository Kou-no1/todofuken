import { IndustryStage } from "./IndustryStage";
import { earn } from "../../utils/treasureProgress";
import treasure from "../../data/treasureArt.json";
import { TreasureStage } from "./TreasureStage";
import { getRegionColor } from "../../data/regionColors";
import { getDragGhostLayerCenter } from "../../utils/dragGhost";
import { isClientPointInPath, VERTICAL_SNAP_SAMPLE_PX } from "../../utils/shapeHitTest";
import { levels, type StartLevel, stageRequest } from "../../utils/startScreen";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { prefectureById, prefectures } from "../../data/prefectures";
import { mediaFor, mediaUrl } from "../../data/journeyMedia";
import { detectSavedLearning } from "../../utils/learningBackup";
import { ONBOARDING_SEEN_KEY, directionToTarget } from "../../utils/startScreen";
import { readStoredValue, writeStoredValue } from "../../utils/storage";
import { playTone, getStoredSoundSetting, SOUND_STORAGE_KEY } from "./PrefecturePuzzleMode";
import "../../styles/start.css";

const pair = [
  {id:"hokkaido", place:"十勝の酪農", art:treasure.scenes[0]},
  {id:"gunma", place:"嬬恋のキャベツ畑", art:treasure.scenes[1]}
];
const predictions = ["名前だけ", "山や川・産業の絵", "何も出ない"];
const predictionReady = pair.every(item=>mediaFor(item.art)?.status==="approved");
function Prediction() {
  const [guess,setGuess] = useState<number>();
  return <div className="prediction" role="group" aria-label="予想">
          <p>はめた土地から、何が出てくる？</p>
          {predictions.map((text,i)=><button key={text} aria-pressed={guess===i} onClick={()=>setGuess(i)}>{text}</button>)}
        </div>;
}

const colors = ["#7cc79d","#a3d880","#69c6bc","#f6cc6e","#9acb85","#77bccd"];
const regions = [...new Set(prefectures.map(p=>p.regionId))];

function Scene({index}:{index:number}) {
  const item = pair[index];
  const image = mediaFor(item.art)!;
  const [broken,setBroken] = useState(false);
  return <figure className="local-scene">
    {!broken && <img alt={image.alt} src={mediaUrl(image.detail.path)} onError={()=>setBroken(true)}/>}
    <figcaption>イメージ　{prefectureById.get(item.id)!.name}・{item.place}</figcaption>
  </figure>;
}

type Props = { onMore:()=>void; onTeacher:()=>void; onResume:(openStage:(stage:number)=>void)=>void; onPuzzle:(mode?:StartLevel)=>void };

export function StartScreen({onMore,onTeacher,onResume,onPuzzle}:Props) {
  const [entry,setEntry] = useState(()=>stageRequest(location.search)??1);
  const [saved] = useState(()=>detectSavedLearning());
  const [sound,setSound] = useState(getStoredSoundSetting);
  const [index,setIndex] = useState(0);
  const [placed,setPlaced] = useState(false);
  const [selected,setSelected] = useState(false);
  const [retry,setRetry] = useState(false);
  const [firstVisit] = useState(()=>readStoredValue(ONBOARDING_SEEN_KEY)!=="1");
  const [showHand,setShowHand] = useState(firstVisit);
  const [hint,setHint] = useState<ReturnType<typeof directionToTarget>>();
  const [arrow,setArrow] = useState<{x:number;y:number;tx:number;ty:number}>();
  useEffect(()=>{
    if(!arrow) return;
    const timer = window.setTimeout(()=>setArrow(undefined),1000);
    return ()=>window.clearTimeout(timer);
  },[arrow]);
  const [moving,setMoving] = useState(false);
  const piece = useRef<HTMLButtonElement>(null);
  const target = useRef<HTMLButtonElement>(null);
  const outline = useRef<SVGPathElement>(null);
  const ghost = useRef<SVGSVGElement>(null);
  const pointer = useRef<{id:number;x:number;y:number}|null>(null);
  const locked = useRef(false);
  const item = pair[index];
  const pref = prefectureById.get(item.id)!;
  const box = pref.bbox;
  const color = getRegionColor(pref.regionId);
  const resume = saved==="has" && index===0 && !placed;
  const [offset,setOffset] = useState({x:0,y:0});

  useLayoutEffect(()=>{
    if(placed || entry!==1) return;
    const button = piece.current!, goal = target.current!;
    const align = () => {
      const scale=outline.current?.getScreenCTM()?.a;
      if(scale) button.style.setProperty("--map-piece-width", (box.width+10)*scale+"px");
      const a=button.getBoundingClientRect(), b=goal.getBoundingClientRect();
      setOffset({x:b.left+b.width/2-a.left-a.width/2,y:b.top+b.height/2-a.top-a.height/2});
    };
    const observer=new ResizeObserver(align);
    observer.observe(button);observer.observe(goal);observer.observe(outline.current!.ownerSVGElement!);observer.observe(document.body);
    align();
    return ()=>observer.disconnect();
  },[placed,index,resume,entry,box.width]);

  function success(){
    if(locked.current) return;
    locked.current=true;
    if(index===0 && readStoredValue(ONBOARDING_SEEN_KEY)!=="1") writeStoredValue(ONBOARDING_SEEN_KEY,"1");
    setArrow(undefined);
    setHint(undefined);
    if(index===1) earn(1);
    setPlaced(true);
    setSelected(false);
    if(sound) playTone("correct",true);
  }

  function endDrag(){
    pointer.current=null;
    setMoving(false);
    ghost.current?.setAttribute("visibility","hidden");
  }

  function cancel(){
    endDrag();
    setSelected(false);
    piece.current?.focus();
  }

  function miss(x:number,y:number) {
    const rect=target.current!.getBoundingClientRect();
    const tx=rect.left+rect.width/2, ty=rect.top+rect.height/2;
    setHint(directionToTarget(tx-x,ty-y));
    setArrow({x,y,tx,ty});
    setRetry(true);
    setSelected(true);
  }

  // Render the map path in the same screen coordinates as its outline. Re-read
  // the matrix on every move and release, including after zoom or rotation.
  function project(e:React.PointerEvent<HTMLButtonElement>){
    const path=outline.current!, matrix=path.getScreenCTM();
    if(!matrix) return false;
    const goal=new DOMPoint(pref.centroid.x,pref.centroid.y).matrixTransform(matrix);
    const center=getDragGhostLayerCenter(e);
    const hit=(point:{x:number;y:number})=>
      Math.hypot(point.x-goal.x,point.y-goal.y)<=VERTICAL_SNAP_SAMPLE_PX ||
      isClientPointInPath(path,point);
    const snap=hit(center) || (e.pointerType==="touch" && hit({x:e.clientX,y:e.clientY}));
    const dx=snap?0:center.x-goal.x, dy=snap?0:center.y-goal.y;
    ghost.current!.firstElementChild!.setAttribute("transform",
      `matrix(${matrix.a} ${matrix.b} ${matrix.c} ${matrix.d} ${matrix.e+dx} ${matrix.f+dy})`);
    ghost.current!.setAttribute("visibility","visible");
    return snap;
  }

  return <main className="first-map" onKeyDown={event=>{if(event.key==="Escape" && (pointer.current || selected)) cancel();}}>
    {arrow && <svg aria-hidden="true" className="miss-arrow">
      <defs><marker id="miss-tip" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
        <path d="M0 0 L4 2.5 L0 5 Z" fill="#823719"/>
      </marker></defs>
      <line x1={arrow.x} y1={arrow.y} x2={arrow.tx} y2={arrow.ty}
        stroke="#823719" strokeWidth="4" strokeDasharray="3 7" strokeLinecap="round" markerEnd="url(#miss-tip)"/>
    </svg>}
    <header className="first-bar">
      <span className="seed-mark" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 40 40"><path d="M20 34Q20 19 7 13M20 33Q20 19 32 8" fill="none" stroke="#137468" strokeWidth="4"/><path fill="#46a976" d="M20 23Q1 26 2 8Q20 8 20 23"/><path fill="#9bc638" d="M21 18Q20 1 38 2Q38 18 21 18"/></svg><b>まなびたね</b></span>
      <button className="start-more" onClick={onMore}>もっと遊ぶ</button>
      <button className="start-sound" aria-pressed={sound} onClick={()=>{
        writeStoredValue(SOUND_STORAGE_KEY,sound?"off":"on");setSound(!sound);
        if(!sound) playTone("correct",true);
      }}>音 <span aria-hidden="true">{sound?"ON":"OFF"}</span></button>
      <button onClick={onTeacher}>先生・保護者</button>
    </header>
    {entry===5?<IndustryStage onPuzzle={onPuzzle}/>:entry!==1?<TreasureStage key={entry} entry={entry} onNext={setEntry} onPuzzle={onPuzzle}/>:<div className="first-stage">
      <div className="start-copy"><h1>地図をよむと、<br/>見えないけしきが見えてくる。</h1></div>
      {!placed && <section className="piece-dock loose" style={{"--piece-fill":color.main,"--piece-edge":color.ink} as React.CSSProperties}>
        {resume && <button className="continue-play" onClick={()=>onResume(setEntry)}>つづきから</button>}
        <strong aria-live="polite">{hint ? `もう少し ${hint}！` : index===0 && "1つ はめてみよう"}</strong>
        <button ref={piece} key={item.id} className="first-piece" data-pref={item.id} data-moving={moving} aria-pressed={selected}
          autoFocus={index===1} aria-label={pref.name} onClick={e=>{if(e.detail===0){setShowHand(false);setSelected(true);target.current?.focus();}}}
          onPointerDown={e=>{
            if(!e.isPrimary||e.button!==0||locked.current)return;
            setShowHand(false);
            pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY};
            e.currentTarget.setPointerCapture(e.pointerId);
            if(e.pointerType==="touch") e.currentTarget.focus({preventScroll:true});
          }}
          onPointerMove={e=>{
            const start=pointer.current;
            if(start?.id!==e.pointerId)return;
            if(!moving && Math.hypot(e.clientX-start.x,e.clientY-start.y)<8)return;
            setMoving(true);
            project(e);
          }}
          onPointerCancel={cancel} onLostPointerCapture={endDrag}
          onPointerUp={e=>{
            const start=pointer.current;
            if(start?.id!==e.pointerId)return;
            const tap=!moving && Math.hypot(e.clientX-start.x,e.clientY-start.y)<8;
            const hit=!tap && project(e);
            endDrag();
            if(tap){setSelected(true);return;}
            if(hit)success();
            else miss(e.clientX,e.clientY);
          }}>
          <svg viewBox={`${box.x-5} ${box.y-5} ${box.width+10} ${box.height+10}`} aria-hidden="true"><path d={pref.path}/></svg>
          <span>{pref.name}</span>
          {index===0 && showHand && !selected && !moving && <span className="map-hand" aria-hidden="true" style={{"--dx":offset.x+"px","--dy":offset.y+"px"} as React.CSSProperties}>
            <svg viewBox="0 0 56 64"><path d="M15 37V10a5 5 0 0 1 10 0v15c1-8 11-7 11 1 2-6 10-4 10 3 5-3 9 2 8 9l-4 17-27 5L5 40c-6-8 0-13 10-3Z" fill="white" stroke="#163d55" strokeWidth="3" strokeLinejoin="round"/></svg>
          </span>}
        </button>
        <svg className="piece-ghost" ref={ghost} visibility="hidden" aria-hidden="true"><path d={pref.path}/></svg>
        {predictionReady && firstVisit && !resume && index===0 && <Prediction/>}
        {index===0 && <div role="group" aria-label="全国パズル" className="play-levels">
          {levels.map(({mode,label})=><button key={mode} onClick={()=>onPuzzle(mode)}>{label}</button>)}
        </div>}
      </section>}
      <div className="sea-chart">
        <svg className="islands" viewBox="0 0 1160 960" aria-hidden="true">
          <defs><pattern id="ripples" width="130" height="90" patternUnits="userSpaceOnUse"><path d="M10 20q10 9 20 0q10 9 20 0" fill="none" stroke="#fff" strokeWidth="4" opacity=".58"/></pattern></defs>
          <rect width="1160" height="960" fill="url(#ripples)"/>
          <text x="145" y="82" fill="#18556a" fontWeight="bold" fontSize="48" textAnchor="middle">北</text>
          <g transform="translate(145 166)" fill="#327c90"><circle r="66" fill="#fff" opacity=".68"/><path d="M0-60 16-14 57 0 16 14 0 60-16 14-57 0-16-14Z"/><path fill="#f47149" d="M0-60 16 0H-16Z"/><circle r="7" fill="white"/></g>
          <g stroke="white" strokeWidth="3" strokeLinejoin="round">
            {prefectures.filter(p=>p.id!==item.id).map(p=><path key={p.id} d={p.path} fill={colors[regions.indexOf(p.regionId)]}/>)}
          </g>
          <path onClick={()=>{if(selected&&!placed)success();}} ref={outline} d={pref.path} fill={placed?color.main:"#fff7d9"} stroke={color.ink} strokeWidth="2.4" strokeDasharray={placed?"none":"6 3"} vectorEffect="non-scaling-stroke"/>
        </svg>
        {!placed && <button ref={target} className="first-target" aria-label={pref.name+"の場所"} style={{left:pref.centroid.x/11.6+"%",top:pref.centroid.y/9.6+"%"}}
          onClick={()=>{if(selected)success();else piece.current?.focus();}}/>}
        {placed && <div className="revealed" role="status">{index===1 && <Scene key="first" index={0}/>}<Scene key={index} index={index}/></div>}
      </div>
      {placed && <section className="piece-dock reveal-copy">
        <strong role="status">{retry?"ここだったね！":"ぴったり！"}</strong>
        {index===0 ? <button className="continue-play" autoFocus onClick={()=>{
          setIndex(1);setPlaced(false);setRetry(false);locked.current=false;
        }}>群馬県 →</button> : <>
          <h2>場所によって けしきがちがう！</h2>
          <h3>わかった！</h3>
          <p>場所がちがうと、山や川、さかんな仕事もちがう。</p>
          <details><summary aria-label="理由">？</summary>
            <p>日本は、北と南、海と山で、くらし方がちがう。</p>
            <p>地図のどこにあるかを見ると、その土地のとくちょうが見えてくる。</p>
            <p>地図をしらべて答えると、産業カードが集まるよ。</p>
          </details>
          <p>自分の住んでいる県が、日本のどのあたりにあるか地図でさがそう。</p>
          <div className="stage-exits"><button className="continue-play" onClick={()=>setEntry(2)}>宝のメモ →</button>
            <button onClick={()=>onPuzzle()}>全国パズル</button></div>
        </>}
      </section>}
    </div>}
  </main>;
}
