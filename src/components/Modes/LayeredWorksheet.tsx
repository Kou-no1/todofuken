import {useEffect,useId,useRef,useState} from "react";
import {prefectures} from "../../data/prefectures";
import {projectCapital} from "../../data/capitalMapPoints";
import {mapFeatureKinds} from "../../data/landIndustryMap";
import {layerById,layerBand,layerRanges} from "../../data/layeredAtlas";
import {makeInquiryWorksheet,type InquiryWorksheet,type InquiryWorksheetInput} from "../../data/inquiryWorksheet";
import "../../styles/inquiry-worksheet.css";
const colors=["#edf4f7","#c6e1e8","#8abdcf","#437f9c","#184d70"];
const gray=["#fff","#ddd","#b4b4b4","#777","#333"];
const num=(n:number)=>n.toLocaleString("ja-JP");
function Locator({model,row,mono}:{model:InquiryWorksheet;row:InquiryWorksheet["rows"][number];mono:boolean}){
 const unique=useId().replace(/[^a-zA-Z0-9_-]/g,"");
 const bounds=row.bounds,margin=Math.max(18,Math.max(bounds.width,bounds.height)*.14);
 const radius=Math.max(4,Math.min(12,Math.max(bounds.width,bounds.height)/32));
 const selected=row.prefecture;
 const point=selected.centroid;
 const colorset=mono?gray:colors;
 return <svg className="inquiry-locator" viewBox={`${bounds.x-margin} ${bounds.y-margin} ${bounds.width+margin*2} ${bounds.height+margin*2}`} role="img" aria-label={selected.name+"の位置を太い輪郭と"+row.letter+"で示した地方の統計地図"}>
  <defs>{colorset.map((color,i)=><pattern key={i} id={unique+"band"+i} width={8} height={8} patternUnits="userSpaceOnUse"><rect width={8} height={8} fill={color}/>{mono&&i>0&&<path d={i%2===0?"M0 0 L8 8 M-4 4 L4 12 M4 -4 L12 4":"M0 8 L8 0 M-4 4 L4 -4 M4 12 L12 4"} stroke={i>=3?"#fff":"#555"} strokeWidth={i===4?1.6:.7}/>}</pattern>)}</defs>
  {prefectures.map(p=>{const inside=p.regionId===selected.regionId,band=layerBand(layerById.get(p.id)?.[model.metric.id]??null,model.max);return <path key={p.id} data-sheet-pref={p.id} d={p.path} fill={inside&&band!==null?`url(#${unique}band${band})`:"#f2f2f2"} stroke="#818181" strokeWidth={.6} vectorEffect="non-scaling-stroke"/>;})}
  <path className="inquiry-selected-outline" d={selected.path} fill="none" stroke="#111" strokeWidth={2.4} strokeDasharray={row.letter==="B"?"4 2":"none"} vectorEffect="non-scaling-stroke"/>
  {row.examples.map((f,i)=>{const p=projectCapital({lat:f.lat,lon:f.lon});return <g key={f.id} data-sheet-feature={f.id}><circle cx={p.x} cy={p.y} r={radius*.66} fill="#fff" stroke="#111" strokeWidth={1} vectorEffect="non-scaling-stroke"/><text x={p.x} y={p.y} fontSize={radius*.92} fill="#111" textAnchor="middle" dominantBaseline="central">{i+1}</text></g>;})}
  <g><circle cx={point.x} cy={point.y} r={radius} stroke="#111" strokeWidth={1.2} fill="#fff" vectorEffect="non-scaling-stroke"/><text x={point.x} y={point.y} fontSize={radius*1.35} fill="#111" fontWeight="bold" textAnchor="middle" dominantBaseline="central">{row.letter}</text></g>
 </svg>;
}
function WriteLines({count=1}:{count?:number}){return <div className="inquiry-write-lines" aria-label="記入欄">{Array.from({length:count},(_,i)=><div className="inquiry-write-line" key={i}/>)}</div>;}
export function LayeredWorksheet({input}:{input:InquiryWorksheetInput}){
 const [open,setOpen]=useState(false);
 const [answer,setAnswer]=useState(false);
 const [mono,setMono]=useState(false);
 const heading=useRef<HTMLHeadingElement>(null);
 const opener=useRef<HTMLButtonElement>(null);
 const model=makeInquiryWorksheet(input);
 useEffect(()=>{if(open)heading.current?.focus();},[open]);
 const close=()=>{setOpen(false);requestAnimationFrame(()=>opener.current?.focus());};
 if(!model)return null;
 const ranges=layerRanges(model.metric.id);
 return <section className="inquiry-worksheet-panel" aria-label="地図探究ワークシート">
  <h3>5. 紙に書いて考える</h3>
  <p>今選んだ2県・統計・重ね表示から、A4の探究ワークシートを作れます。学習記録や名前は保存しません。</p>
  {!open?<button ref={opener} type="button" className="atlas-primary inquiry-open" onClick={()=>setOpen(true)}>探究ワークシートを作る →</button>:<>
   <div className="inquiry-print-controls">
    <div className="atlas-options" role="group" aria-label="ワークシートの種類"><button type="button" aria-pressed={!answer} onClick={()=>setAnswer(false)}>児童用ワーク</button><button type="button" aria-pressed={answer} onClick={()=>setAnswer(true)}>解答・指導用ワーク</button></div>
    <div className="atlas-options" role="group" aria-label="印刷の配色"><button type="button" aria-pressed={!mono} onClick={()=>setMono(false)}>カラー印刷</button><button type="button" aria-pressed={mono} onClick={()=>setMono(true)}>白黒印刷</button></div>
    <p className="atlas-caption">比較する県・統計を変更すると、この用紙も更新されます。印刷ダイアログではA4・縦・倍率100%を目安にしてください。</p>
    <div className="atlas-options"><button type="button" className="atlas-primary inquiry-print-button" onClick={()=>window.print()}>この用紙を印刷・PDF保存</button><button type="button" onClick={close}>プレビューを閉じる</button></div>
   </div>
   <article className={"layered-worksheet-sheet"+(mono?" is-mono":"")} data-worksheet-answer={answer?"yes":"no"} data-worksheet-metric={model.metric.id} data-worksheet-pair={input.left+"-"+input.right}>
    <div className="inquiry-sheet-head"><p>まなびたね｜地図探究ワーク　B51 / WS-02</p><h2 tabIndex={-1} ref={heading}>地図と統計から、2県をくらべよう{answer?"（解答・指導用）":""}</h2><p className="inquiry-sheet-meta">{model.metric.label}（{model.metric.year}年・{model.metric.unit}）</p>{!answer&&<p className="inquiry-name">年　　組　　名前：____________________</p>}</div>
    <div className="inquiry-sheet-maps">{model.rows.map(row=><figure key={row.letter}><figcaption><strong>{row.letter}　{row.prefecture.name}</strong></figcaption><Locator model={model} row={row} mono={mono}/><small>{row.examples.length?row.examples.map((f,i)=>(i+1)+" "+f.name+"（"+mapFeatureKinds.find(k=>k.id===f.kind)?.marker+"）").join(" ／ "):"選んだ分類の代表県データなし"}</small></figure>)}</div>
    <div className="inquiry-sheet-legend" aria-label="全国共通の凡例">{ranges.map((r,i)=><span key={i}><i style={{background:(mono?gray:colors)[i]}}/>{num(r.low)}〜{num(r.high)}</span>)}</div>
    <p className="inquiry-sheet-note">地方ごとに拡大しているため、図同士は同じ縮尺ではありません。数字の印は登録した代表地点の例（各県2件まで）。印がなくても、その地形・産業が存在しないという意味ではありません。色の区分は全国共通です。</p>
    <section className="inquiry-data"><h3>資料：同じ指標で比べよう</h3><table><thead><tr><th scope="col">都道府県</th><th scope="col">{model.metric.label}（{model.metric.unit}）</th><th scope="col">2県の棒グラフ</th></tr></thead><tbody>{model.rows.map(row=><tr key={row.letter}><th scope="row">{row.letter}　{row.prefecture.name}</th><td className="inquiry-value">{num(row.value)}</td><td><div className="inquiry-chart-track"><div className={"inquiry-chart-bar bar-"+row.letter.toLowerCase()} style={{width:row.value/model.barMax*100+"%"}}/></div></td></tr>)}</tbody></table><p className="inquiry-sheet-note">棒グラフは0を基準に、2県のうち大きい値を最大にした共通の尺度。</p></section>
    <div className="inquiry-questions">
     <section><h3>1　地図から読み取る</h3><p>A・Bの地方名を地図帳で確かめよう。</p>{answer?<p className="inquiry-answer">{model.rows.map(row=>row.letter+"："+row.regionName).join(" ／ ")}</p>:<div className="inquiry-inline-lines"><span>A</span><WriteLines/><span>B</span><WriteLines/></div>}</section>
     <section><h3>2　数値から読み取る</h3><p>どちらが大きい？ 差はいくつ？（{model.metric.unit}）</p>{answer?<p className="inquiry-answer">{model.comparisonAnswer}　計算：{num(Math.max(model.comparison.left,model.comparison.right))} − {num(Math.min(model.comparison.left,model.comparison.right))} = {num(model.comparison.delta)}</p>:<WriteLines count={2}/>}</section>
     <section><h3>3　気づいたこと</h3><p>地図や数値を根拠に、似ている点・違う点を一つずつ考えよう。</p>{answer?<p className="inquiry-answer">例：{model.rows[0].prefecture.name}は{num(model.rows[0].value)} {model.metric.unit}、{model.rows[1].prefecture.name}は{num(model.rows[1].value)} {model.metric.unit}。両方とも同じ指標・年度の資料である。位置や代表地点について地図帳で見つけたことも根拠にできる。</p>:<WriteLines count={2}/>}</section>
     <section><h3>4　さらに調べたいこと</h3><p>産業の特色と地形・気候・交通などは関係しているかな？ 何の資料を調べれば確かめられる？</p>{answer?<p className="inquiry-answer">例：気候の資料、土地利用図、道路や港の地図を見比べる。県別の数値や代表地点だけでは原因を決められない。評価は資料の読み取り・根拠・問いの具体性を重視する。</p>:<WriteLines count={2}/>}</section>
    </div>
    <footer className="inquiry-sheet-source">資料：{model.source.title}（アプリ収録値・{model.source.checkedAt}参照）。{model.metric.id!=="agriculture"?"製造業は個人経営等を除く公表推計。":""}地図は学習用簡略境界。最新値・訂正情報との再照合は未実施。manabitane.jp</footer>
   </article>
  </>}
 </section>;
}
