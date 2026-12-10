import {useEffect,useRef,useState} from "react";
import {journeyKinds,journeyRecords,journeyById,type JourneyKind} from "../../data/journeyCatalog";
import {prefectureById} from "../../data/prefectures";
import {regions} from "../../data/regions";
import {journeyMediaById} from "../../data/journeyMedia";
import {filterJourneyGallery,type GalleryKind,type GalleryStatus} from "../../utils/journeyGallery";
import {JourneyArt} from "./JourneyArt";
import {landmarkRecords} from "../../data/landmarkCatalog";
import {regionalFoodRecords} from "../../data/regionalFoodCatalog";

const PAGE=24;
export function JourneyGallery({solved,onExplore,onTravel,onLandmarks,onFoodAtlas}:{solved:readonly string[];onExplore:(id:string)=>void;onTravel:(kind:JourneyKind)=>void;onLandmarks:()=>void;onFoodAtlas:()=>void}){
  const [kind,setKind]=useState<GalleryKind>("all");
  const [region,setRegion]=useState("all");
  const [status,setStatus]=useState<GalleryStatus>("all");
  const [query,setQuery]=useState("");
  const [limit,setLimit]=useState(PAGE);
  const [active,setActive]=useState<string>();
  const detailRef=useRef<HTMLElement>(null);
  const lastCard=useRef<HTMLButtonElement|null>(null);
  const seen=new Set(solved);
  const filtered=filterJourneyGallery(query,kind,region,status,solved);
  const current=active?journeyById.get(active):undefined;
  const change=()=>{setActive(undefined);setLimit(PAGE);};
  useEffect(()=>{if(active)detailRef.current?.focus();},[active]);
  const close=()=>{setActive(undefined);lastCard.current?.focus();};
  return <section className="atlas-panel journey-gallery" aria-label="発見カード図鑑">
    <div className="gallery-hero"><p className="atlas-kicker">JAPAN DISCOVERY ENCYCLOPEDIA</p><h2>発見カード図鑑</h2><p>日本全国の食・工芸・名所や文化を調べよう。スタンプがなくても、全てのカードを自由に読めます。</p><div className="gallery-summary"><strong>{journeyRecords.length}<small> 種類のカード</small></strong><span>イラスト掲載 {journeyRecords.filter(r=>journeyMediaById.has(r.id)).length} / {journeyRecords.length} 点</span></div></div>
    <div className="atlas-options"><button type="button" className="atlas-primary landmark-gallery-cta" onClick={onLandmarks}>名所・文化をもっと見る（{landmarkRecords.length}件） →</button><button type="button" onClick={onFoodAtlas}>郷土料理をもっと見る（{regionalFoodRecords.filter(r=>r.kind==="food").length}件） →</button></div>
    <div className="gallery-filters">
      <div className="atlas-options" aria-label="カードの種類"><button type="button" aria-pressed={kind==="all"} onClick={()=>{change();setKind("all");}}>すべて</button>{journeyKinds.map(k=><button key={k.id} type="button" aria-pressed={kind===k.id} onClick={()=>{change();setKind(k.id);}}>{k.marker}・{k.label}</button>)}</div>
      <div className="atlas-options" aria-label="地方"><button type="button" aria-pressed={region==="all"} onClick={()=>{change();setRegion("all");}}>全国</button>{regions.map(r=><button key={r.id} type="button" aria-pressed={region===r.id} onClick={()=>{change();setRegion(r.id);}}>{r.name}</button>)}</div>
      <div className="gallery-query"><label htmlFor="journey-gallery-search">県名・題材・よみでさがす</label><div><input id="journey-gallery-search" type="search" value={query} onChange={e=>{change();setQuery(e.target.value);}} placeholder="例：ぐんま、おっきりこみ"/><button type="button" onClick={()=>{change();setQuery("");}} disabled={!query}>消す</button></div></div>
      <div className="atlas-options" aria-label="スタンプの状態">{([["all","すべて"],["collected","獲得済み"],["missing","未獲得"]] as const).map(([id,label])=><button key={id} type="button" aria-pressed={status===id} onClick={()=>{change();setStatus(id);}}>{label}</button>)}</div>
    </div>
    <p className="gallery-results" role="status">{filtered.length} 件のカード</p>
    {current&&<article className="gallery-detail" ref={detailRef} tabIndex={-1} aria-label="選んだ発見カード">
      <div className="gallery-detail-top"><span>{prefectureById.get(current.prefectureId)?.name}・{current.category}</span><button type="button" onClick={close}>閉じる</button></div>
      <JourneyArt id={current.id}/>
      <h3><ruby>{current.name}<rt>{current.reading}</rt></ruby></h3><p>{current.summary}</p>
      <p className="atlas-caption">出典：{current.sourceTitle}。各地の代表例であり、特定の県だけにあるという意味ではありません。</p>
      <div className="atlas-options"><button type="button" onClick={()=>onExplore(current.prefectureId)}>都道府県カードを見る →</button><button className="atlas-primary" type="button" onClick={()=>onTravel(current.kind)}>このコースに挑戦 →</button></div>
    </article>}
    {filtered.length===0?<p className="gallery-empty">見つかりませんでした。検索する言葉や地方を変えてみよう。</p>:<div className="gallery-grid">
      {filtered.slice(0,limit).map(r=>{const marker=journeyKinds.find(k=>k.id===r.kind)?.marker;return <button type="button" key={r.id} className="gallery-card" aria-pressed={active===r.id} onClick={e=>{lastCard.current=e.currentTarget;setActive(r.id);}}>
        <div className="gallery-card-top"><span className={"journey-marker marker-"+r.kind}>{marker}</span><span>{prefectureById.get(r.prefectureId)?.name}</span></div>
        <JourneyArt id={r.id} variant="thumb" caption={false}/>
        <strong><ruby>{r.name}<rt>{r.reading}</rt></ruby></strong>
        <span className="gallery-card-category">{r.category}</span><small>{seen.has(r.id)?"✓ スタンプ獲得済み":"カードを読む →"}</small>
      </button>;})}
    </div>}
    {filtered.length>limit&&<button type="button" className="atlas-primary gallery-more" onClick={()=>setLimit(n=>n+PAGE)}>もっと見る（あと{filtered.length-limit}件）</button>}
  </section>;
}
