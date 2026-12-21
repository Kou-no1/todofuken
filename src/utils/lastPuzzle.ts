import { regions } from "../data/regions";
import { loadBestTime } from "../hooks/useBestTime";
import type { GameMode, PuzzlePlayMode } from "../types/puzzle";
import { readStoredValue, writeStoredValue } from "./storage";

const key = "pref-puzzle:last-puzzle:v1";
export type PuzzleChoice = { playMode: PuzzlePlayMode; regionId?: string };
type Option = PuzzleChoice & { label: string; record: GameMode };
const options: Option[] = [
  {playMode:"learn", label:"全国・覚える", record:"prefecture-learn-national"},
  {playMode:"time-attack-color", label:"全国・カラー", record:"prefecture-national-color"},
  {playMode:"master", label:"全国・名人", record:"prefecture-national-master"},
  {playMode:"time-attack", label:"全国・ハード", record:"prefecture-national"},
  ...regions.flatMap<Option>(({id, name}) => {
    const area = name.replace(/地方$/, "");
    return [
      {regionId:id, playMode:"learn", label:area+"・覚える", record:"prefecture-learn-region"},
      {regionId:id, playMode:"time-attack", label:area+"・タイムアタック", record:"prefecture-region"}
    ];
  })
];

export function rememberPuzzle(playMode: PuzzlePlayMode, regionId?: string) {
  writeStoredValue(key, JSON.stringify({playMode, regionId}));
}

export function lastPuzzle(): Option | undefined {
  try {
    const saved = JSON.parse(readStoredValue(key) ?? "null");
    const option = options.find(o => o.playMode === saved?.playMode && o.regionId === saved?.regionId);
    if (option) return option;
  } catch { /* Fall through to the existing records. */ }

  // Older versions only timestamped personal bests, not every start.
  let latest: Option | undefined;
  let time = -Infinity;
  for (const option of options) {
    const best = loadBestTime(option.record, option.regionId);
    if (best && Date.parse(best.achievedAt) > time) {
      time = Date.parse(best.achievedAt);
      latest = option;
    }
  }
  return latest;
}
