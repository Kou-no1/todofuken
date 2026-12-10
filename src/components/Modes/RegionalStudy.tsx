import { useRef, useState } from "react";
import { prefectures, prefectureById } from "../../data/prefectures";
import { regions } from "../../data/regions";
import { AGRICULTURE_SOURCE, FOOD_SOURCE, formatAgriculture, regionalStudyById, regionalStudy, sectorShare, type RegionalStudy } from "../../data/regionalStudy";
import { CRAFT_SOURCE, PLACE_SOURCE, journeyKinds, journeyRecords, journeyById, journeyRecord, type JourneyKind } from "../../data/journeyCatalog";
import { createJourneyMission, scopedJourney, journeyCounts, type JourneyCourse, type JourneyQuestion } from "../../utils/journeyMission";
import { JAPAN_BBOX } from "../../data/prefectures";
import { JourneyArt } from "./JourneyArt";
import { PrefectureProduction } from "./ProductionStudy";
import { PrefectureLandmarks } from "./LandmarkExplorer";
import {RegionalFoodDetails} from "./RegionalFoodDetails";
import {regionalFoodForPrefecture} from "../../data/regionalFoodCatalog";

function Reading({text,reading}:{text:string;reading:string}) {
  return <ruby>{text}<rt>{reading}</rt></ruby>;
}
function RegionButtons({region,onChange}:{region:string;onChange:(r:string)=>void}) {
  return <div className="atlas-options regional-filters" aria-label="地方を選ぶ">
    <button type="button" aria-pressed={region==="all"} onClick={()=>onChange("all")}>全国</button>
    {regions.map(r=><button key={r.id} type="button" aria-pressed={region===r.id} onClick={()=>onChange(r.id)}>{r.name}</button>)}
  </div>;
}
const sectorArtIds:Record<string,string>={"畜産":"agri-sector-livestock","野菜":"agri-sector-vegetable","米":"agri-sector-rice","果実":"agri-sector-fruit","花き":"agri-sector-flower","いも類":"agri-sector-potato","工芸農作物":"agri-sector-industrial-crop"};
function AgricultureBars({record,scale=record.total}:{record:RegionalStudy;scale?:number}) {
  return <div className="regional-sector-list">
    {record.sectors.map(s=><div key={s.label} className="regional-sector">
      <JourneyArt id={sectorArtIds[s.label]} variant="thumb" caption={false}/><div><strong>{s.label}</strong><span>{formatAgriculture(s.amount)}（約{sectorShare(s.amount,record.total)}%）</span></div>
      <div className="regional-bar" aria-hidden="true"><span style={{width:`${s.amount/scale*100}%`}}/></div>
    </div>)}
  </div>;
}
export function PrefectureFeatures({id,onCompare,onTravel,onProduction,onLandmarks,onFoodAtlas}:{id:string;onCompare:()=>void;onTravel:(kind:JourneyKind)=>void;onProduction?:()=>void;onLandmarks:(prefectureId:string,landmarkId?:string)=>void;onFoodAtlas?:()=>void}) {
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
      <h4><Reading text="郷土料理" reading="きょうどりょうり"/>（{regionalFoodForPrefecture(id,"food").length}件）</h4>
      <JourneyArt id={"food-"+id}/>
      <p className="regional-food-title"><Reading text={record.food} reading={record.reading}/></p>
      <p className="atlas-caption">{journeyRecord("food",id)?.summary}</p>
      <RegionalFoodDetails prefectureId={id} kind="food"/>
      {onFoodAtlas&&<button type="button" onClick={onFoodAtlas}>郷土料理ずかんで調べる →</button>}
      <button type="button" onClick={()=>onTravel("food")}>47県の食の旅へ →</button>
    </section>
    {journeyRecord("craft",id)&&<section className="regional-feature regional-craft"><p className="atlas-kicker">03 / TRADITIONAL CRAFT</p><h4>伝統的工芸品の例</h4><JourneyArt id={"craft-"+id}/><p className="regional-food-title"><Reading text={journeyRecord("craft",id)!.name} reading={journeyRecord("craft",id)!.reading}/></p><span className="regional-category">{journeyRecord("craft",id)!.category}</span><p>{journeyRecord("craft",id)!.summary}</p><button type="button" onClick={()=>onTravel("craft")}>ものづくりの旅へ →</button></section>}
    <PrefectureLandmarks id={id} onExplore={onLandmarks} onTravel={()=>onTravel("place")}/>
    <PrefectureProduction id={id} onOpen={onProduction}/>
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

export function FoodJourney({solved,onSolve,onExplore,initialCourse="food"}:{solved:readonly string[];onSolve:(id:string)=>void;onExplore:(id:string)=>void;initialCourse?:JourneyCourse}) {
  const [course,setCourse]=useState<JourneyCourse>(initialCourse);
  const [region,setRegion]=useState("all");
  const [questions,setQuestions]=useState<JourneyQuestion[]>([]);
  const [index,setIndex]=useState(0);
  const [answer,setAnswer]=useState<number|null>(null);
  const [score,setScore]=useState(0);
  const [finished,setFinished]=useState(false);
  const lock=useRef(false);
  const seen=new Set(solved);
  const counts=journeyCounts(solved);
  const collected=course==="mixed"?counts.total:counts.byKind[course];
  const total=course==="mixed"?journeyRecords.length:47;
  const current=questions[index];
  const record=current?journeyById.get(current.id):undefined;
  const pref=current?prefectureById.get(current.prefectureId):undefined;
  const visible=prefectures.filter(p=>region==="all"||p.regionId===region);
  const remaining=scopedJourney(course,region,solved,true).length;
  const scoped=scopedJourney(course,region,solved,false).length;
  const isCollected=(id:string)=>course==="mixed"?counts.prefectureCounts[id]===3:seen.has(course+"-"+id);
  const reset=()=>{setQuestions([]);setIndex(0);setAnswer(null);setScore(0);setFinished(false);lock.current=false;};
  const start=(uncollectedOnly:boolean,limit?:number)=>{
    const next=createJourneyMission(course,region,solved,uncollectedOnly,limit);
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
  const margin=20;
  return <section className="atlas-panel regional-journey" aria-label="日本一周の旅">
    <div className="regional-journey-hero">
      <div><p className="atlas-kicker">JAPAN DISCOVERY PASSPORT</p><h2>日本一周の旅</h2><p>食・ものづくり・名所を学び、47都道府県の旅の手帳を完成させよう。</p></div>
      <div className="regional-passport-count"><span>{course==="mixed"?"すべてのスタンプ":"旅のスタンプ"}</span><strong>{collected}<small> / {total}</small></strong></div>
    </div>
    <progress value={collected} max={total} aria-label="集めたスタンプ"/>
    {questions.length===0 ? <>
      <div className="journey-course-grid" aria-label="旅のコース">
        {journeyKinds.map(k=><button key={k.id} type="button" aria-pressed={course===k.id} onClick={()=>setCourse(k.id)}><span className={"journey-marker marker-"+k.id}>{k.marker}</span><strong>{k.label}</strong><small>{k.description}</small><span className="journey-course-count">{counts.byKind[k.id]} / 47</span></button>)}
        <button type="button" aria-pressed={course==="mixed"} onClick={()=>setCourse("mixed")}><span className="journey-marker marker-mixed">全</span><strong>総合の旅</strong><small>3コースをミックス</small><span className="journey-course-count">{counts.total} / {journeyRecords.length}</span></button>
      </div>
      <div className="journey-map-layout">
        <div className="journey-map-panel"><svg className="journey-passport-map" viewBox={`${JAPAN_BBOX.x-margin} ${JAPAN_BBOX.y-margin} ${JAPAN_BBOX.width+margin*2} ${JAPAN_BBOX.height+margin*2}`} aria-hidden="true">
          {prefectures.map(p=><path key={p.id} d={p.path} className={`journey-map-piece${isCollected(p.id)?" is-complete":""}${region!=="all"&&p.regionId!==region?" is-outside":""}`} vectorEffect="non-scaling-stroke"/>)}
        </svg><p className="atlas-caption">太い輪郭の県は選んだコースのスタンプをすべて獲得。総合の旅では3種類が必要です。</p></div>
        <div><p className="atlas-kicker">PASSPORT</p><h3>3つのスタンプを集めた県</h3><strong className="journey-completion">{counts.complete} / 47</strong><p>まちがえてもスタンプは消えないよ。全部の県のカードをいつでも見られます。</p>
        <div className="journey-region-progress">{regions.map(r=>{const n=r.prefectureIds.filter(id=>isCollected(id)).length;return <div key={r.id}><span>{r.name}</span><progress value={n} max={r.prefectureIds.length}/><strong>{n}/{r.prefectureIds.length}</strong></div>;})}</div></div>
      </div>
      <RegionButtons region={region} onChange={setRegion}/>
      <div className="atlas-options journey-actions"><button className="atlas-primary" type="button" onClick={()=>start(true,5)} disabled={remaining===0}>まだの問題から5問</button><button type="button" onClick={()=>start(true)} disabled={remaining===0}>まだの県に挑戦（{remaining}{course==="mixed"?"問":"県"}）</button><button type="button" onClick={()=>start(false)}>{course==="mixed"?"選んだ地方の全問題":"選んだ地方の全県"}に挑戦（{scoped}{course==="mixed"?"問":"県"}）</button></div>
      <div className="regional-stamps" aria-label="旅の手帳">
        {visible.map(p=><button key={p.id} type="button" className={isCollected(p.id)?"is-collected":""} onClick={()=>onExplore(p.id)}>
          <span className="regional-stamp-mark" aria-hidden="true">{isCollected(p.id)?"✓":"○"}</span><strong><Reading text={p.name} reading={p.kana}/></strong>
          {course==="mixed"?<span className="journey-mini-stamps">{journeyKinds.map(k=><span key={k.id} className={seen.has(k.id+"-"+p.id)?"has-stamp":""} aria-label={k.label+(seen.has(k.id+"-"+p.id)?"獲得":"未獲得")}>{k.marker}{seen.has(k.id+"-"+p.id)?"✓":"·"}</span>)}</span>:<small>{isCollected(p.id)?journeyRecord(course,p.id)?.name:"図鑑でしらべる"}</small>}
          <span className="atlas-caption">{course==="mixed"?counts.prefectureCounts[p.id]+"/3 スタンプ":isCollected(p.id)?"スタンプ獲得":"未獲得"}</span>
        </button>)}
      </div>
    </> : finished ? <div className="regional-travel-result" aria-live="polite"><p className="atlas-kicker">MISSION COMPLETE</p><h3>旅のミッション おつかれさま！</h3><p className="atlas-score">{score} / {questions.length} 問正解</p><p>何度でも挑戦できるよ。</p><button type="button" className="atlas-primary" onClick={reset}>旅の手帳へ</button></div> : current&&pref&&record ? <div className="regional-travel-question" data-mission-id={current.id}>
      <div className="regional-question-heading"><span>MISSION {index+1} / {questions.length} · {journeyKinds.find(k=>k.id===current.kind)?.label}</span><button type="button" onClick={reset}>旅の手帳にもどる</button></div>
      <svg className="regional-question-map" viewBox={`${pref.bbox.x-6} ${pref.bbox.y-6} ${pref.bbox.width+12} ${pref.bbox.height+12}`} aria-hidden="true"><path d={pref.path}/></svg>
      <h3><Reading text={pref.name} reading={pref.kana}/>の{current.kind==="food"?"郷土食":current.kind==="craft"?"伝統的工芸品":"名所・文化"}として、この図鑑で紹介しているものは？</h3>
      <div className="regional-food-choices">{current.choiceIds.map((id,i)=>{
        const choice=journeyById.get(id)!;
        const correct=answer!==null&&i===current.answerIndex;
        return <button key={id} type="button" disabled={answer!==null} className={correct?"correct":answer===i?"incorrect":""} onClick={()=>pick(i)}><Reading text={choice.name} reading={choice.reading}/>{correct?" ✓ 正解":answer===i?" ×":""}</button>;
      })}</div>
      {answer!==null&&<><div className="atlas-feedback" role="status"><strong>{answer===current.answerIndex?"正解！ スタンプ獲得":"ここで覚えよう"}</strong><p>{pref.name}の例は「{record.name}」。{record.summary}</p><JourneyArt id={record.id}/></div><button type="button" className="atlas-primary" onClick={next}>{index===questions.length-1?"結果を見る":"次の県へ"} →</button></>}
    </div>:null}
  </section>;
}
export function RegionalSources(){
  return <><h3>全国の農業・郷土食の資料</h3><p>農業データ：<a href={AGRICULTURE_SOURCE.url} target="_blank" rel="noreferrer">{AGRICULTURE_SOURCE.title}</a>（<a href={AGRICULTURE_SOURCE.tableUrl} target="_blank" rel="noreferrer">表のPDF</a>、2024年、確認2026年12月7日）。数値は億円単位の公表値。産出額は生産量や利益ではなく、農業へ再投入する中間生産物を除きます。</p><p>郷土食：<a href={FOOD_SOURCE.url} target="_blank" rel="noreferrer">{FOOD_SOURCE.title}</a>（確認2026年12月7日）。地域例の名称のみ参照。各県の食文化は<a href={FOOD_SOURCE.exploreUrl} target="_blank" rel="noreferrer">うちの郷土料理・地域検索</a>でさらに調べられます。特定の県だけの料理という意味ではありません。</p><h3>個別題材の追加確認</h3><p>群馬県：<a href={journeyRecord("food","gunma")?.sourceUrl} target="_blank" rel="noreferrer">おっきりこみ（農林水産省）</a>、<a href={journeyRecord("craft","gunma")?.sourceUrl} target="_blank" rel="noreferrer">伊勢崎絣（伊勢崎市）</a>、<a href={journeyRecord("place","gunma")?.sourceUrl} target="_blank" rel="noreferrer">桐生八木節まつり（桐生市）</a>。確認2026年12月7日。</p><h3>伝統的工芸品・名所と文化</h3><p>工芸品：<a href={CRAFT_SOURCE.url} target="_blank" rel="noreferrer">{CRAFT_SOURCE.title}</a>・<a href={CRAFT_SOURCE.additionalUrl} target="_blank" rel="noreferrer">過去の指定品目一覧</a>。各県の代表例を選びました。学習用分類は公式業種分類とは異なり、県境をまたぐ産地もあります。<a href={CRAFT_SOURCE.detailsUrl} target="_blank" rel="noreferrer">伝統工芸 青山スクエア</a>で詳しく調べられます。</p><p>名所・文化：<a href={PLACE_SOURCE.url} target="_blank" rel="noreferrer">{PLACE_SOURCE.title}</a>と既存テーマの公的資料を参照。個別リンクは下の一覧に掲載。行事の開催日・施設の現況を保証するものではありません。</p><details><summary>47県の名所・文化の参考資料</summary><ul>{journeyRecords.filter(r=>r.kind==="place").map(r=><li key={r.id}>{prefectureById.get(r.prefectureId)?.name}：<a href={r.sourceUrl} target="_blank" rel="noreferrer">{r.name}</a>（{r.checkedAt}参照）</li>)}</ul></details></>;
}
