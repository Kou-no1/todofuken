import { useRef, useState } from "react";
import { prefectures, prefectureById, JAPAN_BBOX } from "../../data/prefectures";
import { regions, regionById } from "../../data/regions";
import { atlasCategories, atlasTopics, type AtlasCategory } from "../../data/atlasTopics";
import { addAtlasProgress, loadAtlasProgress, mergeAtlasProgress, parseAtlasProgress, saveAtlasProgress, type AtlasProgress } from "../../utils/atlasProgress";
import "../../styles/atlas.css";
import { AgricultureCompare, FoodJourney, PrefectureFeatures, RegionalSources } from "./RegionalStudy";
import { journeyCounts, type JourneyCourse } from "../../utils/journeyMission";
import { JourneyGallery } from "./JourneyGallery";
import { JourneyArt } from "./JourneyArt";
import { PrefectureWorksheet } from "./PrefectureWorksheet";
import { prefecturePreview } from "../../data/prefecturePreview";
import { LandmarkExplorer, LandmarkSources } from "./LandmarkExplorer";
import { ArtworkReview } from "./ArtworkReview";
import { CapitalMapMode } from "./CapitalMapMode";
import { GeographyTest } from "./GeographyTest";
import { ProductionStudy } from "./ProductionStudy";
import { FeatureMapStudy } from "./FeatureMapStudy";
import { SongPractice } from "./SongPractice";
import { LearningPackGuide } from "./LearningPackGuide";
import "../../styles/learning-pack-guide.css";
import { LearningDashboard, LearningBackupPanel } from "./LearningDashboard";
import type {AtlasLaunchOptions} from "../../data/learningRoutes";

export type AtlasView = "atlas" | "themes" | "quiz" | "guide" | "compare" | "food" | "gallery" | "capital-map" | "geography-test" | "production" | "feature-map" | "song" | "learning" | "landmarks" | "worksheet";
type View = AtlasView;
const views = [
  { id: "atlas", name: "47都道府県ずかん", desc: "名前・形・県庁所在地" },
  { id: "themes", name: "テーマ地図", desc: "地形・農業・工業" },
  { id: "quiz", name: "地理ミッション", desc: "知ったことをたしかめる" },
  { id: "compare", name: "農業をくらべる", desc: "2県のデータを見くらべる" },
  { id: "food", name: "日本一周の旅", desc: "食・工芸・名所 141スタンプ" },
  { id: "gallery", name: "発見カード図鑑", desc: "141種類を自由にしらべる" },
  { id: "capital-map", name: "県庁所在地の地図", desc: "市区名・位置ピン" },
  { id: "geography-test", name: "総合地理テスト", desc: "10・30・50問と苦手の復習" },
  { id: "production", name: "産業・特産品", desc: "特産品・郷土料理・工業統計" },
  { id: "feature-map", name: "地形・工業地域マップ", desc: "山・川・平野・工業地域" },
  { id: "song", name: "歌でおぼえる", desc: "音源と47県の地図" },
  { id: "learning", name: "学習のきろく", desc: "分野・地方ごとにふりかえる" },
  { id: "landmarks", name: "名所・文化をめぐる", desc: "47県・141題材の図鑑と探究" }
] as const;

function Ruby({ text, reading }: { text: string; reading: string }) {
  return <ruby>{text}<rt>{reading}</rt></ruby>;
}

function AtlasMap({ region, selected, highlighted, onPick }: {
  region: string; selected?: string; highlighted?: readonly string[]; onPick?: (id: string) => void;
}) {
  const bounds = regionById.get(region)?.bbox ?? JAPAN_BBOX;
  const margin = 20;
  return <svg className="atlas-map" viewBox={`${bounds.x-margin} ${bounds.y-margin} ${bounds.width+margin*2} ${bounds.height+margin*2}`} aria-hidden="true">
    {prefectures.map(p => {
      const inScope = region === "all" || p.regionId === region;
      const marked = highlighted?.includes(p.id);
      const active = selected === p.id;
      return <path key={p.id} d={p.path} className={`atlas-shape${active ? " is-selected" : ""}${marked ? " is-marked" : ""}${!inScope || (highlighted && !marked && !active) ? " is-muted" : ""}`}
        vectorEffect="non-scaling-stroke" onClick={inScope && onPick ? () => onPick(p.id) : undefined} style={{cursor: inScope && onPick ? "pointer" : "default"}} />;
    })}
  </svg>;
}

export function AtlasMode({ onHome, initialView = "atlas",initialOptions }: { onHome: () => void; initialView?: View;initialOptions?:AtlasLaunchOptions }) {
  const [view, setView] = useState<View>(initialView);
  const [launchOptions,setLaunchOptions]=useState(initialOptions);
  const [region, setRegion] = useState("all");
  const [selected, setSelected] = useState<string>();
  const [landmarkScope,setLandmarkScope]=useState<{prefectureId?:string;landmarkId?:string}>({});
  const [journeyCourse,setJourneyCourse]=useState<JourneyCourse>(initialView==="food"?"mixed":"food");
  const [category, setCategory] = useState<AtlasCategory>("land");
  const [topicId, setTopicId] = useState(atlasTopics[0].id);
  const [progress, setProgress] = useState(loadAtlasProgress);
  const progressRef = useRef(progress);
  const [saveMessage, setSaveMessage] = useState("");
  const [quizIndex, setQuizIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [monochrome, setMonochrome] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const nextLock = useRef(false);
  const choiceLock = useRef(false);
  const question = atlasTopics[quizIndex];
  const active = selected ? prefectureById.get(selected) : undefined;
  const layerTopics = atlasTopics.filter(t => t.category === category);
  const topic = layerTopics.find(t => t.id === topicId) ?? layerTopics[0];
  const listed = prefectures.filter(p => region === "all" || p.regionId === region);
  const activeTopics = active ? atlasTopics.filter(t => t.prefectureIds.includes(active.id)) : [];
  const themeSolved = atlasTopics.filter(t => progress.solved.includes(t.id)).length;
  const collected = journeyCounts(progress.solved);

  const persist = (next: AtlasProgress) => {
    const merged = mergeAtlasProgress(mergeAtlasProgress(loadAtlasProgress(), progressRef.current), next);
    progressRef.current = merged;
    setProgress(merged);
    const saved = saveAtlasProgress(merged);
    setSaveMessage(saved ? "" : "この端末に保存できません。以前の記録形式が不明な場合も上書きしません。画面を閉じる前に保護者・先生向け画面からバックアップできます。");
    return saved;
  };
  const pick = (id: string) => {
    setSelected(id);
    persist(addAtlasProgress(progressRef.current, "visited", id));
  };
  const switchView = (next: View) => {
    if(next!==view)setLaunchOptions(undefined);
    if(next==="landmarks")setLandmarkScope({});
    setView(next);
    headingRef.current?.focus();
  };
  const openRegionalFood=(tab:"specialty"|"food",prefectureId?:string)=>{setLaunchOptions({industryTab:tab,foodPrefectureId:prefectureId});setView("production");headingRef.current?.focus();};
  const openLandmarks=(prefectureId?:string,landmarkId?:string)=>{setLaunchOptions(undefined);setLandmarkScope({prefectureId,landmarkId});setView("landmarks");headingRef.current?.focus();};
  const selectCategory = (next: AtlasCategory) => {
    setCategory(next);
    setTopicId(atlasTopics.find(t => t.category === next)!.id);
  };
  const selectAnswer = (index: number) => {
    if (choiceLock.current || answer !== null || finished) return;
    choiceLock.current = true;
    setAnswer(index);
    if (index === question.answerIndex) {
      setScore(n => n + 1);
      persist(addAtlasProgress(progressRef.current, "solved", question.id));
    }
    nextLock.current = false;
  };
  const nextQuestion = () => {
    if (nextLock.current || answer === null) return;
    nextLock.current = true;
    if (quizIndex === atlasTopics.length - 1) setFinished(true);
    else {
      setQuizIndex(i => i + 1);
      setAnswer(null);
      choiceLock.current = false;
    }
  };
  const restart = () => {
    setQuizIndex(0); setScore(0); setAnswer(null); setFinished(false);
    nextLock.current = false; choiceLock.current = false;
  };
  const downloadBackup = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progressRef.current, null, 2)], {type:"application/json"}));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "todofuken-atlas-backup.json"; document.body.appendChild(anchor); anchor.click(); anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importBackup = async (file?: File) => {
    if (!file) return;
    try {
      if (file.size > 100000) throw Error("size");
      const incoming = parseAtlasProgress(await file.text());
      if (!incoming) throw Error("schema");
      // Merge only validated atlas keys, never replace legacy puzzle/handwriting records.
      if (persist(incoming)) setSaveMessage("図鑑の記録を追加しました。");
    } catch { setSaveMessage("読み込めないファイルです。元の記録は変えていません。"); }
    finally { if (fileRef.current) fileRef.current.value = ""; }
  };

  return <main className={`atlas-screen${monochrome ? " atlas-monochrome" : ""}`}>
    <header className="atlas-header">
      <button type="button" onClick={onHome}>← ホーム</button>
      <span className="atlas-brand">まなびたね / 地球探検</span>
      <button type="button" aria-pressed={monochrome} onClick={() => setMonochrome(v => !v)}>{monochrome ? "色あり" : "白黒表示"}</button>
    </header>
    <div className="atlas-body">
      <section className="atlas-hero">
        <div><p className="atlas-kicker">47 PREFECTURES · JAPAN ATLAS</p><h1 ref={headingRef} tabIndex={-1}>日本地図ずかん</h1>
          <p>形から場所へ。場所から、日本のくらしへ。</p></div>
        <div className="atlas-stats"><div><span>見た都道府県</span><strong>{progress.visited.length}<small> / 47</small></strong></div>
          <div><span>正解したミッション</span><strong>{themeSolved}<small> / {atlasTopics.length}</small></strong></div><div><span>旅のスタンプ</span><strong>{collected.total}<small> / 141</small></strong></div></div>
      </section>
      <nav aria-label="図鑑の学び方" className="atlas-nav">
        {views.map(v => <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => switchView(v.id)}><strong>{v.name}</strong><small>{v.desc}</small></button>)}
      </nav>
      {saveMessage && <p className="atlas-notice" role="status">{saveMessage}</p>}
      {view === "atlas" && <section className="atlas-layout" aria-label="都道府県ずかん">
        <div className="atlas-panel">
          <h2>地図からえらぶ</h2><p>地方をえらぶと地図が拡大するよ。県名のボタンからも選べます。</p>
          <div className="atlas-options" aria-label="地方をえらぶ">
            <button type="button" aria-pressed={region === "all"} onClick={() => {setRegion("all");setSelected(undefined);}}>全国</button>
            {regions.map(r => <button key={r.id} type="button" aria-pressed={region === r.id} onClick={() => {setRegion(r.id);setSelected(undefined);}}>{r.name}</button>)}
          </div>
          <AtlasMap region={region} selected={selected} onPick={pick} />
          <p className="atlas-caption">学習用の簡略地図です。一部の離島を省略しています。</p>
        </div>
        <div className="atlas-panel">
          <h2>県名カード <span className="atlas-caption">({listed.length}件)</span></h2>
          {active ? <div className="atlas-detail" aria-live="polite"><div className="atlas-kicker">{regionById.get(active.regionId)?.name}</div>
            <svg className="atlas-silhouette" viewBox={`${active.bbox.x-4} ${active.bbox.y-4} ${active.bbox.width+8} ${active.bbox.height+8}`} aria-hidden="true"><path d={active.path} /></svg>
            <h3><Ruby text={active.name} reading={active.kana}/></h3>
            <JourneyArt id={"prefecture-"+active.id}/><p>県庁所在地：<strong><Ruby text={active.capital} reading={active.capitalKana}/></strong></p><JourneyArt id={"capital-"+active.id}/>
            {activeTopics.length > 0 && <div className="atlas-related">{activeTopics.map(t => <button key={t.id} type="button" onClick={() => {setCategory(t.category);setTopicId(t.id);switchView("themes");}}><Ruby text={t.title} reading={t.reading}/> をしらべる →</button>)}</div>}
            <div className="atlas-options"><button type="button" onClick={()=>switchView("worksheet")}>この県の探究ワークをつくる</button></div>
            <PrefectureFeatures id={active.id} onCompare={()=>switchView("compare")} onTravel={kind=>{setJourneyCourse(kind);switchView("food");}} onProduction={()=>openRegionalFood("specialty",active.id)} onFoodAtlas={()=>openRegionalFood("food",active.id)} onLandmarks={openLandmarks}/>
            <span className="atlas-caption">✓ 図鑑で見た県</span>
          </div> : <p className="atlas-detail">地図や県名を押して、形と県庁所在地を見てみよう。</p>}
          <div className="atlas-pref-list" aria-label="県名一覧">{listed.map(p => {const preview=prefecturePreview(p.id);return <button key={p.id} type="button" aria-pressed={selected === p.id} onClick={() => pick(p.id)}><span className="atlas-pref-visual" aria-hidden="true"><svg className="atlas-pref-mini-map" viewBox={`${p.bbox.x-4} ${p.bbox.y-4} ${p.bbox.width+8} ${p.bbox.height+8}`}><path d={p.path}/></svg>{preview&&<JourneyArt id={preview.id} variant="thumb" caption={false}/>}</span><Ruby text={p.name} reading={p.kana}/>{preview&&<small className="atlas-pref-preview-label">{preview.name}{preview.status==="candidate"?"（制作候補）":""}</small>}{progress.visited.includes(p.id) && <span aria-label="見た">✓</span>}</button>;})}</div>
        </div>
      </section>}
      {view === "worksheet" && active && <PrefectureWorksheet key={active.id} id={active.id} onBack={()=>switchView("atlas")}/>}
      {view === "worksheet" && !active && <section className="atlas-panel"><button type="button" onClick={()=>switchView("atlas")}>県を選ぶ</button></section>}
      {view === "themes" && <section className="atlas-layout">
        <div className="atlas-panel"><h2>日本の特色をさがそう</h2>
          <div className="atlas-options">{atlasCategories.map(c => <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => selectCategory(c.id)}><Ruby text={c.label} reading={c.reading}/></button>)}</div>
          <AtlasMap region="all" highlighted={topic.prefectureIds}/>
          <p className="atlas-caption">太い輪郭はこのカードに関係する県。正確な分布・施設位置や生産量は示していません。</p>
          <p><strong>関係する県：</strong>{topic.prefectureIds.map(id => prefectureById.get(id)?.name).join("・")}</p>
        </div>
        <div className="atlas-panel"><h2>発見カード</h2><p>まずは {layerTopics.length} 件の例を見てみよう。</p>
          <div className="atlas-topic-list">{layerTopics.map(t => <button key={t.id} type="button" aria-pressed={topic.id === t.id} onClick={() => setTopicId(t.id)}><Ruby text={t.title} reading={t.reading}/><span>→</span></button>)}</div>
          <article className="atlas-detail" aria-live="polite"><h3><Ruby text={topic.title} reading={topic.reading}/></h3><JourneyArt id={"theme-"+topic.id}/><p>{topic.summary}</p><p className="atlas-caption">出典：{topic.source.title}（{topic.source.checkedAt}確認）</p></article>
          <button type="button" className="atlas-primary" onClick={() => switchView("quiz")}>ミッションでたしかめる →</button>
        </div>
      </section>}
      {view === "quiz" && <section className="atlas-panel atlas-quiz" aria-label="地理ミッション">
        {finished ? <div aria-live="polite"><p className="atlas-kicker">MISSION COMPLETE</p><h2>ミッションおつかれさま！</h2><p className="atlas-score">{score} / {atlasTopics.length} 問正解</p><p>見つけたことを、もう一度地図でたしかめよう。</p>
          <div className="atlas-options"><button type="button" onClick={restart}>もう一回</button><button type="button" onClick={() => switchView("themes")}>テーマ地図へ</button></div></div> :
        <><p className="atlas-kicker">MISSION {quizIndex+1} / {atlasTopics.length}</p><progress value={quizIndex} max={atlasTopics.length} aria-label="ミッションの進み具合"/><h2>{question.question}</h2>
          <div className="atlas-answers">{question.choices.map((choice, i) => <button key={choice} type="button" disabled={answer !== null}
            className={answer !== null && i === question.answerIndex ? "correct" : answer === i ? "incorrect" : ""} onClick={() => selectAnswer(i)}>{choice}{answer !== null && i === question.answerIndex ? " ✓ 正解" : answer === i ? " ×" : ""}</button>)}</div>
          {answer !== null && <div className="atlas-feedback" role="status"><strong>{answer === question.answerIndex ? "正解！" : "ここでおぼえよう"}</strong><p>{question.summary}</p><JourneyArt id={"theme-"+question.id}/></div>}
          {answer !== null && <button type="button" className="atlas-primary" onClick={nextQuestion}>{quizIndex === atlasTopics.length-1 ? "結果を見る" : "つぎの問題"} →</button>}
        </>}
      </section>}
      {view === "compare" && <AgricultureCompare initialId={selected}/>}
      {view === "food" && <FoodJourney initialCourse={journeyCourse} solved={progress.solved} onSolve={id=>{persist(addAtlasProgress(progressRef.current,"solved",id));}} onExplore={id=>{setRegion("all");pick(id);switchView("atlas");}}/>}
      {view === "gallery" && <JourneyGallery onFoodAtlas={()=>openRegionalFood("food")} onLandmarks={()=>openLandmarks()} solved={progress.solved} onExplore={id=>{setRegion("all");pick(id);switchView("atlas");}} onTravel={kind=>{setJourneyCourse(kind);switchView("food");}}/>}
      {view === "capital-map" && <CapitalMapMode initialMode={launchOptions?.capitalMode}/>}
      {view === "geography-test" && <GeographyTest initialCategory={launchOptions?.geoCategory} initialCount={launchOptions?.geoCount}/>}
      {view === "production" && <ProductionStudy initialTab={launchOptions?.industryTab} initialPrefectureId={launchOptions?.foodPrefectureId} initialId={selected} onExplore={id=>{setRegion("all");pick(id);switchView("atlas");}}/>}
      {view === "feature-map" && <FeatureMapStudy initialKind={launchOptions?.featureKind}/>}
      {view === "song" && <SongPractice/>}
      {view === "learning" && <LearningDashboard onNavigate={switchView} onHome={onHome}/>}
      {view === "landmarks" && <LandmarkExplorer key={(landmarkScope.prefectureId??"all")+":"+(landmarkScope.landmarkId??"")} initialPrefectureId={landmarkScope.prefectureId} initialLandmarkId={landmarkScope.landmarkId} onExplore={id=>{setRegion("all");pick(id);switchView("atlas");}}/>}
      {view === "guide" && <section className="atlas-panel atlas-guide">
        <h2>保護者・先生へ</h2><p>都道府県の形・位置・県名・県庁所在地を結びつけた後、地域の特色を学ぶための教材です。既存パズルや練習はすべて従来どおり利用できます。</p>
        <h3>家庭や授業での使い方</h3><ol><li>まず地方別「覚えるモード」で形と場所を確かめる。</li><li>日本地図ずかんで県名・県庁所在地を見て、テーマ地図の特色を比べる。</li><li>紙に考えを書き、パズルや地理ミッションで振り返る。速さだけで評価しない。</li></ol>
        <h3>図鑑の学習記録</h3><p>「見た都道府県」は選択した県の数、「正解したミッション」はテーマ問題のうち一度でも正解した数、「旅のスタンプ」は郷土食・伝統的工芸品・名所や文化の問題に正解した種類数（各47、計141）です。定着度や成績を判定するものではありません。端末内だけに保存し、外部には送信しません。</p>
        <p>下のバックアップには新しい図鑑の記録だけが含まれます。既存のパズル・なぞり書き・タイム記録・県庁所在地の地図トレーニング記録・総合地理テスト記録・地形工業地域マップの記録は対象外です。復元は加算方式で既存図鑑記録を消しません。</p>
        <div className="atlas-options"><button type="button" onClick={downloadBackup}>図鑑記録を保存（JSON）</button><button type="button" onClick={() => fileRef.current?.click()}>図鑑記録を読み込む</button><input id="atlas-backup-file" ref={fileRef} type="file" accept=".json,application/json" hidden onChange={e => void importBackup(e.target.files?.[0])}/></div>
        <LearningBackupPanel onRestored={()=>{const next=mergeAtlasProgress(progressRef.current,loadAtlasProgress());progressRef.current=next;setProgress(next);}}/>
        <LearningPackGuide onNavigate={switchView}/>
        <h3>紙とデジタルの連動・無料見本</h3><p>下の1枚を印刷して、テーマ地図と合わせて学べます。紙だけで取り組めるよう、先生・保護者が読み上げるヒントも記載しています。</p>
        <div className="atlas-print-sample"><p className="atlas-kicker">まなびたね 学習パックシリーズ / 無料見本 v0.1</p><h2>日本の特色 発見シート</h2><p>地図帳や「日本地図ずかん」のテーマ地図を使おう。</p><div className="atlas-print-map"><AtlasMap region="all"/><div><strong>地図に書きこもう</strong><p>富士山に△、琵琶湖に○、青森県に斜線を入れてみよう。</p><p className="atlas-caption">学習用簡略地図。一部の離島は省略しています。</p></div></div><p>1. 富士山がまたがる2つの県は？</p><div className="atlas-write-line"/><p>2. 琵琶湖がある県は？</p><div className="atlas-write-line"/><p>3. 津軽地方のりんごづくりを紹介した県は？</p><div className="atlas-write-line"/><p>4. 県境や地形とくらしの関係について、気づいたことを書こう。</p><div className="atlas-print-observation"><div><strong>見つけた地形・場所</strong><div className="atlas-write-tall"/></div><div><strong>くらし・産業とのつながり</strong><div className="atlas-write-tall"/></div></div><details><summary>保護者・先生用の答えとヒント</summary><p>1. 山梨県・静岡県　2. 滋賀県　3. 青森県。4は理由や気づきを自由に記述。ヒント：地図帳で山と湖、県境の位置を確認し、身近な産地表示も見てみましょう。</p></details></div>
        <button type="button" className="atlas-primary" onClick={() => window.print()}>無料見本を印刷</button>
        <h3>出典・地図について</h3><p>都道府県境界は既存アプリの学習用簡略データを再利用しています。テーマ地図は公的資料から選んだ代表例で、全国の統計や分布図ではありません。</p><ul>{atlasTopics.map(t => <li key={t.id}><a href={t.source.url} target="_blank" rel="noreferrer">{t.source.title}</a>（{t.source.checkedAt}確認）</li>)}</ul>
        <RegionalSources/>
        <LandmarkSources/>
        <ArtworkReview/>
      </section>}
      <footer className="atlas-footer"><span>まなびたね · 地球探検シリーズ</span>{view !== "guide" && <button type="button" onClick={() => switchView("guide")}>保護者・先生へ</button>}</footer>
    </div>
  </main>;
}
