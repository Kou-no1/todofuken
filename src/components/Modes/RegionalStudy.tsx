import { useRef, useState } from "react";
import { prefectures, prefectureById } from "../../data/prefectures";
import { regions } from "../../data/regions";
import { AGRICULTURE_SOURCE, FOOD_SOURCE, formatAgriculture, regionalStudyById, regionalStudy, sectorShare, type RegionalStudy } from "../../data/regionalStudy";
import { createFoodMission, getFoodCollections, type FoodQuestion } from "../../utils/foodMission";

function Reading({text,reading}:{text:string;reading:string}) {
  return <ruby>{text}<rt>{reading}</rt></ruby>;
}
function RegionButtons({region,onChange}:{region:string;onChange:(r:string)=>void}) {
  return <div className="atlas-options regional-filters" aria-label="地方を選ぶ">
    <button type="button" aria-pressed={region==="all"} onClick={()=>onChange("all")}>全国</button>
    {regions.map(r=><button key={r.id} type="button" aria-pressed={region===r.id} onClick={()=>onChange(r.id)}>{r.name}</button>)}
  </div>;
}
function AgricultureBars({record,scale=record.total}:{record:RegionalStudy;scale?:number}) {
  return <div className="regional-sector-list">
    {record.sectors.map(s=><div key={s.label} className="regional-sector">
      <div><strong>{s.label}</strong><span>{formatAgriculture(s.amount)}（約{sectorShare(s.amount,record.total)}%）</span></div>
      <div className="regional-bar" aria-hidden="true"><span style={{width:`${s.amount/scale*100}%`}}/></div>
    </div>)}
  </div>;
}
export function PrefectureFeatures({id,onCompare,onTravel}:{id:string;onCompare:()=>void;onTravel:()=>void}) {
  const record=regionalStudyById.get(id);
  if(!record) return null;
  return <div className="regional-pref-features">
    <section className="regional-feature regional-agriculture">
      <p className="atlas-kicker">01 / AGRICULTURE</p>
      <h4><Reading text="農業" reading="のうぎょう"/></h4>
      <div className="regional-amount"><strong>{formatAgriculture(record.total)}</strong><span>全国{record.rank}位</span></div>
      <p className="atlas-caption">農業産出額（2024年）・上位3部門</p>
      <AgricultureBars record={record}/>
      <button type="button" onClick={onCompare}>ほかの都道府県と比べる →</button>
    </section>
    <section className="regional-feature regional-culture">
      <p className="atlas-kicker">02 / LOCAL FOOD</p>
      <h4><Reading text="郷土食" reading="きょうどしょく"/>の例</h4>
      <p className="regional-food-title"><Reading text={record.food} reading={record.reading}/></p>
      <p className="atlas-caption">地域に伝わる食文化を知ろう。ほかの地域にも同じ料理があることがあります。</p>
      <button type="button" onClick={onTravel}>47県の食の旅へ →</button>
    </section>
  </div>;
}
export function AgricultureCompare({initialId}:{initialId?:string}) {
  const [region,setRegion]=useState("all");
  const [a,setA]=useState(initialId??"hokkaido");
  const [b,setB]=useState(initialId==="niigata"?"aomori":"niigata");
  const [slot,setSlot]=useState<"a"|"b">("b");
  const left=regionalStudyById.get(a)!;
  const right=regionalStudyById.get(b)!;
  const scale=Math.max(left.total,right.total);
  const choose=(id:string)=>{
    if(slot==="a"){if(id!==b)setA(id);}
    else if(id!==a)setB(id);
  };
  const comparison=[{record:left,label:"A",slot:"a"},{record:right,label:"B",slot:"b"}] as const;
  return <section className="atlas-panel regional-compare" aria-label="農業をくらべる">
    <h2>全国の農業をくらべる</h2><p>2つの都道府県を選び、農業産出額と上位3部門をくらべよう。</p>
    <div className="regional-compare-grid">
      {comparison.map(({record,label,slot:side})=><article key={side} className="regional-feature">
        <button type="button" className="regional-slot" aria-pressed={slot===side} onClick={()=>setSlot(side)}><span>{label}</span><strong>{prefectureById.get(record.id)?.name}</strong><small>押して選び直す</small></button>
        <p className="regional-amount"><strong>{formatAgriculture(record.total)}</strong><span>全国{record.rank}位</span></p>
        <div className="regional-total-bar" aria-hidden="true"><span style={{width:`${record.total/scale*100}%`}}/></div>
        <AgricultureBars record={record} scale={scale}/>
      </article>)}
    </div>
    <div className="regional-insight" role="status">
      <strong>農業産出額の差：{formatAgriculture(Math.abs(left.total-right.total))}</strong>
      <p>1位部門は、{prefectureById.get(a)?.name}が「{left.sectors[0].label}」、{prefectureById.get(b)?.name}が「{right.sectors[0].label}」。</p>
      <p>なぜ違うのかな？ 地形や気候、都市との距離を地図帳で調べてみよう。</p>
    </div>
    <h3>{slot==="a"?"A":"B"}に入れる都道府県を選ぶ</h3><RegionButtons region={region} onChange={setRegion}/>
    <div className="regional-picker">
      {prefectures.filter(p=>region==="all"||p.regionId===region).map(p=><button type="button" key={p.id} aria-pressed={p.id===(slot==="a"?a:b)} disabled={p.id===(slot==="a"?b:a)} onClick={()=>choose(p.id)}><Reading text={p.name} reading={p.kana}/></button>)}
    </div>
    <p className="atlas-caption">2024年、億円。金額は公表値（四捨五入）。棒の長さは2県のうち大きい農業産出額を共通の尺度としています。割合は各県の総額に対する概算。農業産出額は生産量や利益ではありません。全国順位は農業産出額の順位です。</p>
  </section>;
}

export function FoodJourney({solved,onSolve,onExplore}:{solved:readonly string[];onSolve:(id:string)=>void;onExplore:(id:string)=>void}) {
  const [region,setRegion]=useState("all");
  const [questions,setQuestions]=useState<FoodQuestion[]>([]);
  const [index,setIndex]=useState(0);
  const [answer,setAnswer]=useState<number|null>(null);
  const [score,setScore]=useState(0);
  const [finished,setFinished]=useState(false);
  const lock=useRef(false);
  const collected=getFoodCollections(solved);
  const collectedSet=new Set(collected);
  const current=questions[index];
  const record=current?regionalStudyById.get(current.prefectureId):undefined;
  const pref=current?prefectureById.get(current.prefectureId):undefined;
  const visible=prefectures.filter(p=>region==="all"||p.regionId===region);
  const remaining=visible.filter(p=>!collectedSet.has(p.id)).length;
  const reset=()=>{setQuestions([]);setIndex(0);setAnswer(null);setScore(0);setFinished(false);lock.current=false;};
  const start=(uncollectedOnly:boolean)=>{
    const next=createFoodMission(region,solved,uncollectedOnly);
    if(!next.length)return;
    setQuestions(next);setIndex(0);setAnswer(null);setScore(0);setFinished(false);lock.current=false;
  };
  const pick=(i:number)=>{
    if(!current||answer!==null||lock.current||finished)return;
    lock.current=true;setAnswer(i);
    if(i===current.answerIndex){setScore(v=>v+1);onSolve(current.id);}
  };
  const next=()=>{
    if(answer===null||!lock.current||finished)return;
    lock.current=false;
    if(index===questions.length-1)setFinished(true);
    else {setIndex(i=>i+1);setAnswer(null);}
  };
  return <section className="atlas-panel regional-journey" aria-label="47県の食の旅">
    <div className="regional-journey-hero">
      <div><p className="atlas-kicker">JAPAN FOOD JOURNEY</p><h2>47県の食の旅</h2><p>その土地で紹介されている郷土食を知って、旅のスタンプを集めよう。</p></div>
      <div className="regional-passport-count"><span>旅のスタンプ</span><strong>{collected.length}<small> / 47</small></strong></div>
    </div>
    <progress value={collected.length} max={47} aria-label="集めたスタンプ"/>
    {questions.length===0 ? <>
      <RegionButtons region={region} onChange={setRegion}/>
      <div className="atlas-options"><button className="atlas-primary" type="button" onClick={()=>start(true)} disabled={remaining===0}>まだの県に挑戦（{remaining}県）</button><button type="button" onClick={()=>start(false)}>選んだ地方の全県に挑戦（{visible.length}県）</button></div>
      <p className="atlas-caption">まちがえてもスタンプは消えないよ。スタンプがなくても県のカードを自由に開けます。</p>
      <div className="regional-stamps" aria-label="旅の手帳">
        {visible.map(p=><button key={p.id} type="button" className={collectedSet.has(p.id)?"is-collected":""} onClick={()=>onExplore(p.id)}>
          <span className="regional-stamp-mark" aria-hidden="true">{collectedSet.has(p.id)?"✓":"○"}</span><strong><Reading text={p.name} reading={p.kana}/></strong>
          <small>{collectedSet.has(p.id)?regionalStudyById.get(p.id)?.food:"図鑑でしらべる"}</small>
          <span className="atlas-caption">{collectedSet.has(p.id)?"スタンプ獲得":"未獲得"}</span>
        </button>)}
      </div>
    </> : finished ? <div className="regional-travel-result" aria-live="polite"><p className="atlas-kicker">MISSION COMPLETE</p><h3>旅のミッション おつかれさま！</h3><p className="atlas-score">{score} / {questions.length} 問正解</p><p>何度でも挑戦できるよ。</p><button type="button" className="atlas-primary" onClick={reset}>旅の手帳へ</button></div> : current&&pref&&record ? <div className="regional-travel-question">
      <div className="regional-question-heading"><span>MISSION {index+1} / {questions.length}</span><button type="button" onClick={reset}>旅の手帳にもどる</button></div>
      <svg className="regional-question-map" viewBox={`${pref.bbox.x-6} ${pref.bbox.y-6} ${pref.bbox.width+12} ${pref.bbox.height+12}`} aria-hidden="true"><path d={pref.path}/></svg>
      <h3><Reading text={pref.name} reading={pref.kana}/>の郷土食として、この図鑑で紹介している料理は？</h3>
      <div className="regional-food-choices">{current.choiceIds.map((id,i)=>{
        const choice=regionalStudyById.get(id)!;
        const correct=answer!==null&&i===current.answerIndex;
        return <button key={id} type="button" disabled={answer!==null} className={correct?"correct":answer===i?"incorrect":""} onClick={()=>pick(i)}><Reading text={choice.food} reading={choice.reading}/>{correct?" ✓ 正解":answer===i?" ×":""}</button>;
      })}</div>
      {answer!==null&&<><div className="atlas-feedback" role="status"><strong>{answer===current.answerIndex?"正解！ スタンプ獲得":"ここで覚えよう"}</strong><p>{pref.name}の例は「{record.food}」。ほかの地域にも同じ料理があることがあります。</p></div><button type="button" className="atlas-primary" onClick={next}>{index===questions.length-1?"結果を見る":"次の県へ"} →</button></>}
    </div>:null}
  </section>;
}
export function RegionalSources(){
  return <><h3>全国の農業・郷土食の資料</h3><p>農業データ：<a href={AGRICULTURE_SOURCE.url} target="_blank" rel="noreferrer">{AGRICULTURE_SOURCE.title}</a>（<a href={AGRICULTURE_SOURCE.tableUrl} target="_blank" rel="noreferrer">表のPDF</a>、2024年、確認2026年12月7日）。数値は億円単位の公表値。産出額は生産量や利益ではなく、農業へ再投入する中間生産物を除きます。</p><p>郷土食：<a href={FOOD_SOURCE.url} target="_blank" rel="noreferrer">{FOOD_SOURCE.title}</a>（確認2026年12月7日）。地域例の名称のみ参照。各県の食文化は<a href={FOOD_SOURCE.exploreUrl} target="_blank" rel="noreferrer">うちの郷土料理・地域検索</a>でさらに調べられます。特定の県だけの料理という意味ではありません。</p></>;
}
