import { regionById } from "../data/regions";
import type { GameMode } from "../types/puzzle";

export function getModeLabel(mode: GameMode, regionId?: string): string {
  switch (mode) {
    case "prefecture-national": return "全国 ハードモード";
    case "prefecture-national-master": return "全国 ハードモード（名人）";
    case "prefecture-national-color": return "全国 カラーモード（一人前）";
    case "prefecture-learn-national": return "全国 覚えるモード（見習い）";
    case "prefecture-region": return `${regionById.get(regionId ?? "")?.name ?? "地方モード"} タイムアタック`;
    case "prefecture-learn-region": return `${regionById.get(regionId ?? "")?.name ?? "地方モード"} 覚えるモード`;
    case "prefecture-daily": return "今日の5県";
    case "prefecture-review": return "もう一回練習";
    case "capital-quiz": return regionId ? `${regionById.get(regionId)?.name ?? "地方"} 市名クイズ` : "全国 市名クイズ";
    case "capital-quiz-special": return "県名とちがう市 とっくん";
    default: return "学ぶモード";
  }
}
