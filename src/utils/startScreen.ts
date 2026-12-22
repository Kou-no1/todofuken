import { readStoredValue } from "./storage";

export const START_KEY = "pref-puzzle:start-screen:v1";
export const ONBOARDING_SEEN_KEY = "todofuken:onboarding:v1:seen";
export const startOptions = [
  {value:"puzzle", label:"パズル"},
  {value:"home", label:"もっと遊ぶ"},
] as const;
export type StartOption = typeof startOptions[number]["value"];
export function parseStartOption(value: string | null): StartOption {
  return startOptions.find(option => option.value === value || option.label === value)?.value ?? "puzzle";
}

export function startSetting(): StartOption {
  return parseStartOption(readStoredValue(START_KEY));
}

// Screen coordinates: east is +x, south is +y. Only called after a miss.
export function directionToTarget(dx: number, dy: number) {
  const compass = ["東","南東","南","南西","西","北西","北","北東"] as const;
  return compass[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
}

export function stageRequest(search: string) {
  const stages = new URLSearchParams(search).getAll("stage");
  return stages.length === 1 && /^[1-5]$/.test(stages[0]) ? Number(stages[0]) : null;
}

export function initialScreen(): "start" | "home" {
  return stageRequest(location.search) || startSetting() === "puzzle" ? "start" : "home";
}

// A device preference, like START_KEY. It is not a learning record.
export const LEVEL_KEY = "pref-puzzle:start-level:v1";
export const levels = [
  {mode:"learn", label:"見習い"},
  {mode:"time-attack-color", label:"一人前"},
  {mode:"master", label:"名人"},
] as const;
export type StartLevel = typeof levels[number]["mode"];
export function startLevel(): StartLevel {
  const saved = readStoredValue(LEVEL_KEY);
  if (saved === "time-attack") return "master"; // PR #12 の旧設定
  return levels.find(level=>level.mode===saved)?.mode ?? "learn";
}

export function bootGame(){
  const screen = initialScreen();
  const mode = screen==="start" && !stageRequest(location.search) ? startLevel() : "learn";
  return {screen:mode==="learn" ? screen : "prefecture-puzzle", mode} as const;
}
