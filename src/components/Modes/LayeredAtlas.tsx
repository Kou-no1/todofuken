import {useState} from "react";
import {prefectures,prefectureById,JAPAN_BBOX} from "../../data/prefectures";
import {regions,regionById} from "../../data/regions";
import {projectCapital} from "../../data/capitalMapPoints";
import {mapFeatureKinds,mapFeatureSource,type MapFeatureKind} from "../../data/landIndustryMap";
import {regionalStudyById,AGRICULTURE_SOURCE} from "../../data/regionalStudy";
import {INDUSTRY_SOURCE} from "../../data/productionStudy";
import {layerById,layerMetrics,layerMax,layerBand,layerRanges,layerValue,scopedFeatures,compareLayer,type LayerMetric} from "../../data/layeredAtlas";
import "../../styles/layered-atlas.css";
import {LayeredWorksheet} from "./LayeredWorksheet";
const palette=["#edf4f7","#c6e1e8","#8abdcf","#437f9c","#184d70"];
const pointColors={mountain:"#80532a",river:"#135c9a",plain:"#36714b",industry:"#7e488c"};
const num=(n:number)=>n.toLocaleString("ja-JP");
export function LayeredAtlas({onExplore}:{onExplore:(id:string)=>void}){
 const [metric,setMetric]=useState<LayerMetric>("agriculture");
 const [region,setRegion]=useState("all");
 const [kinds,setKinds]=useState<MapFeatureKind[]>(["plain"]);
 const [left,setLeft]=useState("gunma");
 const [right,setRight]=useState("aichi");
 const [slot,setSlot]=useState<"a"|"b">("a");
 const [featureId,setFeatureId]=useState<string>();
 const scope=prefectures.filter(p=>region==="all"||p.regionId===region);
 const meta=layerMetrics.find(m=>m.id===metric)!;
 const max=layerMax(metric),ranges=layerRanges(metric);
 const points=scopedFeatures(region,kinds);
 const active=points.find(f=>f.id===featureId);
 const bounds=regionById.get(region)?.bbox??JAPAN_BBOX;
 const margin=region==="all"?35:Math.max(20,Math.max(bounds.width,bounds.height)*.12);
 const rad=Math.max(5,Math.min(16,Math.max(bounds.width,bounds.height)/55));
 const pick=(id:string)=>{if(slot==="a"&&id!==right)setLeft(id);else if(slot==="b"&&id!==left)setRight(id);};
 const chooseRegion=(id:string)=>{setRegion(id);setFeatureId(undefined);};
 const toggleKind=(id:MapFeatureKind)=>{setKinds(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);setFeatureId(undefined);};
 const comparison=compareLayer(metric,left,right);
 const pair=[{id:left,slot:"a" as const,label:"A"},{id:right,slot:"b" as const,label:"B"}];
 return <section className="atlas-panel layered-atlas" aria-label="重ねてくらべる日本地図">
  <header className="layered-hero"><p className="atlas-kicker">JAPAN MAP LAB</p><h2>重ねてくらべる日本地図</h2><p>農業や工業の統計地図に山・川・平野などの代表地点を重ね、地域の特色を考えよう。</p></header>
  <h3>1. 地図の色で見る資料</h3>
  <div className="layered-metrics" role="group" aria-label="統計の種類">{layerMetrics.map(m=><button type="button" key={m.id} data-layer-metric={m.id} aria-pressed={m.id===metric} onClick={()=>setMetric(m.id)}><strong>{m.label}</strong><small>{m.year}年・{m.unit}</small></button>)}</div>
  <h3>2. 重ねる地形・工業地域</h3>
  <div className="atlas-options layered-kinds" role="group" aria-label="重ねる代表地点">{mapFeatureKinds.map(k=><button key={k.id} type="button" data-layer-kind={k.id} aria-pressed={kinds.includes(k.id)} onClick={()=>toggleKind(k.id)}><span className="layered-marker" style={{background:pointColors[k.id]}} aria-hidden="true">{k.marker}</span>{k.label}</button>)}<button type="button" onClick={()=>{setKinds([]);setFeatureId(undefined);}} disabled={!kinds.length}>重ね表示なし</button></div>
  <div className="atlas-options layered-regions" aria-label="地方を選ぶ"><button type="button" aria-pressed={region==="all"} onClick={()=>chooseRegion("all")}>全国</button>{regions.map(r=><button key={r.id} type="button" aria-pressed={r.id===region} onClick={()=>chooseRegion(r.id)}>{r.name}</button>)}</div>
  <div className="layered-layout">
   <div><svg className="layered-map" viewBox={`${bounds.x-margin} ${bounds.y-margin} ${bounds.width+margin*2} ${bounds.height+margin*2}`} role="img" aria-label={meta.label+"の統計地図。値と代表地点はボタン・表でも確認できます。"}>
    {prefectures.map(p=>{const inScope=region==="all"||p.regionId===region;const band=layerBand(layerById.get(p.id)?.[metric]??null,max);return <path key={p.id} data-layer-pref={p.id} d={p.path} fill={inScope?(band===null?"#f5f5f5":palette[band]):"#e6eaec"} stroke={p.id===left||p.id===right?"#2b2020":"#657d8c"} strokeWidth={p.id===left||p.id===right?2.6:.65} className={inScope?"is-in-scope":""} vectorEffect="non-scaling-stroke" onClick={inScope?()=>pick(p.id):undefined}/>;})}
    {points.map(f=>{const p=projectCapital({lat:f.lat,lon:f.lon});return <g key={f.id} data-layer-point={f.id} pointerEvents="none"><circle cx={p.x} cy={p.y} r={rad} fill={pointColors[f.kind]} stroke={active?.id===f.id?"#111":"white"} strokeWidth={active?.id===f.id?2.5:1.2} vectorEffect="non-scaling-stroke"/><text x={p.x} y={p.y} fontSize={rad*1.2} fill="white" fontWeight="bold" textAnchor="middle" dominantBaseline="central">{mapFeatureKinds.find(k=>k.id===f.kind)?.marker}</text></g>;})}
   </svg><div className="layered-legend" aria-label="全国共通の凡例">{ranges.map((r,i)=><div key={i}><i style={{background:palette[i]}}/><span>{num(r.low)}〜{num(r.high)}</span></div>)}</div><p className="atlas-caption">{meta.label}（{meta.year}年・{meta.unit}）。全国最大値を5等分した凡例。地方を変えても色の意味は変わりません。太い輪郭は比較中の県。</p>
   <p className="atlas-caption">印は代表地点で、山脈・河川・工業地域の範囲や流路ではありません。地方の切替は登録した代表県を基準にします。</p>
   <div className="layered-feature-list" aria-label="表示中の代表地点">{points.map(f=><button key={f.id} type="button" aria-pressed={active?.id===f.id} onClick={()=>setFeatureId(f.id)}><span className="layered-marker" style={{background:pointColors[f.kind]}} aria-hidden="true">{mapFeatureKinds.find(k=>k.id===f.kind)?.marker}</span><ruby>{f.name}<rt>{f.reading}</rt></ruby></button>)}</div>
   {!points.length&&<p className="atlas-caption">この条件で表示する代表地点はありません。</p>}
   {active&&<article className="layered-feature-detail" aria-live="polite"><h4>{active.name}</h4><p>{active.location}。{active.summary}</p><small>資料：{mapFeatureSource(active).title}</small></article>}
   </div>
   <div className="layered-compare"><h3>3. 2県の資料を読み取る</h3><p>先にAかBを選び、地図または県のボタンを押そう。地方を変えても選んだ県はそのまま。</p>
   <div className="layered-slots">{pair.map(p=><button key={p.slot} type="button" data-layer-slot={p.slot} aria-pressed={slot===p.slot} onClick={()=>setSlot(p.slot)}><span>{p.label}：{prefectureById.get(p.id)?.name}</span><strong>{layerValue(metric,p.id)}</strong><span className="layered-bar" aria-hidden="true"><i style={{width:(max?(layerById.get(p.id)?.[metric]??0)/max*100:0)+"%"}}/></span></button>)}</div>
   <p className="layered-difference" role="status">{comparison?comparison.larger?prefectureById.get(comparison.larger)?.name+"の方が "+num(comparison.delta)+" "+meta.unit+" 大きい。":"2県の値は同じです。":"資料がないため差を計算できません。"}</p>
   <div className="layered-pref-picker" aria-label="比較する県を選ぶ">{scope.map(p=><button key={p.id} type="button" data-layer-pick={p.id} disabled={slot==="a"?p.id===right:p.id===left} aria-pressed={slot==="a"?p.id===left:p.id===right} onClick={()=>pick(p.id)}>{p.name}</button>)}</div>
   <table className="layered-table"><caption>2県の資料（年度・単位に注目）</caption><thead><tr><th scope="col">指標</th>{pair.map(p=><th key={p.slot} scope="col">{prefectureById.get(p.id)?.name}</th>)}</tr></thead><tbody>{layerMetrics.map(m=><tr key={m.id}><th scope="row">{m.label}<small>{m.year}年</small></th>{pair.map(p=><td key={p.slot}>{layerValue(m.id,p.id)}</td>)}</tr>)}<tr><th scope="row">農業の最大部門（収録資料）</th>{pair.map(p=><td key={p.slot}>{regionalStudyById.get(p.id)?.sectors[0]?.label??"資料なし"}</td>)}</tr></tbody></table>
   <div className="atlas-options">{pair.map(p=><button key={p.slot} type="button" onClick={()=>onExplore(p.id)}>{prefectureById.get(p.id)?.name}の図鑑へ →</button>)}</div></div>
  </div>
  <section className="layered-inquiry"><h3>4. 地図から考えてみよう</h3><p>山・川・平野と産業の分布にどんな関係がありそう？ 似たところと違うところを一つずつ説明しよう。地図だけで原因は決めず、交通・気候・人口など別の資料も調べよう。</p></section>
  <LayeredWorksheet input={{metric,left,right,kinds}}/>
  <details className="capital-map-source"><summary>資料・統計の読み方と注意</summary><p><a href={AGRICULTURE_SOURCE.url} target="_blank" rel="noopener noreferrer">{AGRICULTURE_SOURCE.title}</a>（2024年・億円、既存収録値）。</p><p><a href={INDUSTRY_SOURCE.url} target="_blank" rel="noopener noreferrer">{INDUSTRY_SOURCE.title}</a>（出荷額は2023年、従業者・事業所数は2024年6月1日。個人経営等を除く公表推計）。<a href={INDUSTRY_SOURCE.corrections} target="_blank" rel="noopener noreferrer">統計表・訂正情報</a>。農業産出額と製造品出荷額等は意味が異なり、合計・比率・利益としては比較しません。最新版の数値への再照合は未実施です。</p><p>既存の学習用簡略境界と代表座標を使用。色は全国の絶対額等の区分で、面積当たりの密度ではありません。学習状態は保存しません。</p><ul>{[...new Map(points.map(f=>[f.source,mapFeatureSource(f)])).values()].map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}</ul></details>
 </section>;
}
