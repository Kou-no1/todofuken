import { readStoredValue } from "./storage";

export const START_KEY = "pref-puzzle:start-screen:v1";
export const startOptions = ["パズル", "もっと遊ぶ"] as const;
export type StartOption = typeof startOptions[number];
export function startSetting(): StartOption {
  return readStoredValue(START_KEY) === "もっと遊ぶ" ? "もっと遊ぶ" : "パズル";
}

export function stageRequest(search: string) {
  const stages = new URLSearchParams(search).getAll("stage");
  return stages.length === 1 && /^[1-5]$/.test(stages[0]) ? Number(stages[0]) : null;
}

// PR2 will open the requested stage. Preserve the original URL in PR1.
export function initialScreen(): "start" | "home" {
  return stageRequest(location.search) || startSetting() === "パズル" ? "start" : "home";
}
