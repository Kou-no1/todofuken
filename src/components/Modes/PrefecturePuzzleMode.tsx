import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent
} from "react";
import { BottomTray } from "../Layout/BottomTray";
import { HeaderBar } from "../Layout/HeaderBar";
import { JapanMap } from "../Map/JapanMap";
import { MiniMap } from "../Map/MiniMap";
import { ZoomControls } from "../Map/ZoomControls";
import { DragLayer } from "../Puzzle/DragLayer";
import { HintPanel } from "../Puzzle/HintPanel";
import { ProgressPanel } from "../Puzzle/ProgressPanel";
import { PuzzlePiece } from "../Puzzle/PuzzlePiece";
import { ResultModal } from "../Puzzle/ResultModal";
import { TimeAttackPanel } from "../Puzzle/TimeAttackPanel";
import { getRegionColor, neutralPuzzleColor } from "../../data/regionColors";
import { prefectureById, prefectures } from "../../data/prefectures";
import { regionById, regions } from "../../data/regions";
import { useBestTime } from "../../hooks/useBestTime";
import { useDragAndDrop } from "../../hooks/useDragAndDrop";
import { useMapViewport } from "../../hooks/useMapViewport";
import { usePuzzleState } from "../../hooks/usePuzzleState";
import { useTimer } from "../../hooks/useTimer";
import type { GameMode, Prefecture, PuzzleChallenge, PuzzlePlayMode, PuzzleResult, ViewBox } from "../../types/puzzle";
import { fitToOkinawaMainIsland } from "../../utils/mapViewport";
import { hitTestPrefectureShape } from "../../utils/shapeHitTest";
import { shuffle } from "../../utils/shuffle";
import { readStoredValue, writeStoredValue } from "../../utils/storage";
import { recordPrefecturePractice } from "../../utils/learningProgress";

type PrefecturePuzzleModeProps = {
  playMode: PuzzlePlayMode;
  regionId?: string;
  challenge?: PuzzleChallenge;
  onHome: () => void;
  onStartNational: (playMode?: PuzzlePlayMode) => void;
  onStartRegion: (regionId: string, playMode?: PuzzlePlayMode) => void;
};

type PuzzlePhase = "countdown" | "playing" | "complete";

type Celebration = {
  id: number;
  x: number;
  y: number;
  color: string;
};

const REGION_FOCUS_PADDING = 110;
export const SOUND_STORAGE_KEY = "pref-puzzle:settings:sound";

function getScopePrefectures(regionId?: string): Prefecture[] {
  if (!regionId) {
    return prefectures;
  }

  const region = regionById.get(regionId);
  if (!region) {
    return prefectures;
  }

  return region.prefectureIds
    .map((prefectureId) => prefectureById.get(prefectureId))
    .filter((prefecture): prefecture is Prefecture => Boolean(prefecture));
}

function getPuzzleGameMode(playMode: PuzzlePlayMode, regionId?: string): GameMode {
  if (playMode === "learn") {
    return regionId ? "prefecture-learn-region" : "prefecture-learn-national";
  }

  if (playMode === "time-attack-color" && !regionId) {
    return "prefecture-national-color";
  }

  if (playMode === "master") return "prefecture-national-master";
  return regionId ? "prefecture-region" : "prefecture-national";
}

function getModeText(playMode: PuzzlePlayMode, regionId?: string) {
  const scope = regionId ? regionById.get(regionId)?.name ?? "地方" : "全国";

  if (playMode === "learn") {
    return regionId ? `${scope} 覚えるモード` : "全国 覚えるモード（見習い）";
  }

  if (playMode === "time-attack-color" && !regionId) {
    return "全国 カラーモード（一人前）";
  }

  if (playMode === "master") return "全国 ハードモード（名人）";
  return regionId ? `${scope} タイムアタック` : "全国 ハードモード";
}

export function playTone(kind: "correct" | "wrong", soundOn: boolean) {
  if (!soundOn) {
    return;
  }

  const AudioContextCtor =
    window.AudioContext ??
    (window as Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextCtor) {
    return;
  }

  const context = new AudioContextCtor();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;

  oscillator.type = kind === "correct" ? "triangle" : "sine";
  oscillator.frequency.setValueAtTime(kind === "correct" ? 520 : 220, now);
  oscillator.frequency.exponentialRampToValueAtTime(kind === "correct" ? 860 : 170, now + 0.16);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(kind === "correct" ? 0.12 : 0.08, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.22);
  window.setTimeout(() => context.close(), 260);
}

export function getStoredSoundSetting() {
  return readStoredValue(SOUND_STORAGE_KEY) === "on";
}

export function PrefecturePuzzleMode({
  playMode,
  regionId,
  challenge,
  onHome,
  onStartNational,
  onStartRegion
}: PrefecturePuzzleModeProps) {
  const mode: GameMode = challenge
    ? challenge.kind === "daily" ? "prefecture-daily" : "prefecture-review"
    : getPuzzleGameMode(playMode, regionId);
  const dateKey = challenge?.kind === "daily" ? challenge.dateKey : undefined;
  const isReview = challenge?.kind === "review";
  const isLearningMode = playMode === "learn";
  const isColorTimeAttack = playMode === "time-attack-color" && !regionId;
  const isMaster = playMode === "master";
  const showRegionColors = !isMaster && (playMode !== "time-attack" || Boolean(regionId));
  const scopePrefectures = useMemo(() => challenge
    ? [...new Set(challenge.prefectureIds)]
        .map((id) => prefectureById.get(id))
        .filter((prefecture): prefecture is Prefecture => Boolean(prefecture))
    : getScopePrefectures(regionId), [regionId, challenge]);
  const scopeIds = useMemo(() => new Set(scopePrefectures.map((prefecture) => prefecture.id)), [scopePrefectures]);
  const scopeIdList = useMemo(() => scopePrefectures.map((prefecture) => prefecture.id), [scopePrefectures]);
  const scopeKey = `${regionId ?? "national"}:${playMode}:${mode}:${dateKey ?? ""}:${scopeIdList.join(",")}`;
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [runId, setRunId] = useState(0);
  const [phase, setPhase] = useState<PuzzlePhase>("countdown");
  const [countdown, setCountdown] = useState(3);
  const [pieceOrder, setPieceOrder] = useState<string[]>([]);
  const [targetId, setTargetId] = useState<string | undefined>();
  const [hintedId, setHintedId] = useState<string | undefined>();
  const [dropPreviewId, setDropPreviewId] = useState<string | undefined>();
  const [recentPlacedId, setRecentPlacedId] = useState<string | undefined>();
  const [missWobbleId, setMissWobbleId] = useState<string | undefined>();
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const [soundOn, setSoundOn] = useState(getStoredSoundSetting);
  const [result, setResult] = useState<PuzzleResult | null>(null);
  const okinawaRestoreViewBoxRef = useRef<ViewBox | null>(null);
  const missedThisRunRef = useRef(new Set<string>());

  const timer = useTimer();
  const { bestTime, recordResult } = useBestTime(mode, regionId, dateKey);
  const drag = useDragAndDrop();
  const viewport = useMapViewport(regionId);
  const puzzle = usePuzzleState(scopeIdList, !isMaster);
  const getPuzzleColor = useCallback(
    (prefecture: Prefecture) => (showRegionColors ? getRegionColor(prefecture.regionId) : neutralPuzzleColor),
    [showRegionColors]
  );

  useEffect(() => {
    puzzle.reset();
    timer.reset();
    drag.endDrag();
    setResult(null);
    setTargetId(undefined);
    setHintedId(undefined);
    setDropPreviewId(undefined);
    setRecentPlacedId(undefined);
    setMissWobbleId(undefined);
    setCelebration(null);
    okinawaRestoreViewBoxRef.current = null;
    missedThisRunRef.current.clear();
    setPieceOrder(shuffle(scopeIdList));
    setPhase("countdown");
    setCountdown(3);

    if (regionId) {
      viewport.fitToRegion(regionId);
    } else {
      viewport.fitToJapan();
    }

    let remaining = 3;
    const intervalId = window.setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);
      if (remaining === 0) {
        window.clearInterval(intervalId);
        setPhase("playing");
        timer.start();
      }
    }, 850);

    return () => window.clearInterval(intervalId);
  }, [runId, scopeKey]);

  const remainingPrefectures = useMemo(() => {
    const orderedIds = pieceOrder.length > 0 ? pieceOrder : scopeIdList;
    return orderedIds
      .map((id) => prefectureById.get(id))
      .filter((prefecture): prefecture is Prefecture => Boolean(prefecture))
      .filter((prefecture) => !puzzle.placedIds.has(prefecture.id));
  }, [pieceOrder, puzzle.placedIds, scopeIdList]);

  const activePrefecture = drag.activeDrag ? prefectureById.get(drag.activeDrag.prefectureId) : undefined;

  const updateSound = useCallback((nextValue: boolean) => {
    setSoundOn(nextValue);
    writeStoredValue(SOUND_STORAGE_KEY, nextValue ? "on" : "off");
  }, []);

  const completePuzzle = useCallback(
    (finalMistakes: number) => {
      const clearTimeSeconds = timer.stop();
      const best = isReview ? null : recordResult(clearTimeSeconds, finalMistakes);
      setResult({
        mode,
        regionId,
        clearTimeSeconds,
        mistakes: finalMistakes,
        isNewBest: best?.isNewBest ?? false,
        dateKey,
        prefectureIds: scopeIdList
      });
      setPhase("complete");
    },
    [mode, recordResult, regionId, timer, isReview, dateKey, scopeIdList]
  );

  const restoreOkinawaViewport = useCallback(() => {
    const restoreViewBox = okinawaRestoreViewBoxRef.current;
    if (!restoreViewBox) {
      return;
    }

    okinawaRestoreViewBoxRef.current = null;
    viewport.animateToViewBox(restoreViewBox, 260);
  }, [viewport]);

  const updateDropPreview = useCallback(
    (clientX: number, clientY: number) => {
      const active = drag.activeDrag;
      const target = active ? prefectureById.get(active.prefectureId) : undefined;

      if (!isLearningMode || !active || !target || phase !== "playing") {
        setDropPreviewId(undefined);
        return;
      }

      const shapeHit = hitTestPrefectureShape({ ...active, clientX, clientY }, target);
      setDropPreviewId(shapeHit.isHit ? target.id : undefined);
    },
    [drag.activeDrag, isLearningMode, phase]
  );

  const finishDrop = useCallback(
    (clientX: number, clientY: number) => {
      const active = drag.activeDrag;
      const target = active ? prefectureById.get(active.prefectureId) : undefined;
      drag.endDrag();
      setTargetId(undefined);
      setDropPreviewId(undefined);

      if (!active || !target || phase !== "playing") {
        return;
      }

      const shapeHit = hitTestPrefectureShape({ ...active, clientX, clientY }, target);
      restoreOkinawaViewport();

      if (shapeHit.isHit) {
        puzzle.placeCorrect(target.id, target.name);
        setHintedId(undefined);
        setRecentPlacedId(target.id);
        setCelebration({
          id: Date.now(),
          x: shapeHit.clientPoint.x,
          y: shapeHit.clientPoint.y,
          color: getPuzzleColor(target).sparkle
        });
        window.setTimeout(() => setCelebration(null), 720);
        playTone("correct", soundOn);

        const nextPlacedCount = puzzle.placedIds.size + 1;
        if (nextPlacedCount >= scopeIdList.length) {
          completePuzzle(puzzle.mistakes);
        }
        recordPrefecturePractice(target.id, missedThisRunRef.current.has(target.id) ? "correct-after-mistake" : "clean");
      } else {
        missedThisRunRef.current.add(target.id);
        recordPrefecturePractice(target.id, "mistake");
        puzzle.markMistake(target.name);
        setHintedId(isLearningMode ? target.id : undefined);
        setMissWobbleId(target.id);
        window.setTimeout(() => setMissWobbleId(undefined), 520);
        playTone("wrong", soundOn);
      }
    },
    [completePuzzle, drag, getPuzzleColor, isLearningMode, phase, puzzle, restoreOkinawaViewport, scopeIdList.length, soundOn]
  );

  useEffect(() => {
    if (!drag.activeDrag) {
      return undefined;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerId !== drag.activeDrag?.pointerId) return;
      event.preventDefault();
      drag.moveDrag(event.clientX, event.clientY);
      updateDropPreview(event.clientX, event.clientY);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerId !== drag.activeDrag?.pointerId) return;
      event.preventDefault();
      finishDrop(event.clientX, event.clientY);
    };

    const handlePointerCancel = (event: PointerEvent) => {
      if (event.pointerId !== drag.activeDrag?.pointerId) return;
      drag.endDrag();
      setTargetId(undefined);
      setDropPreviewId(undefined);
      restoreOkinawaViewport();
      puzzle.setFeedback("ピースをもどしました。もう一回やってみよう。");
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: false });
    window.addEventListener("pointerup", handlePointerUp, { passive: false });
    window.addEventListener("pointercancel", handlePointerCancel);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [drag.activeDrag, drag.moveDrag, finishDrop, updateDropPreview]);

  const handlePiecePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>, prefecture: Prefecture) => {
      if (phase !== "playing" || drag.activeDrag || !event.isPrimary || event.button !== 0) {
        return;
      }

      event.preventDefault();
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is a convenience only; window-level listeners still handle the drag.
      }

      drag.startDrag(prefecture.id, event.clientX, event.clientY, event.pointerType || "mouse", event.pointerId);
      setTargetId(isLearningMode ? prefecture.id : undefined);
      setHintedId(undefined);
      setDropPreviewId(undefined);

      if (isMaster) {
        puzzle.setFeedback(prefecture.name);
        return;
      }
      if (prefecture.id === "okinawa") {
        okinawaRestoreViewBoxRef.current = viewport.viewBox;
        viewport.animateToViewBox(fitToOkinawaMainIsland(), 280);
      } else if (regionId) {
        viewport.fitToRegion(regionId, REGION_FOCUS_PADDING);
      } else {
        viewport.fitToRegion(prefecture.regionId, REGION_FOCUS_PADDING);
      }

      const regionName = regionById.get(prefecture.regionId)?.name ?? "この地方";
      puzzle.setFeedback(
        isLearningMode
          ? `${prefecture.name}は${regionName}にあります。赤いガイドを見ながら置けます。`
          : isColorTimeAttack
            ? `${prefecture.name}は${regionName}です。色をヒントに場所を思い出しましょう。`
            : `${prefecture.name}は${regionName}にあります。ガイドなしで場所を思い出しましょう。`
      );
    },
    [drag, isMaster, isColorTimeAttack, isLearningMode, phase, puzzle, regionId, viewport]
  );

  const handleHint = useCallback(() => {
    const target = activePrefecture ?? remainingPrefectures[0];
    if (!target) {
      return;
    }

    setHintedId(isLearningMode ? target.id : undefined);
    viewport.fitToRegion(regionId ?? target.regionId, REGION_FOCUS_PADDING);
    const regionName = regionById.get(target.regionId)?.name ?? "この地方";
    puzzle.setFeedback(
      isLearningMode
        ? `${target.name}は${regionName}。県庁所在地（けんちょうしょざいち）は${target.capital}です。赤いガイドを見て覚えよう。`
        : isColorTimeAttack
          ? `${target.name}は${regionName}。色をヒントに地図で探してみよう。`
          : `${target.name}は${regionName}。県庁所在地（けんちょうしょざいち）は${target.capital}です。地図を広く見て探してみよう。`
    );
  }, [activePrefecture, isColorTimeAttack, isLearningMode, puzzle, regionId, remainingPrefectures, viewport]);

  const handleFit = useCallback(() => {
    if (regionId) {
      viewport.fitToRegion(regionId, REGION_FOCUS_PADDING);
    } else {
      viewport.fitToJapan();
    }
  }, [regionId, viewport]);

  const handleRetry = useCallback(() => {
    setRunId((current) => current + 1);
  }, []);

  const handleNextRegion = useCallback(() => {
    if (!regionId) {
      return;
    }

    const currentIndex = regions.findIndex((region) => region.id === regionId);
    const nextRegion = regions[(currentIndex + 1) % regions.length];
    onStartRegion(nextRegion.id, playMode);
  }, [onStartRegion, playMode, regionId]);

  const activeColor = activePrefecture ? getPuzzleColor(activePrefecture) : undefined;

  return (
    <main className="puzzle-screen">
      <HeaderBar onHome={onHome}>
        <button type="button" className="ghost-button compact" onClick={() => updateSound(!soundOn)}>
          音 {soundOn ? "ON" : "OFF"}
        </button>
        <button type="button" className="ghost-button compact" onClick={handleRetry}>
          リセット
        </button>
        <button type="button" className="ghost-button compact" onClick={onHome}>
          モードを選ぶ
        </button>
      </HeaderBar>

      <section className="play-status puzzle-play-status" aria-label="プレイのようす">
        <div
          className={`drag-status-slot ${activePrefecture ? "is-active" : ""}`}
          style={
            activePrefecture && activeColor
              ? ({
                  "--region-main": activeColor.main,
                  "--region-soft": activeColor.soft,
                  "--region-ink": activeColor.ink
                } as CSSProperties)
              : undefined
          }
          aria-label={activePrefecture ? `持っている県 ${activePrefecture.name}` : undefined}
        >
          {activePrefecture?.name ?? " "}
        </div>
        <TimeAttackPanel elapsedSeconds={timer.elapsedSeconds} bestTime={isReview ? null : bestTime} />
        <ProgressPanel placedCount={puzzle.placedCount} totalCount={puzzle.totalCount} mistakes={puzzle.mistakes} />
        <p className="status-message" aria-live="polite">
          <span className="mascot" aria-hidden="true">
            {recentPlacedId ? "😄" : isLearningMode ? "🧭" : "🚀"}
          </span>
          {challenge ? isReview ? "もう一回練習" : "今日の5県" : getModeText(playMode, regionId)} / {puzzle.feedback}
        </p>
      </section>

      <section className="map-stage" aria-label="地図エリア">
        <JapanMap
          svgRef={svgRef}
          viewBox={viewport.viewBox}
          placedIds={puzzle.placedIds}
          scopeIds={scopeIds}
          targetId={isLearningMode ? targetId : undefined}
          hintedId={isLearningMode ? hintedId : undefined}
          dropPreviewId={dropPreviewId}
          recentPlacedId={recentPlacedId}
          getPrefectureColor={getPuzzleColor}
        />
        <MiniMap viewBox={viewport.viewBox} scopeIds={scopeIds} />
        <ZoomControls
          fitLabel={regionId ? "この地方を見る" : "全国を見る"}
          onZoomIn={viewport.zoomIn}
          onZoomOut={viewport.zoomOut}
          onFit={handleFit}
        />
        {!isMaster && <HintPanel
          message={
            isLearningMode
              ? "覚えるモードでは赤いガイドを見ながら練習できます。"
              : isColorTimeAttack
                ? "カラーモードでは地方の色をヒントにちょうせんします。"
                : "ハードモードでは色なし・赤いガイドなしでちょうせんします。"
          }
          targetName={activePrefecture?.name ?? remainingPrefectures[0]?.name}
          onHint={handleHint}
        />}
        {celebration ? (
          <div
            key={celebration.id}
            className="sparkle-burst"
            style={{ left: celebration.x, top: celebration.y, "--sparkle-color": celebration.color } as CSSProperties}
            aria-hidden="true"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <span key={index} />
            ))}
          </div>
        ) : null}
        {phase === "countdown" ? (
          <div className="countdown" aria-live="assertive">
            <span>{countdown > 0 ? countdown : "スタート！"}</span>
          </div>
        ) : null}
      </section>

      <BottomTray label={challenge ? isReview ? "ふくしゅうのピース" : "今日の5県" : regionId ? "この地方のピース" : "都道府県ピース"}>
        {remainingPrefectures.map((prefecture) => (
          <PuzzlePiece
            key={prefecture.id}
            prefecture={prefecture}
            disabled={phase !== "playing"}
            isWobbling={missWobbleId === prefecture.id}
            color={getPuzzleColor(prefecture)}
            onPointerDown={handlePiecePointerDown}
          />
        ))}
      </BottomTray>

      <DragLayer activeDrag={drag.activeDrag} prefecture={activePrefecture} color={activeColor} />

      {result ? (
        <ResultModal
          result={result}
          totalCount={scopeIdList.length}
          onRetry={handleRetry}
          onNextRegion={regionId ? handleNextRegion : undefined}
          onNational={regionId ? () => onStartNational(playMode) : undefined}
          onHome={onHome}
        />
      ) : null}
    </main>
  );
}
