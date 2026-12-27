import {prefectures} from "../../data/prefectures";
import {projectCapital} from "../../data/capitalMapPoints";
import {candidateSites, sites, tasks, type Layer, type TaskId} from "../../data/inquiry";

// One viewport per exercise, including the return from a wrong answer.
const maps = {
  cabbage: {box:[673,377,75,61], symbols:[[-9,7],[10,-5],[-6,-11]], labels:[[82,83],[18,83],[82,24]]},
  apply: {box:[660,393,78,55], symbols:[[7,-6],[-7,6]], labels:[[16,80],[84,34]]},
  dairy: {box:[801,90,146,96], symbols:[[-1,12],[1,-12]], labels:[[83,77],[17,29]]}
};
const outlines=prefectures.map(p=><path key={p.id} d={p.path}/>);
const gunma=prefectures.find(p=>p.id==="gunma")!;
const land:Record<string,string>={tsumagoi:"畑",maebashi:"市街地",forest:"森",nobeyama:"畑",central:"畑",foothill:"牧草地",obihiro:"畑"};
const terrain:Record<string,string>={tsumagoi:"高原",maebashi:"平野",forest:"山",nobeyama:"高原",central:"平野",foothill:"山のふもと",obihiro:"平野"};

function SymbolArt({kind}:{kind:string}){
  return <svg viewBox="0 0 48 30" aria-hidden="true">
    {kind==="畑"?<g><path fill="#b58146" d="M0 28 12 5H36L48 28Z"/><path stroke="#bee772" strokeWidth="4" d="M4 27 15 6M17 27 21 6M31 27 27 6M44 27 33 6"/></g>
    :kind==="森"?<path fill="#14644b" d="M2 26 11 7 20 26M13 28 24 1 35 28M28 26 38 6 47 26"/>
    :kind==="牧草地"?<path fill="#519638" d="M4 28Q6 21 1 12L13 21 11 5 22 20 27 1 29 20 42 7 38 21 47 15 42 28Z"/>
    :kind==="市街地"?<g fill="#586780"><path d="M3 28V10H14V28M17 28V2H31V28M34 28V14H45V28"/><path stroke="#fff3bb" strokeWidth="3" strokeDasharray="3 3" d="M7 16H14M21 9H29M21 16H29M37 20H44"/></g>
    :kind==="平野"?<g><path fill="#abd37a" d="M0 12H48V28H0Z"/><path fill="#4597c4" d="M15 12Q35 17 23 20T35 28H20Q4 24 18 20T11 12"/></g>
    :kind==="気温"?<g stroke="#235372" strokeWidth="2"><rect x="20" y="2" width="8" height="20" rx="4" fill="white"/><circle cx="24" cy="22" r="6" fill="#ef8656"/><path stroke="#ef8656" strokeWidth="4" d="M24 10V23"/></g>
    :<g><path fill="#326b64" d="M0 27 14 2 25 19 35 6 48 27Z"/><path fill="#94c65f" d={kind==="高原"?"M0 29 9 16H39L48 29Z":kind==="山のふもと"?"M0 12 30 23H48V29H0Z":"M0 29 25 11 48 29Z"}/></g>}
  </svg>;
}

function LayerMark({id,layer,height}:{id:string;layer:Layer;height?:string}){
  if(layer==="height"){
    if(!height)return null;
    const high=parseInt(height.replace(",",""),10)>=1000;
    return <span className={high?"high-site":"low-site"}>{high?"高":"低"}</span>;
  }
  const kind=layer==="land"?land[id]:layer==="terrain"?terrain[id]:"気温";
  return <SymbolArt kind={kind}/>;
}

function JapanInset(){
  return <svg className="japan-inset" viewBox="0 0 1100 950" aria-hidden="true">
    <g fill="#8aba9f">{outlines}</g>
    {["obihiro","tsumagoi"].map(id=>{
      const {x,y}=projectCapital(sites[id]);
      return <g key={id}><circle cx={x} cy={y} r="34" fill="#af451f"/>
        <text x={x-52} y={y+44} textAnchor="end" fontSize="134" fontWeight="bold" fill="#143e51">{id==="obihiro"?"帯広":"群馬"}</text></g>;
    })}
  </svg>;
}

type Props={crop?:React.ReactNode;task:TaskId;layer?:Layer;active:string|null;choose:(id:string)=>void};
export function InquiryMap({crop,task,layer,active,choose}:Props){
  const {box,labels,symbols}=maps[task], [x,y,w,h]=box;
  const {points,places}=tasks[task];
  const pins=places.map(({id},index)=>{
    const point=points.find(p=>p.id===(id==="central"?id:candidateSites[id]??id))!;
    const pos=projectCapital(sites[candidateSites[id]??id]);
    const [lx,ly]=labels[index];
    const [dx,dy]=symbols[index];
    return {point,dx,dy,id:layer?point.id:id,letter:"ABC"[index],lx,ly,px:100*(pos.x-x)/w,py:100*(pos.y-y)/h};
  });
  return <div className={"site-map"+(layer?"":" site-quiz")} role="group" aria-label={layer?"調べる地図":"候補地"}>
    {task==="cabbage"&&<div className="country-panel">
      <JapanInset/>
      {layer?<button className="compare-site" data-point="obihiro" aria-pressed={active==="obihiro"} onClick={()=>choose("obihiro")}>
        {active==="obihiro"&&layer==="temperature"?points.find(p=>p.id==="obihiro")?.facts.temperature:<LayerMark id="obihiro" layer={layer} height={points.find(p=>p.id==="obihiro")?.facts.height}/>}<span>北海道・帯広</span>
      </button>:<span className="compare-caption">北海道・帯広</span>}
    </div>}
    <div className="local-panel">
    <svg aria-hidden="true" viewBox={box.join(" ")} preserveAspectRatio="none">
      <g fill="#f6f4d9" stroke="#75a899" strokeWidth={w/520}>{outlines}</g>
      {task==="cabbage"&&<path d={gunma.path} fill="#d1e6d9" stroke="#366c62" strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>}
    </svg>
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
      {pins.map(p=><line key={p.id} x1={p.px} y1={p.py} x2={p.lx} y2={p.ly} stroke="#174959" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>)}
    </svg>
    <div className="site-caption">{task==="cabbage"&&<strong>群馬　</strong>}↑ 北　イメージ</div>
    {layer==="height"&&<div className="height-key"><span className="low-site">低い</span><span className="high-site">高い</span></div>}
    {pins.map(({point,id,letter,lx,ly,px,py,dx,dy})=><div key={letter} data-site={point.id}>
      <i style={{left:px+"%",top:py+"%"}} className={active===id?"marked":""}/>
      {layer&&point.facts[layer]&&<span className="map-sign" style={{left:(px+dx)+"%",top:(py+dy)+"%"}} aria-hidden="true">
        <LayerMark id={point.id} layer={layer} height={point.facts.height}/>
      </span>}
      <button data-point={layer?id:undefined} data-place={layer?undefined:id} aria-pressed={active===id}
        style={{left:lx+"%",top:ly+"%"}} onClick={()=>choose(id)}>
        {!layer&&active===id&&crop}<b>{letter}</b>
        {layer&&<span>{task==="dairy"?point.name.slice(3):point.name}</span>}
        {active===id&&layer==="temperature"&&<strong>{point.facts.temperature}</strong>}
      </button>
    </div>)}
    </div>
  </div>;
}
