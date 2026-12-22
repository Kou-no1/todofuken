export type BBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Point = {
  x: number;
  y: number;
};

export type ViewBox = BBox;

export type Prefecture = {
  id: string;
  name: string;
  kana: string;
  regionId: string;
  capital: string;
  capitalKana: string;
  path: string;
  centroid: Point;
  capitalPoint?: Point;
  bbox: BBox;
  dragBbox?: BBox;
};

export type Region = {
  id: string;
  name: string;
  prefectureIds: string[];
  bbox: BBox;
};

export type TimeTitle = {
  id: string;
  minSeconds: number;
  maxSeconds: number | null;
  title: string;
  comment: string;
};

export type GameMode =
  | "prefecture-national"
  | "prefecture-national-master"
  | "prefecture-national-color"
  | "prefecture-region"
  | "prefecture-learn-national"
  | "prefecture-learn-region"
  | "prefecture-daily"
  | "prefecture-review"
  | "capital-quiz"
  | "capital-quiz-special"
  | "capital-label"
  | "capital-pin";

export type PuzzlePlayMode = "master" | "learn" | "time-attack" | "time-attack-color";

export type PuzzleChallenge =
  | { kind: "daily"; dateKey: string; prefectureIds: string[] }
  | { kind: "review"; prefectureIds: string[] };

export type BestTimeRecord = {
  mode: GameMode;
  regionId?: string;
  challengeId?: string;
  bestTimeSeconds: number;
  bestMistakes: number;
  achievedAt: string;
};

export type PuzzleResult = {
  mode: GameMode;
  regionId?: string;
  clearTimeSeconds: number;
  mistakes: number;
  isNewBest: boolean;
  dateKey?: string;
  prefectureIds?: string[];
};
