export type CurriculumSelection = {stageId:string;unitId:string};
export type CurriculumProps = {
 selection: CurriculumSelection;
 onSelect: (next: CurriculumSelection) => void;
 onFree: () => void;
};
import {curriculumPaths,CURRICULUM_SOURCE,type LearningRoute,type PathPreview} from "../../data/curriculumPaths";
import {prefectures,JAPAN_BBOX,prefectureById} from "../../data/prefectures";
import {getRegionColor} from "../../data/regionColors";
import {JourneyArt} from "./JourneyArt";
function Preview({kind}:{kind:PathPreview}){
 if(kind==="landmark"||kind==="food")return <span className="curriculum-preview curriculum-art" aria-hidden="true"><JourneyArt id={kind==="landmark"?"landmark-gunma-tomioka":"food-hokkaido"} variant="thumb" caption={false}/><span>{kind==="landmark"?"名所・文化":"食と地域"}</span></span>;
 if(kind==="compare"||kind==="industry")return <span className="curriculum-preview curriculum-chart" aria-hidden="true"><span>地域 A<i style={{width:"72%"}}/></span><span>地域 B<i style={{width:"45%"}}/></span><small>比較のイメージ</small></span>;
 if(kind==="test")return <span className="curriculum-preview curriculum-mini" aria-hidden="true"><b>どこの県？</b><span>□ A　□ B　□ C</span></span>;
 if(kind==="compass")return <span className="curriculum-preview curriculum-mini" aria-hidden="true"><b>↑ 北</b><span>西 ← ＋ → 東</span><span>↓ 南　1マス = 1 cm</span></span>;
 if(kind==="paper")return <span className="curriculum-preview curriculum-mini" aria-hidden="true"><b>地図を読もう</b><span>①　＿＿＿＿＿</span><span>②　＿＿＿＿＿</span></span>;
 if(kind==="capital"){const p=prefectureById.get("gunma")!;return <span className="curriculum-preview curriculum-capital" aria-hidden="true"><svg viewBox={`${p.bbox.x-8} ${p.bbox.y-8} ${p.bbox.width+16} ${p.bbox.height+16}`}><path d={p.path} fill="#d5e8ed" stroke="#3c6377" strokeWidth="1" vectorEffect="non-scaling-stroke"/></svg><span>群馬県<br/><b>前橋市</b></span></span>;}
 return <span className="curriculum-preview" aria-hidden="true"><svg viewBox={`${JAPAN_BBOX.x-10} ${JAPAN_BBOX.y-10} ${JAPAN_BBOX.width+20} ${JAPAN_BBOX.height+20}`}>{prefectures.map(p=><path key={p.id} d={p.path} fill={getRegionColor(p.regionId).main} stroke="#315e74" strokeWidth=".7" vectorEffect="non-scaling-stroke"/>)}</svg></span>;
}
export function CurriculumNavigator({onStart,onFree,selection,onSelect}:CurriculumProps & {onStart:(view:LearningRoute)=>void}){
 const stage = selection.stageId;
 const current=curriculumPaths.find(s=>s.id===stage)??curriculumPaths[1];
 return <section className="curriculum-navigator" aria-labelledby="curriculum-heading">
  <div className="curriculum-heading"><div><p className="flagship-eyebrow">YOUR LEARNING MAP</p><h2 id="curriculum-heading">学年・単元から学ぶ</h2></div><button type="button" className="curriculum-free" onClick={onFree}>自由に選ぶ ↓</button></div>
  <p>学年や学びたいことを選んで、すぐに始めよう。</p>
  <div className="curriculum-stages" role="group" aria-label="学年・学習目的">{curriculumPaths.map(s=><button type="button" key={s.id} data-stage={s.id} aria-pressed={stage===s.id} onClick={()=>onSelect({stageId:s.id,unitId:""})}>{s.label}</button>)}</div>
  <p className="curriculum-description" aria-live="polite">{current.description}</p>
  <div className="curriculum-units">{current.units.map(u=><button key={u.id} type="button" data-unit={u.id} data-curriculum-route={u.view} aria-pressed={selection.unitId===u.id} onClick={()=>{onSelect({stageId:stage,unitId:u.id});onStart(u.view);}}><Preview kind={u.preview}/><span className="curriculum-unit-tag">{u.scope==="core"?"単元の関連学習":"発展・自由学習"}</span><strong>{u.label}</strong><small>{u.goal}</small><span className="curriculum-action">{u.action} →</span></button>)}</div>
  <details className="curriculum-source"><summary>保護者・先生へ：学年の目安と資料</summary><p>このアプリに収録している内容を、社会科の学習内容に対応付けた案内です。教科書の単元名・順番とは異なる場合があります。学習指導要領の全範囲を網羅していません。学年選択はこの画面だけで保持し、名前や学年を保存・送信しません。</p><ul>{current.units.map(u=><li key={u.id}>{u.label}：{u.reference}</li>)}</ul><a href={CURRICULUM_SOURCE.url} target="_blank" rel="noopener noreferrer">{CURRICULUM_SOURCE.title}</a>（{CURRICULUM_SOURCE.checkedAt}確認）<p><a href="https://www.gsi.go.jp/CHIRIKYOUIKU/shien.html" target="_blank" rel="noopener noreferrer">国土地理院 地理教育支援コンテンツ（方位・距離と縮尺）</a></p></details>
 </section>;
}
