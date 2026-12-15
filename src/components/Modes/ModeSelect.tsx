import { lastPuzzle, type PuzzleChoice } from "../../utils/lastPuzzle";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ReactNode, RefObject } from "react";
import { loadBestTime } from "../../hooks/useBestTime";
import { formatClock } from "../../utils/timeFormat";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import { getJapanDateKey, getReviewPrefectureIds } from "../../utils/learningProgress";
import { loadAtlasProgress } from "../../utils/atlasProgress";
import { journeyCounts } from "../../utils/journeyMission";
import { prefectures, JAPAN_BBOX } from "../../data/prefectures";
import { getRegionColor } from "../../data/regionColors";
import { JourneyArt } from "./JourneyArt";
import { CurriculumNavigator } from "./CurriculumNavigator";
import type { AtlasView } from "./AtlasMode";
import "../../styles/flagship-home.css";

type ModeCardProps = {
  className: string;
  emoji: string;
  label: ReactNode;
  title: ReactNode;
  description: ReactNode;
  meta: ReactNode;
  onClick: () => void;
  style?: CSSProperties;
  isLaunchLocked?: boolean;
  isLaunching?: boolean;
  onLaunchAnimationEnd?: () => void;
};

type ModeSelectProps = {
  onResume: (choice: PuzzleChoice) => void;
  onNationalLearn: () => void;
  onNationalTimeAttack: () => void;
  onNationalColorTimeAttack: () => void;
  onRegionLearn: () => void;
  onRegionTimeAttack: () => void;
  onCapitalQuiz: () => void;
  onDaily: () => void;
  onReview: () => void;
  onHandwriting: () => void;
  onAtlas: (view?: AtlasView) => void;
  onAdultGuide: () => void;
};

const ONBOARDING_SEEN_KEY = "todofuken:onboarding:v1:seen";

type OnboardingOverlayProps = {
  onClose: () => void;
  startButtonRef: RefObject<HTMLButtonElement | null>;
};

function OnboardingOverlay({ onClose, startButtonRef }: OnboardingOverlayProps) {
  const dialogRef = useRef<HTMLElement | null>(null);
  useDialogFocus(dialogRef);
  return (
    <div className="onboarding-backdrop" role="presentation">
      <section
        ref={dialogRef}
        className="onboarding-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        aria-describedby="onboarding-description"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            onClose();
          }
        }}
      >
        <button type="button" className="onboarding-close" aria-label="遊び方をとじる" onClick={onClose}>
          ×
        </button>
        <p className="onboarding-kicker">はじめての人へ</p>
        <h2 id="onboarding-title">ピースを地図にはめよう！</h2>
        <p id="onboarding-description" className="onboarding-copy">
          ピースをタップして、その形が合う場所までドラッグしよう。近くに行くと、すっとはまるよ。
        </p>

        <div className="onboarding-demo" aria-hidden="true">
          <div className="demo-map-slot">
            <span>地図の枠</span>
          </div>
          <div className="demo-piece">県</div>
          <div className="demo-pointer" />
          <div className="demo-spark demo-spark-one" />
          <div className="demo-spark demo-spark-two" />
        </div>

        <ol className="onboarding-steps" aria-label="遊び方の手順">
          <li>
            <strong>1</strong>
            <span>ピースを選ぶ</span>
          </li>
          <li>
            <strong>2</strong>
            <span>地図まで運ぶ</span>
          </li>
          <li>
            <strong>3</strong>
            <span>はまると正解！</span>
          </li>
        </ol>

        <div className="onboarding-actions">
          <button type="button" className="secondary-button onboarding-skip" onClick={onClose}>
            スキップ
          </button>
          <button type="button" className="primary-button onboarding-start" onClick={onClose} ref={startButtonRef}>
            はじめる
          </button>
        </div>
      </section>
    </div>
  );
}

function ModeCard({
  className,
  emoji,
  label,
  title,
  description,
  meta,
  onClick,
  style,
  isLaunchLocked = false,
  isLaunching = false,
  onLaunchAnimationEnd
}: ModeCardProps) {
  return (
    <button
      type="button"
      className={`${className}${isLaunching ? " is-launching" : ""}${isLaunchLocked ? " is-launch-locked" : ""}`}
      style={style}
      aria-disabled={isLaunchLocked || undefined}
      data-launching={isLaunching || undefined}
      onClick={onClick}
      onAnimationEnd={(event) => {
        if (isLaunching && event.animationName === "mode-card-launch" && event.elapsedTime >= 0.32) {
          onLaunchAnimationEnd?.();
        }
      }}
    >
      <span className="mode-card-top">
        <span className="mode-emoji" aria-hidden="true">
          {emoji}
        </span>
        <span className="mode-label">{label}</span>
      </span>
      <strong>{title}</strong>
      <span className="mode-description">{description}</span>
      <small className="mode-meta">{meta}</small>
    </button>
  );
}

function RubyText({ label, kana }: { label: string; kana: string }) {
  return (
    <ruby>
      {label}
      <rt>{kana}</rt>
    </ruby>
  );
}

export function ModeSelect({
  onResume,
  onNationalLearn,
  onNationalTimeAttack,
  onNationalColorTimeAttack,
  onRegionLearn,
  onRegionTimeAttack,
  onCapitalQuiz,
  onDaily,
  onReview,
  onHandwriting,
  onAtlas,
  onAdultGuide
}: ModeSelectProps) {
  const [previous] = useState(lastPuzzle);
  const quickStart = useRef<HTMLButtonElement>(null);
  const nationalBest = loadBestTime("prefecture-national");
  const nationalColorBest = loadBestTime("prefecture-national-color");
  const learnBest = loadBestTime("prefecture-learn-national");
  const quizBest = loadBestTime("capital-quiz");
  const [today, setToday] = useState(getJapanDateKey);
  const dailyBest = loadBestTime("prefecture-daily", undefined, today);
  const reviewCount = getReviewPrefectureIds().length;
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [launchingMode, setLaunchingMode] = useState<string | null>(null);
  const launchActionRef = useRef<(() => void) | null>(null);
  const launchTimerRef = useRef<number | null>(null);
  const isLaunchLockedRef = useRef(false);
  const onboardingStartRef = useRef<HTMLButtonElement | null>(null);
  const puzzleHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const atlasProgress = loadAtlasProgress();
  const discovery = journeyCounts(atlasProgress.solved);
  const visited = new Set(atlasProgress.visited);
  const jumpToPuzzle = () => { puzzleHeadingRef.current?.focus({preventScroll:true}); puzzleHeadingRef.current?.scrollIntoView({block:"start",behavior:"instant"}); };

  useEffect(() => {
    const updateDate = () => setToday(getJapanDateKey());
    const interval = window.setInterval(updateDate, 60_000);
    document.addEventListener("visibilitychange", updateDate);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", updateDate);
    };
  }, []);

  const finishLaunch = () => {
    if (!isLaunchLockedRef.current) {
      return;
    }

    if (launchTimerRef.current !== null) {
      window.clearTimeout(launchTimerRef.current);
      launchTimerRef.current = null;
    }

    const action = launchActionRef.current;
    launchActionRef.current = null;
    isLaunchLockedRef.current = false;
    setLaunchingMode(null);
    action?.();
  };

  const startLaunch = (modeId: string, action: () => void) => {
    if (isLaunchLockedRef.current) {
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    isLaunchLockedRef.current = true;
    launchActionRef.current = action;
    setLaunchingMode(modeId);
    // The flagship home no longer uses the long launch animation.
    launchTimerRef.current = window.setTimeout(finishLaunch, reduced ? 0 : 100);
  };

  useEffect(() => {
    return () => {
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(ONBOARDING_SEEN_KEY) !== "1") {
        setShowOnboarding(true);
      }
    } catch {
      setShowOnboarding(true);
    }
  }, []);

  useEffect(() => {
    if (!showOnboarding) {
      return;
    }

    const focusTimer = window.setTimeout(() => {
      onboardingStartRef.current?.focus();
    }, 60);

    return () => window.clearTimeout(focusTimer);
  }, [showOnboarding]);

  const closeOnboarding = () => {
    try {
      window.localStorage.setItem(ONBOARDING_SEEN_KEY, "1");
    } catch {
      // localStorageが使えない環境でも、今の画面では閉じられるようにする。
    }

    setShowOnboarding(false);
    requestAnimationFrame(() => quickStart.current?.focus({preventScroll:true}));
  };

  return (
    <main className="home-screen flagship-home">
      {showOnboarding ? <OnboardingOverlay onClose={closeOnboarding} startButtonRef={onboardingStartRef} /> : null}
      <div className="flagship-content">
      <header className="flagship-topbar">
        <div className="flagship-brand"><span>まなびたね</span><small>地球探検シリーズ</small></div>
      </header>
      <section className="flagship-hero" aria-labelledby="home-title">
        <div className="flagship-hero-copy">
          <p className="flagship-eyebrow">JAPAN DISCOVERY ATLAS</p>
          <h1 id="home-title"><ruby>都道府県<rt>とどうふけん</rt></ruby><span>パズル</span></h1>
          <p className="flagship-subtitle">日本地理大図鑑</p>
          <p className="flagship-intro">47都道府県を、遊んで、調べて、旅しよう。</p>
        </div>
        <div className="flagship-map-wrap">
          <svg className="flagship-map" viewBox={`${JAPAN_BBOX.x-20} ${JAPAN_BBOX.y-20} ${JAPAN_BBOX.width+40} ${JAPAN_BBOX.height+40}`} aria-hidden="true">
            {prefectures.map(p=><path key={p.id} d={p.path} fill={getRegionColor(p.regionId).main} className={discovery.prefectureCounts[p.id]===3?"flagship-map-complete":visited.has(p.id)?"flagship-map-visited":"flagship-map-unvisited"} vectorEffect="non-scaling-stroke"/>)}
          </svg>
          <span className="flagship-map-note">6地方・47都道府県<br/>学習用の簡略地図</span>
        </div>
        <div className="flagship-progress" aria-label="自分の学習記録">
          <div className="flagship-stat"><span>ずかんで見た県</span><strong>{atlasProgress.visited.length}<small> / 47</small></strong><progress value={atlasProgress.visited.length} max={47} aria-label="図鑑で見た都道府県数"/></div>
          <div className="flagship-stat"><span>旅のスタンプ</span><strong>{discovery.total}<small> / 141</small></strong><progress value={discovery.total} max={141} aria-label="旅で獲得したスタンプ数"/></div>
          <div className="flagship-stat"><span>3つ集めた県</span><strong>{discovery.complete}<small> / 47</small></strong><progress value={discovery.complete} max={47} aria-label="3種類のスタンプを獲得した都道府県数"/></div>
        </div>
      </section>
      <section className="quick-puzzle" aria-label="すぐパズル">
        <button ref={quickStart} type="button" className="quick-start" disabled={launchingMode !== null}
          onClick={() => startLaunch("quick", previous ? () => onResume(previous) : onNationalLearn)}>
          <span aria-hidden="true" className="quick-play">▶</span>
          <span>{previous ? <>つづきから<small>（{previous.label}）</small></> : "全国パズルをはじめる"}</span>
        </button>
        <div className="quick-options">
          <button type="button" disabled={launchingMode !== null}
            onClick={() => startLaunch("region-learn", onRegionLearn)}>地方をえらぶ</button>
          <button type="button" disabled={launchingMode !== null} onClick={jumpToPuzzle}>モードをえらぶ</button>
        </div>
      </section>
        <button type="button" className="flagship-help" onClick={() => setShowOnboarding(true)}>遊び方をもう一回</button>
      <CurriculumNavigator locked={launchingMode!==null} onStart={route=>route==="puzzle"?startLaunch("curriculum-puzzle",onNationalLearn):startLaunch("curriculum-"+route,()=>onAtlas(route))} onFree={()=>{const heading=document.getElementById("flagship-explore-title");heading?.focus({preventScroll:true});heading?.scrollIntoView({block:"start",behavior:"instant"});}}/>
      <section className="flagship-section" aria-labelledby="flagship-explore-title">
        <div className="flagship-section-title"><p>EXPLORE JAPAN</p><h2 id="flagship-explore-title" tabIndex={-1}>何を学ぶ？</h2><span>大きなカードを押すと、すぐに始められるよ。</span></div>
        <div className="flagship-destinations">
          <button type="button" className="home-destination destination-puzzle" data-view="puzzle" disabled={launchingMode!==null} onClick={jumpToPuzzle}>
            <span className="destination-visual" aria-hidden="true"><svg viewBox="0 0 160 96"><g transform="translate(0 -1)"><path d="M12 12h39v13c0 9 16 9 16 0V12h35v29H88c-9 0-9 16 0 16h14v28H67V73c0-9-16-9-16 0v12H12V57h12c9 0 9-16 0-16H12z" fill="currentColor" opacity=".92"/><path d="M117 12h31v29h-10c-9 0-9 16 0 16h10v28h-31V57h-10c-9 0-9-16 0-16h10z" fill="currentColor" opacity=".45"/></g></svg></span>
            <strong>パズルでおぼえる</strong><span>形・名前・場所の練習</span><small>全国・地方別 / 6つのモード</small><span className="destination-arrow" aria-hidden="true">↘</span>
          </button>
          <button type="button" className="home-destination destination-atlas atlas-shortcut" data-view="atlas" disabled={launchingMode!==null} onClick={()=>startLaunch("atlas",()=>onAtlas("atlas"))}>
            <span className="destination-visual destination-map" aria-hidden="true"><svg viewBox={`${JAPAN_BBOX.x-20} ${JAPAN_BBOX.y-20} ${JAPAN_BBOX.width+40} ${JAPAN_BBOX.height+40}`}>{prefectures.map(p=><path key={p.id} d={p.path} fill={getRegionColor(p.regionId).main} stroke="#315e74" strokeWidth="1" vectorEffect="non-scaling-stroke"/>)}</svg></span>
            <strong>47県をしらべる</strong><span>県庁所在地・農業・文化</span><small>47県の特色を調べる</small><span className="destination-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="home-destination destination-journey" data-view="food" disabled={launchingMode!==null} onClick={()=>startLaunch("food",()=>onAtlas("food"))}>
            <span className="destination-visual destination-art-strip" aria-hidden="true"><JourneyArt id="food-hokkaido" variant="thumb" caption={false}/><span className="destination-passport-preview"><span>旅の手帳</span><span className="destination-stamp">食</span><span className="destination-stamp">旅</span></span></span>
            <strong>日本一周の旅へ</strong><span>食・工芸・名所をめぐる</span><small>スタンプ {discovery.total}/141</small><span className="destination-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="home-destination destination-gallery" data-view="gallery" disabled={launchingMode!==null} onClick={()=>startLaunch("gallery",()=>onAtlas("gallery"))}>
            <span className="destination-visual destination-art-strip" aria-hidden="true"><JourneyArt id="food-gunma" variant="thumb" caption={false}/><JourneyArt id="landmark-gunma-tomioka" variant="thumb" caption={false}/></span>
            <strong>発見カードでしらべる</strong><span>全国の食・工芸・名所</span><small>発見カード・名所を調べる</small><span className="destination-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="home-destination destination-production" data-view="production" disabled={launchingMode!==null} onClick={()=>startLaunch("production",()=>onAtlas("production"))}>
            <span className="destination-visual destination-art-strip" aria-hidden="true"><JourneyArt id="specialty-hokkaido" variant="thumb" caption={false}/><JourneyArt id="specialty-yamagata" variant="thumb" caption={false}/></span>
            <strong>特産品・産業をしらべる</strong><span>47県の産品・工業統計</span><small>絵と数字で地域をくらべる</small><span className="destination-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="home-destination destination-test" data-view="geography-test" disabled={launchingMode!==null} onClick={()=>startLaunch("geography-test",()=>onAtlas("geography-test"))}>
            <span className="destination-visual destination-quiz-preview" aria-hidden="true"><span>群馬県の県庁所在地は？</span><span><b>A</b> 前橋市</span><span><b>B</b> 水戸市</span></span>
            <strong>地理テストに挑戦</strong><span>形・地理・産業を確かめる</span><small>10・30・50問 / 苦手復習</small><span className="destination-arrow" aria-hidden="true">→</span>
          </button>
        </div>
        <div className="flagship-secondary">
          <button type="button" data-view="compare" disabled={launchingMode!==null} onClick={()=>startLaunch("compare",()=>onAtlas("compare"))}><span className="secondary-visual secondary-bars" aria-hidden="true"><i/><i/><i/></span><span><strong>農業をくらべる</strong><small>2県のデータを比較</small></span><span aria-hidden="true">→</span></button>
          <button type="button" data-view="themes" disabled={launchingMode!==null} onClick={()=>startLaunch("themes",()=>onAtlas("themes"))}><span className="secondary-visual" aria-hidden="true">地</span><span><strong>テーマ地図</strong><small>地形・農業・工業の例</small></span><span aria-hidden="true">→</span></button>
          <button type="button" data-view="quiz" disabled={launchingMode!==null} onClick={()=>startLaunch("quiz",()=>onAtlas("quiz"))}><span className="secondary-visual" aria-hidden="true">問</span><span><strong>地理ミッション</strong><small>学んだことを確かめる</small></span><span aria-hidden="true">→</span></button>
          <button type="button" data-view="capital-map" disabled={launchingMode!==null} onClick={()=>startLaunch("capital-map",()=>onAtlas("capital-map"))}><span className="secondary-visual" aria-hidden="true">都</span><span><strong>県庁所在地の地図</strong><small>市区名と位置を学ぶ</small></span><span aria-hidden="true">→</span></button>
          <button type="button" data-view="feature-map" disabled={launchingMode!==null} onClick={()=>startLaunch("feature-map",()=>onAtlas("feature-map"))}><span className="secondary-visual" aria-hidden="true">山</span><span><strong>地形・工業地域マップ</strong><small>山・川・平野・工業地域</small></span><span aria-hidden="true">→</span></button>
          <button type="button" data-view="landmarks" disabled={launchingMode!==null} onClick={()=>startLaunch("landmarks",()=>onAtlas("landmarks"))}><span className="secondary-visual secondary-landmark-preview" aria-hidden="true"><JourneyArt id="landmark-saitama-nagatoro" variant="thumb" caption={false}/></span><span><strong>名所・文化をめぐる</strong><small>全国141名所・探究パスポート</small></span><span aria-hidden="true">→</span></button>
          <button type="button" data-view="song" disabled={launchingMode!==null} onClick={()=>startLaunch("song",()=>onAtlas("song"))}><span className="secondary-visual" aria-hidden="true">歌</span><span><strong>歌でおぼえる</strong><small>音楽に合わせて47県の地図</small></span><span aria-hidden="true">→</span></button>
          <button type="button" data-view="learning" disabled={launchingMode!==null} onClick={()=>startLaunch("learning",()=>onAtlas("learning"))}><span className="secondary-visual" aria-hidden="true">録</span><span><strong>学習のきろく</strong><small>地方・分野別の進み具合</small></span><span aria-hidden="true">→</span></button>
          <button type="button" data-view="map-skills" disabled={launchingMode!==null} onClick={()=>startLaunch("map-skills",()=>onAtlas("map-skills"))}><span className="secondary-visual" aria-hidden="true">↑北</span><span><strong>地図探検ラボ</strong><small>方位・縮尺・距離を読み取る</small></span><span aria-hidden="true">→</span></button>
          <button type="button" data-view="layered-atlas" disabled={launchingMode!==null} onClick={()=>startLaunch("layered-atlas",()=>onAtlas("layered-atlas"))}><span className="secondary-visual secondary-bars" aria-hidden="true"><i/><i/><i/></span><span><strong>重ねてくらべる日本地図</strong><small>地形・農業・工業を見くらべる</small></span><span aria-hidden="true">→</span></button>
        </div>
      </section>
      <section className="flagship-section" aria-labelledby="flagship-daily-title">
        <div className="flagship-section-title"><p>YOUR PRACTICE</p><h2 id="flagship-daily-title">今日の練習</h2><span>少しずつ、じぶんのペースで。</span></div>
        <div className="learning-shortcuts flagship-shortcuts" aria-label="練習のショートカット">
          <button type="button" className="learning-shortcut daily-shortcut" disabled={launchingMode !== null} onClick={() => startLaunch("daily", onDaily)}>
            <span className="practice-mark" aria-hidden="true">5</span><span><strong>今日の5県</strong><small>{dailyBest ? `今日もクリア！ ベスト ${formatClock(dailyBest.bestTimeSeconds)}` : "毎日かわる5ピースにちょうせん"}</small></span><span className="shortcut-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="learning-shortcut review-shortcut" disabled={reviewCount === 0 || launchingMode !== null} onClick={() => startLaunch("review", onReview)}>
            <span className="practice-mark" aria-hidden="true">復</span><span><strong>もう一回練習</strong><small>{reviewCount > 0 ? `ふくしゅう ${reviewCount}県 · 5県ずつ` : "まちがえた県がここに集まるよ"}</small></span><span className="shortcut-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="learning-shortcut handwriting-shortcut" disabled={launchingMode !== null} onClick={() => startLaunch("handwriting", onHandwriting)}>
            <span className="practice-mark" aria-hidden="true">字</span><span><strong>漢字のなぞりがき</strong><small>県名・市名を1文字ずつ練習</small></span><span className="shortcut-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </section>
      <section className="flagship-section flagship-puzzles" aria-labelledby="flagship-puzzle-title">
        <div className="flagship-section-title"><p>PUZZLE & QUIZ</p><h2 ref={puzzleHeadingRef} tabIndex={-1} id="flagship-puzzle-title">パズル・県庁所在地</h2><span>はじめてなら地方で覚えるモードから。慣れたらタイムアタックへ。</span></div>
        <div className="mode-grid" aria-label="パズル・県庁所在地のモードを選ぶ">
        <ModeCard
          className="mode-card mode-orange"
          emoji="🌈"
          label="地方で覚える"
          title="少しずつ練習"
          description="赤いガイドつきで地方ごとに覚える"
          meta="北海道・東北から九州・沖縄まで"
          isLaunchLocked={launchingMode !== null}
          isLaunching={launchingMode === "region-learn"}
          onLaunchAnimationEnd={finishLaunch}
          onClick={() => startLaunch("region-learn", onRegionLearn)}
        />
        <ModeCard
          className="mode-card mode-green"
          emoji="🧭"
          label="覚えるモード"
          title="全国を練習"
          description="赤いガイドを見ながら形と場所を覚える"
          meta={learnBest ? `練習ベスト ${formatClock(learnBest.bestTimeSeconds)}` : "ゆっくり練習"}
          isLaunchLocked={launchingMode !== null}
          isLaunching={launchingMode === "national-learn"}
          onLaunchAnimationEnd={finishLaunch}
          onClick={() => startLaunch("national-learn", onNationalLearn)}
        />
        <ModeCard
          className="mode-card mode-orange"
          style={{ "--card-accent": "#FF7A1A" } as CSSProperties}
          emoji="🎨"
          label="カラーで練習"
          title="全国カラーモード"
          description="ちほうのいろをヒントに47ピースにちょうせん"
          meta={nationalColorBest ? `カラーベスト ${formatClock(nationalColorBest.bestTimeSeconds)}` : "いろありでれんしゅう"}
          isLaunchLocked={launchingMode !== null}
          isLaunching={launchingMode === "national-color-time-attack"}
          onLaunchAnimationEnd={finishLaunch}
          onClick={() => startLaunch("national-color-time-attack", onNationalColorTimeAttack)}
        />
        <ModeCard
          className="mode-card primary-mode mode-red"
          emoji="⏱️"
          label="ハードモード"
          title="全国47ピース"
          description="いろわけなしでじぶんのベストにちょうせん"
          meta={nationalBest ? `ベスト ${formatClock(nationalBest.bestTimeSeconds)}` : "しょうごうあり"}
          isLaunchLocked={launchingMode !== null}
          isLaunching={launchingMode === "national-hard-time-attack"}
          onLaunchAnimationEnd={finishLaunch}
          onClick={() => startLaunch("national-hard-time-attack", onNationalTimeAttack)}
        />
        <ModeCard
          className="mode-card mode-blue"
          emoji="🚀"
          label="地方タイムアタック"
          title="地方ごとにちょうせん"
          description="ガイドなしで6地方を少しずつこうりゃく"
          meta="地方ごとにベストをのこす"
          isLaunchLocked={launchingMode !== null}
          isLaunching={launchingMode === "region-time-attack"}
          onLaunchAnimationEnd={finishLaunch}
          onClick={() => startLaunch("region-time-attack", onRegionTimeAttack)}
        />
        <ModeCard
          className="mode-card mode-purple"
          emoji="🏫"
          label="市名クイズ"
          title="4択クイズ"
          description={
            <>
              <RubyText label="県庁所在地" kana="けんちょうしょざいち" />
              を選ぶ
            </>
          }
          meta={quizBest ? `全国ベスト ${formatClock(quizBest.bestTimeSeconds)}` : "タイムものこす"}
          isLaunchLocked={launchingMode !== null}
          isLaunching={launchingMode === "capital-quiz"}
          onLaunchAnimationEnd={finishLaunch}
          onClick={() => startLaunch("capital-quiz", onCapitalQuiz)}
        />
        </div>
      </section>
      <footer className="home-footer">
        <span className="home-footer-tagline">「あったらいいな」をつくってる</span>
        <span className="home-footer-credit">
          <strong>まなびたね</strong>
          <small>All rights reserved.</small>
        </span>
        <button type="button" className="atlas-adult-entry" disabled={launchingMode !== null} onClick={onAdultGuide}>保護者・先生へ：学習のすすめ方</button>
      </footer>
      </div>
    </main>
  );
}
