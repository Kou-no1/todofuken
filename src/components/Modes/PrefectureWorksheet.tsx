import {useRef,useState} from "react";
import {prefectures} from "../../data/prefectures";
import {prefectureWorksheet,type WorksheetPicture} from "../../data/prefectureWorksheet";
import {mediaFor,mediaUrl} from "../../data/journeyMedia";

function Picture({picture}:{picture:WorksheetPicture}){
 const [failed,setFailed]=useState(false);
 const media=mediaFor(picture.id);
 return <figure className="worksheet-picture">
  {media&&!failed?<img src={mediaUrl(media.detail.path)} width={media.detail.width} height={media.detail.height} alt={media.alt} loading="eager" decoding="async" onError={()=>setFailed(true)}/>:<div className="worksheet-sketch">図鑑で調べてスケッチ</div>}
  <figcaption>{picture.name}<small>生成参考画{picture.status==="candidate"?"・制作候補":""}</small></figcaption>
 </figure>;
}
export function PrefectureWorksheet({id,onBack}:{id:string;onBack:()=>void}){
 const [teacher,setTeacher]=useState(false);
 const [busy,setBusy]=useState(false);
 const sheetRef=useRef<HTMLElement>(null);
 const data=prefectureWorksheet(id);
 if(!data)return <section className="atlas-panel"><p>県を選び直してください。</p><button type="button" onClick={onBack}>県図鑑へ戻る</button></section>;
 const {prefecture:p,region,groups,pictures,capitalPicture}=data;
 const b=region.bbox;
 const print=async()=>{
  if(busy||!sheetRef.current)return;
  const current=sheetRef.current;
  setBusy(true);
  try{
   await Promise.allSettled(Array.from(current.querySelectorAll("img")).map(img=>img.decode()));
   if(sheetRef.current===current)window.print();
  }finally{setBusy(false);}
 };
 return <section className="atlas-panel prefecture-worksheet">
  <div className="worksheet-controls">
   <button type="button" onClick={onBack}>← 県図鑑へ戻る</button>
   <h2>{p.name}の探究ワークシート</h2>
   <p>紙の地図帳や図鑑と一緒に使える、無料のA4印刷見本です。</p>
   <div className="atlas-options">
    <button type="button" aria-pressed={!teacher} disabled={busy} onClick={()=>setTeacher(false)}>児童用</button>
    <button type="button" aria-pressed={teacher} disabled={busy} onClick={()=>setTeacher(true)}>先生用・解説</button>
    <button type="button" className="atlas-primary" disabled={busy} onClick={()=>void print()}>{busy?"画像を準備中…":"このページを印刷"}</button>
   </div>
   <p className="atlas-caption">生成参考画は実際の写真ではありません。制作候補画像は最終監修前です。画像がない県でも地図・記入欄を使えます。</p>
  </div>
  <article className="prefecture-worksheet-page" ref={sheetRef} data-worksheet-id={id} data-worksheet-mode={teacher?"teacher":"student"}>
   <header className="worksheet-header">
    <p className="worksheet-kicker">まなびたね / 日本地理探究ワーク · {teacher?"先生用・解説":"児童用"}</p>
    <h2><ruby>{p.name}<rt>{p.kana}</rt></ruby>をしらべよう</h2>
    {!teacher&&<p className="worksheet-name">名前　<span/>　日付　<span/></p>}
   </header>
   <section className="worksheet-location">
    <div><h3>1　地図で場所をたしかめよう</h3><p>{region.name}の地図で{p.name}の場所を{teacher?"たしかめる。":"ぬってみよう。"}</p>
     <svg className="worksheet-region-map" role="img" aria-label={teacher?region.name+"の中の"+p.name:region.name+"の白地図"} viewBox={`${b.x-6} ${b.y-6} ${b.width+12} ${b.height+12}`}>
      {prefectures.filter(q=>q.regionId===p.regionId).map(q=><path key={q.id} d={q.path} className={teacher&&q.id===id?"worksheet-map-answer":undefined} vectorEffect="non-scaling-stroke"/>)}
     </svg>
    </div>
    <div><h3>2　形と県庁所在地</h3>
     <svg className="worksheet-outline" role="img" aria-label={p.name+"の形"} viewBox={`${p.bbox.x-4} ${p.bbox.y-4} ${p.bbox.width+8} ${p.bbox.height+8}`}><path d={p.path} vectorEffect="non-scaling-stroke"/></svg>
     <p>県庁所在地：{teacher?<strong><ruby>{p.capital}<rt>{p.capitalKana}</rt></ruby></strong>:<span className="worksheet-blank"/>}</p>
     {teacher&&p.id==="tokyo"&&<small>東京都庁の所在地（新宿区）</small>}
    </div>
   </section>
   <section><h3>3　地域の特色を見つけよう</h3>
    <div className="worksheet-picture-grid">
     {(teacher&&capitalPicture?[capitalPicture,...pictures].slice(0,2):pictures).map(pic=><Picture key={pic.id} picture={pic}/>)}
     {(!pictures.length&&(!teacher||!capitalPicture))&&<div className="worksheet-sketch">名所や特産品のスケッチ</div>}
    </div>
    <div className="worksheet-topic-grid">{groups.map(g=><div key={g.label}><strong>{g.label}</strong><p>{g.items.map(t=>t.name).join("・")}</p></div>)}</div>
    {!teacher?<p>気になったものを2つ選んで○をつけ、地図帳や図鑑で調べよう。</p>:<p>掲載内容は地域の例です。ほかにも正しい例があります。</p>}
   </section>
   <section><h3>4　地形とくらしのつながり</h3>
    {teacher?<div className="worksheet-explain"><p>調べ学習の例：{groups[0].items[0]?.summary}</p><p>{groups[1].items[0]?.summary}</p><small>参照：{groups[0].items[0]?.sourceTitle}／{groups[1].items[0]?.sourceTitle}</small></div>:<div className="worksheet-writing"><div><strong>見つけたこと・気づいたこと</strong><span/><span/></div><div><strong>地形や気候、くらしとのつながり</strong><span/><span/></div></div>}
   </section>
   <footer className="worksheet-footer"><span>学習用簡略地図（一部の離島省略）。生成画は特徴を示す参考画。</span><span>{p.name} · {teacher?"解説":"探究"} 1 / 1</span></footer>
  </article>
 </section>;
}
