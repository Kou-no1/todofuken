import {useState} from "react";
import {prefectures,prefectureById,JAPAN_BBOX} from "../../data/prefectures";

const groups=[
 {letter:"A",ids:["yamanashi","shizuoka"],name:"富士山",answer:"山梨県・静岡県",hint:"富士山はこの2県の県境付近にある。",label:[850,520],color:"#b9dbe5",dash:"none"},
 {letter:"B",ids:["shiga"],name:"琵琶湖",answer:"滋賀県",hint:"琵琶湖は滋賀県にある湖。",label:[490,365],color:"#f4d9a2",dash:"5 3"},
 {letter:"C",ids:["aomori"],name:"津軽地方のりんごづくり",answer:"青森県",hint:"津軽地方は青森県の西側にある。",label:[930,252],color:"#cde1ce",dash:"2 2"}
] as const;
function SampleMap(){
 return <svg className="sample-map" role="img" aria-label="日本の都道府県地図。Aは富士山に関係する2県、Bは琵琶湖の県、Cは津軽地方のりんごづくりの県。地図帳と照合して答えを考える。" viewBox={`${JAPAN_BBOX.x-18} ${JAPAN_BBOX.y-18} ${JAPAN_BBOX.width+36} ${JAPAN_BBOX.height+36}`}>
  {prefectures.map(p=>{const group=groups.find(g=>(g.ids as readonly string[]).includes(p.id));return <path key={p.id} d={p.path} fill={group?.color??"#fff"} stroke={group?"#111":"#778591"} strokeWidth={group?2.4:0.75} strokeDasharray={group?.dash??"none"} vectorEffect="non-scaling-stroke"/>;})}
  {groups.map(g=><g key={g.letter}>{g.ids.map(id=>{const point=prefectureById.get(id)!.centroid;return <path key={id} d={`M ${g.label[0]} ${g.label[1]} L ${point.x} ${point.y}`} fill="none" stroke="#263e50" strokeWidth="2" vectorEffect="non-scaling-stroke"/>;})}<rect x={g.label[0]-22} y={g.label[1]-22} width={44} height={44} rx={6} fill="#fff" stroke="#172c3a" strokeWidth="2" vectorEffect="non-scaling-stroke"/><text x={g.label[0]} y={g.label[1]+13} textAnchor="middle" fill="#172c3a" fontSize="36" fontWeight="bold">{g.letter}</text></g>)}
 </svg>;
}
export function GeographyPrintSample(){
 const [answer,setAnswer]=useState(false);
 return <>
  <h3 id="print-sample-title" tabIndex={-1}>紙とデジタルの連動・無料見本</h3><p>地図帳やテーマ地図を見て考え、紙に書いてみよう。児童用と解答・指導用を別々に印刷できます。</p>
  <div className="atlas-options sample-print-controls" role="group" aria-label="印刷する用紙"><button type="button" aria-pressed={!answer} onClick={()=>setAnswer(false)}>児童用</button><button type="button" aria-pressed={answer} onClick={()=>setAnswer(true)}>解答・指導用</button></div>
  <div className="atlas-print-sample sample-visual-sheet" data-answer={answer?"yes":"no"}><p className="atlas-kicker">まなびたね 学習パックシリーズ / 無料見本 v0.3</p><h2>日本の特色 発見シート{answer?"（解答・指導用）":""}</h2>
   {!answer&&<p className="sample-name">年　　組　　名前：____________________</p>}
   <p className="sample-instruction">地図の A・B・C の県を地図帳で見つけよう。線は県を指していて、名所の正確な位置ではありません。</p>
   <SampleMap/>
   <div className="sample-prompts">{groups.map((g,i)=><div className="sample-prompt" key={g.letter}><strong>{i+1}. {g.letter}：{g.name}</strong><p>{g.ids.length===2?"関係する2つの県の名前は？":"どの県にある？"}</p>{answer?<p className="sample-answer">{g.answer} — {g.hint}</p>:<div className="atlas-write-line"/>}</div>)}</div>
   <p className="sample-reflection"><strong>4. 地形や自然とくらしの関係</strong>について、気づいたことを1つ書こう。</p>{answer?<p className="sample-answer">例：りんごづくりのように地域の自然を生かす仕事がある。理由や資料の根拠を自分の言葉で説明できればよい。<br/>指導のヒント：まず県の位置と隣接県を地図帳で確認し、次にテーマ地図の説明を読む。答えの速さではなく、資料を使って説明できたかを確かめる。</p>:<div className="atlas-write-line atlas-write-tall"/>}
   <p className="sample-foot">都道府県境界：既存の学習用簡略地図。関連資料はアプリの保護者・先生向け画面を参照。manabitane.jp</p>
  </div>
  <button type="button" className="atlas-primary" onClick={()=>window.print()}>無料見本を印刷</button>
 </>;
}
