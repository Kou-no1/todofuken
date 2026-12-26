import { readInquiry } from "./utils/inquiry";
import { collection } from "./utils/treasureProgress";
import { StartScreen } from "./components/Modes/StartScreen";
import { bootGame } from "./utils/startScreen";
import { rememberPuzzle, lastPuzzle } from "./utils/lastPuzzle";
import { useState, useLayoutEffect, useRef } from "react";
import { AppShell } from "./components/Layout/AppShell";
import { CapitalQuizMode } from "./components/Modes/CapitalQuizMode";
import { ModeSelect } from "./components/Modes/ModeSelect";
import { PrefecturePuzzleMode } from "./components/Modes/PrefecturePuzzleMode";
import { RegionSelect } from "./components/Modes/RegionSelect";
import { HandwritingMode } from "./components/Modes/HandwritingMode";
import { AtlasMode, type AtlasView } from "./components/Modes/AtlasMode";
import type { PuzzleChallenge, PuzzlePlayMode } from "./types/puzzle";
import type { CapitalQuizVariant } from "./utils/capitalQuiz";
import { createDailyChallenge, createReviewChallenge } from "./utils/learningProgress";

type Screen = "start" | "home" | "region-puzzle-select" | "region-quiz-select" | "prefecture-puzzle" | "capital-quiz" | "handwriting" | "atlas" | "atlas-guide";

export function App() {
  const [boot] = useState(bootGame);
  useLayoutEffect(() => {
    if (boot.screen === "prefecture-puzzle") rememberPuzzle(boot.mode);
  }, [boot]);
  const [screen, setScreen] = useState<Screen>(boot.screen);
  const [selection,onSelect] = useState({stageId:"grade4",unitId:""});
  const [returnToGuide,setReturnToGuide] = useState(false);
  const [guideOrigin,setGuideOrigin] = useState<"start"|"home">("home");
  const free = useRef(false);
  useLayoutEffect(() => {
    if (screen === "home" && free.current) {
      free.current = false;
      const target = document.getElementById("flagship-explore-title");
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:"start"});
    }
  }, [screen]);
  const [atlasView,setAtlasView] = useState<AtlasView>("atlas");
  const [selectedRegionId, setSelectedRegionId] = useState<string | undefined>(undefined);
  const [puzzlePlayMode, setPuzzlePlayMode] = useState<PuzzlePlayMode>(boot.screen==="prefecture-puzzle" ? boot.mode : "time-attack");
  const [capitalQuizVariant, setCapitalQuizVariant] = useState<CapitalQuizVariant>("standard");
  const [puzzleChallenge, setPuzzleChallenge] = useState<PuzzleChallenge | undefined>();

  const startNationalPuzzle = (playMode: PuzzlePlayMode = "time-attack") => {
    setPuzzleChallenge(undefined);
    rememberPuzzle(playMode);
    setPuzzlePlayMode(playMode);
    setSelectedRegionId(undefined);
    setScreen("prefecture-puzzle");
  };

  const startRegionPuzzle = (regionId: string, playMode: PuzzlePlayMode = puzzlePlayMode) => {
    setPuzzleChallenge(undefined);
    rememberPuzzle(playMode, regionId);
    setPuzzlePlayMode(playMode);
    setSelectedRegionId(regionId);
    setScreen("prefecture-puzzle");
  };

  const openRegionPuzzleSelect = (playMode: PuzzlePlayMode) => {
    setPuzzlePlayMode(playMode);
    setScreen("region-puzzle-select");
  };

  const startNationalQuiz = (variant: CapitalQuizVariant = "standard") => {
    setCapitalQuizVariant(variant);
    setSelectedRegionId(undefined);
    setScreen("capital-quiz");
  };

  const startRegionQuiz = (regionId: string) => {
    setCapitalQuizVariant("standard");
    setSelectedRegionId(regionId);
    setScreen("capital-quiz");
  };

  const startDifferentCapitalQuiz = () => {
    startNationalQuiz("different-capital");
  };

  const goHome = () => {
    setPuzzleChallenge(undefined);
    setSelectedRegionId(undefined);
    setScreen(returnToGuide ? "atlas-guide" : "home");
    setReturnToGuide(false);
  };

  const startChallenge = (challenge: PuzzleChallenge) => {
    if (challenge.prefectureIds.length === 0) return;
    setPuzzleChallenge(challenge);
    setPuzzlePlayMode(challenge.kind === "review" ? "learn" : "time-attack-color");
    setSelectedRegionId(undefined);
    setScreen("prefecture-puzzle");
  };

  return (
    <AppShell>
      {screen === "start" && <StartScreen
        onMore={goHome}
        onTeacher={() => {setGuideOrigin("start"); setScreen("atlas-guide");}}
        onResume={openStage => {
          const last = lastPuzzle();
          if (last?.regionId) startRegionPuzzle(last.regionId, last.playMode);
          else if (last) startNationalPuzzle(last.playMode);
          else {
            const { cleared } = collection();
            if (readInquiry()?.revision) openStage(5);
            else if (cleared.length) openStage(Math.min(5, Math.max(...cleared) + 1));
            else {setAtlasView("learning"); setScreen("atlas");}
          }
        }}
        onPuzzle={(mode="learn") => startNationalPuzzle(mode)}
      />}
      {screen === "home" ? (
        <ModeSelect
          onNationalLearn={() => startNationalPuzzle("learn")}
          onNationalTimeAttack={() => startNationalPuzzle("time-attack")}
          onNationalColorTimeAttack={() => startNationalPuzzle("time-attack-color")}
          onRegionLearn={() => openRegionPuzzleSelect("learn")}
          onRegionTimeAttack={() => openRegionPuzzleSelect("time-attack")}
          onCapitalQuiz={() => setScreen("region-quiz-select")}
          onDaily={() => startChallenge(createDailyChallenge())}
          onReview={() => startChallenge(createReviewChallenge())}
          onHandwriting={() => setScreen("handwriting")}
          onAtlas={(view="atlas") => {setAtlasView(view);setScreen("atlas");}}
          onAdultGuide={() => {setGuideOrigin("home");setScreen("atlas-guide");}}
          onStartScreen={() => setScreen("start")}
        />
      ) : null}

      {screen === "region-puzzle-select" ? (
        <RegionSelect
          title={puzzlePlayMode === "learn" ? "地方ごとにおぼえる" : "地方タイムアタック"}
          description={
            puzzlePlayMode === "learn"
              ? "赤いガイドを見ながら、地方ごとに形と場所をおぼえよう。"
              : "ガイドなしで、地方ごとのじぶんのベストにちょうせんしよう。"
          }
          mode={puzzlePlayMode === "learn" ? "prefecture-learn-region" : "prefecture-region"}
          onSelectRegion={(regionId) => startRegionPuzzle(regionId, puzzlePlayMode)}
          onBack={goHome}
        />
      ) : null}

      {screen === "region-quiz-select" ? (
        <RegionSelect
          title={
            <>
              <ruby>
                県庁所在地<rt>けんちょうしょざいち</rt>
              </ruby>
              クイズ
            </>
          }
          description="県名から市名、市名から県名を選ぶもんだいが出ます。"
          mode="capital-quiz"
          includeNational
          onSelectNational={() => startNationalQuiz()}
          onSelectRegion={startRegionQuiz}
          extraCards={[
            {
              emoji: "🎯",
              label: "6択とっくん",
              title: "県名とちがう市",
              description: "よくまちがえるところだけを、6つから選ぼう。",
              meta: "ベストは別にのこります",
              onClick: startDifferentCapitalQuiz,
              mode: "capital-quiz-special"
            },
            {
              emoji: "📍", label: "地図で学ぶ", title: "県庁所在地の位置", description: "地図で覚える・県名ラベル・位置ピン", meta: "47都道府県", onClick: () => {setAtlasView("capital-map");setScreen("atlas");}, mode: "capital-pin"
            }
          ]}
          onBack={goHome}
        />
      ) : null}

      {screen === "prefecture-puzzle" ? (
        <PrefecturePuzzleMode
          playMode={puzzlePlayMode}
          regionId={selectedRegionId}
          challenge={puzzleChallenge}
          onHome={goHome}
          onStartNational={startNationalPuzzle}
          onStartRegion={startRegionPuzzle}
        />
      ) : null}

      {screen === "capital-quiz" ? (
        <CapitalQuizMode
          regionId={selectedRegionId}
          variant={capitalQuizVariant}
          onHome={goHome}
          onStartRegionQuiz={startRegionQuiz}
        />
      ) : null}

      {screen === "handwriting" ? <HandwritingMode onHome={goHome} /> : null}
      {screen === "atlas" || screen === "atlas-guide" ? (
        <AtlasMode key={screen} initialView={screen === "atlas-guide" ? "guide" : atlasView}
          selection={selection} onSelect={onSelect}
          onFree={() => { free.current = true; goHome(); }}
          onPuzzle={() => {setGuideOrigin(screen==="atlas-guide" ? guideOrigin : "home");setReturnToGuide(true);startNationalPuzzle("learn");}}
          onHome={screen==="atlas-guide" ? () => setScreen(guideOrigin) : goHome} />
      ) : null}
    </AppShell>
  );
}
