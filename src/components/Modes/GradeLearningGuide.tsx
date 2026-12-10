import {useRef,useState} from "react";
import {gradeBands,gradeById,unitsForGrade,ROUTE_CURRICULUM,type RouteUnit,type GradeBand,type RouteTarget} from "../../data/learningRoutes";
import {emptyRoutePreference,loadRoutePreference,selectRouteGrade,openRouteUnit,saveRoutePreference,recommendedUnit,nextRouteUnit,type RoutePreference} from "../../utils/learningRoutePrefs";
import {loadAtlasProgress} from "../../utils/atlasProgress";
import {loadLearningProgress} from "../../utils/learningProgress";
import {loadCapitalMapRecord} from "../../utils/capitalMapMission";
import {readFeatureProgress} from "../../utils/learningBackup";
import {loadGeoProgress,scopeGeoQuestions} from "../../utils/geographyTest";
import {mapFeatures} from "../../data/landIndustryMap";
import {journeyCounts} from "../../utils/journeyMission";
import {prefectures,prefectureById,JAPAN_BBOX} from "../../data/prefectures";
import {JourneyArt} from "./JourneyArt";
import "../../styles/grade-learning-guide.css";
type Props={onLaunch:(target:RouteTarget)=>void;onFree:()=>void;disabled:boolean};
function Ruby({word,reading}:{word:string;reading:string}){return <ruby>{word}<rt>{reading}</rt></ruby>;}
function Visual({kind}:{kind:RouteUnit["visual"]}){
 if(kind.startsWith("art-"))return <span className="grade-unit-visual art" aria-hidden="true"><JourneyArt id={kind==="art-food"?"food-gunma":kind==="art-melon"?"specialty-hokkaido":"landmark-gunma-tomioka"} variant="thumb" caption={false}/></span>;
 if(kind==="map"||kind==="puzzle"||kind==="terrain"||kind==="capital"){
  const p=prefectureById.get("gunma")!;
  return <span className={"grade-unit-visual map "+kind} aria-hidden="true"><svg viewBox={kind==="puzzle"?[p.bbox.x-8,p.bbox.y-8,p.bbox.width+16,p.bbox.height+16].join(" "):[JAPAN_BBOX.x-20,JAPAN_BBOX.y-20,JAPAN_BBOX.width+40,JAPAN_BBOX.height+40].join(" ")}>
   {kind==="puzzle"?<path d={p.path} fill="#e7ae56" stroke="#765126" vectorEffect="non-scaling-stroke"/>:prefectures.map(r=><path key={r.id} d={r.path} fill={r.regionId==="kanto"?"#e4b561":"#78adad"} stroke="#255463" strokeWidth=".7" vectorEffect="non-scaling-stroke"/>)}
  </svg>{kind==="capital"&&<span className="grade-visual-tag">市</span>}{kind==="terrain"&&<span className="grade-visual-tag">山・川</span>}</span>;
 }
 return <span className={"grade-unit-visual "+kind} aria-hidden="true">{kind==="bars"?<span className="grade-bars"><i/><i/><i/></span>:kind==="writing"?<span className="grade-writing">県</span>:<span className="grade-quiz-mini"><b>?</b><i>A</i><i>B</i></span>}</span>;
}
function progressText(u:RouteUnit){
 if(u.progress==="atlas")return "図鑑で見た県 "+loadAtlasProgress().visited.length+"/47";
 if(u.progress==="puzzle")return "パズルを練習した県 "+Object.keys(loadLearningProgress()).length+"/47";
 if(u.progress==="capital"){const p=loadCapitalMapRecord();return "位置ピンの正解済み "+p.pin.length+"/47";}
 if(u.progress==="journey")return "獲得スタンプ "+journeyCounts(loadAtlasProgress().solved).total+"/141";
 if(u.progress==="feature"){
  const k=u.target.kind==="atlas"?u.target.options?.featureKind:undefined;
  const pool=mapFeatures.filter(r=>!k||r.kind===k),solved=new Set(readFeatureProgress().solved);
  return "正解済み "+pool.filter(r=>solved.has(r.id)).length+"/"+pool.length+"題材";
 }
 if(u.progress==="geo"){
  const scope=u.target.kind==="atlas"?(u.target.options?.geoCategory??"all"):"all";
  const p=loadGeoProgress(),pool=scopeGeoQuestions(scope,"all",p),answered=pool.filter(q=>!!p.items[q.id]).length,wrong=pool.filter(q=>p.items[q.id]?.lastCorrect===false).length;
  return answered?"回答済み "+answered+"問・復習 "+wrong+"問":"まだ回答した記録はありません";
 }
 return "自由に調べる学習";
}
export function GradeLearningGuide({onLaunch,onFree,disabled}:Props){
 const [pref,setPref]=useState(loadRoutePreference);
 const [expanded,setExpanded]=useState(false);
 const [warning,setWarning]=useState("");
 const unitsRef=useRef<HTMLDivElement>(null);
 const grade=pref.grade?gradeById.get(pref.grade):undefined;
 const recommended=recommendedUnit(pref);
 const next=nextRouteUnit(pref);
 const units=pref.grade?unitsForGrade(pref.grade):[];
 const remember=(p:RoutePreference)=>{setPref(p);setWarning(saveRoutePreference(p)?"":"学年選択を保存できません。この画面ではそのまま学習できます。");};
 const choose=(id:GradeBand)=>{remember(selectRouteGrade(pref,id));setExpanded(false);};
 const launch=(u:RouteUnit)=>{if(disabled)return;const p=openRouteUnit(u.id);if(p)remember(p);onLaunch(u.target);};
 const free=()=>{onFree();};
 return <section className="grade-guide" aria-labelledby="grade-guide-title">
  <div className="grade-guide-heading"><div><p className="grade-eyebrow">YOUR LEARNING ROUTE</p><h2 id="grade-guide-title"><Ruby word="学年" reading="がくねん"/>からえらぼう</h2><p>いま学びたいことを選んでね。</p></div><button type="button" className="grade-free" onClick={free} disabled={disabled}>学年を選ばず<br/>自由に学ぶ ↓</button></div>
  <div className="grade-band-grid" aria-label="学年・学習段階">{gradeBands.map(g=><button type="button" key={g.id} data-grade={g.id} aria-pressed={pref.grade===g.id} disabled={disabled} onClick={()=>choose(g.id)}><span className="grade-marker" aria-hidden="true">{g.marker}</span><span><strong>{g.label}</strong><small>{g.short}</small></span>{pref.grade===g.id&&<span className="grade-selected" aria-hidden="true">✓</span>}</button>)}</div>
  {recommended&&grade&&<div className="grade-selected-panel" ref={unitsRef}>
   <div className="grade-selected-header"><strong>{grade.label}の学び</strong><span>{grade.description}</span><button type="button" onClick={()=>{remember(emptyRoutePreference());setExpanded(false);}} disabled={disabled}>学年選択を解除</button></div>
   <div className="grade-recommendation"><p>{pref.lastUnitId?"前回の単元から":"まずはここから"} <small>{pref.lastUnitId?"前回開いた単元":"選んだ学年の入門・基本"}</small></p>
    <button type="button" className="grade-primary-route" data-unit={recommended.id} disabled={disabled} onClick={()=>launch(recommended)}><Visual kind={recommended.visual}/><span><strong>{recommended.childTitle}</strong><small>{recommended.goal}</small><span className="grade-route-progress">{progressText(recommended)}</span><b>{pref.lastUnitId?"前回の単元を開く":"この学習を始める"} →</b></span></button>
   </div>
   {next&&<button type="button" className="grade-next" data-next-unit={next.id} onClick={()=>launch(next)} disabled={disabled}><span>次に学ぶ候補</span><strong>{next.childTitle} →</strong></button>}
   <button type="button" className="grade-units-toggle" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)} disabled={disabled}>{expanded?"単元一覧を閉じる":"学校で学んでいる単元・ほかの学習を選ぶ"} {expanded?"↑":"↓"}</button>
   {expanded&&<div className="grade-units" aria-label="学習単元">{units.map((u,i)=><button type="button" key={u.id} data-unit-card={u.id} disabled={disabled} onClick={()=>launch(u)}><Visual kind={u.visual}/><span><small>{i+1}. {u.stage}・{u.alignment==="verified"?"関連する学校の学習":"おすすめ・発展"}</small><strong>{u.childTitle}</strong><span>{u.unitTitle}</span><small>{u.goal}</small><span className="grade-route-progress">{progressText(u)}</span></span><b aria-hidden="true">→</b></button>)}</div>}
   <p className="grade-route-note">学年は目安です。どの学年の内容も自由に使えます。前回の単元は再び開けますが、途中の問題位置は保存しません。</p>
  </div>}
  {warning&&<p role="status" className="grade-route-warning">{warning}</p>}
  <details className="grade-sources"><summary>先生・保護者へ：学年と単元の目安</summary><p>小4の名称・位置、小5の地形・食料生産・工業、中学校の日本地理との関連を確認しました。県庁所在地の全暗記、観光名所、中学受験の復習は補助・発展学習を含みます。社会科の全単元を網羅するものではなく、学校・教科書によって学ぶ順序は異なります。学年・前回開いた単元のみ端末内に保存します。個人情報・学力診断・送信・強制登録はありません。</p><p>{Object.values(ROUTE_CURRICULUM).map(s=><span key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>（{s.checkedAt}確認）　</span>)}</p>{pref.grade&&<ul>{units.map(u=><li key={u.id}>{u.unitTitle}：{u.curriculumRef}（{u.alignment==="verified"?"関連確認済み":"おすすめ"}）</li>)}</ul>}</details>
 </section>;
}
