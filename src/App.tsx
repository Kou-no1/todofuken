import { useState } from "react";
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
import type {AtlasLaunchOptions} from "./data/learningRoutes";

type Screen = "home" | "region-puzzle-select" | "region-quiz-select" | "prefecture-puzzle" | "capital-quiz" | "handwriting" | "atlas" | "atlas-guide";

export function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [atlasView,setAtlasView] = useState<AtlasView>("atlas");
  const [atlasOptions,setAtlasOptions]=useState<AtlasLaunchOptions|undefined>();
  const [selectedRegionId, setSelectedRegionId] = useState<string | undefined>(undefined);
  const [puzzlePlayMode, setPuzzlePlayMode] = useState<PuzzlePlayMode>("time-attack");
  const [capitalQuizVariant, setCapitalQuizVariant] = useState<CapitalQuizVariant>("standard");
  const [puzzleChallenge, setPuzzleChallenge] = useState<PuzzleChallenge | undefined>();

  const startNationalPuzzle = (playMode: PuzzlePlayMode = "time-attack") => {
    setPuzzleChallenge(undefined);
    setPuzzlePlayMode(playMode);
    setSelectedRegionId(undefined);
    setScreen("prefecture-puzzle");
  };

  const startRegionPuzzle = (regionId: string, playMode: PuzzlePlayMode = puzzlePlayMode) => {
    setPuzzleChallenge(undefined);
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
    setAtlasOptions(undefined);
    setPuzzleChallenge(undefined);
    setSelectedRegionId(undefined);
    setScreen("home");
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
          onAtlas={(view="atlas",options) => {setAtlasView(view);setAtlasOptions(options);setScreen("atlas");}}
          onAdultGuide={() => setScreen("atlas-guide")}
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
        <AtlasMode key={screen} initialView={screen === "atlas-guide" ? "guide" : atlasView} initialOptions={screen === "atlas-guide"?undefined:atlasOptions} onHome={goHome} />
      ) : null}
    </AppShell>
  );
}
