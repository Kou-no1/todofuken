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

// PR2 will open the requested stage. Preserve the original URL in PR1.
export function initialScreen(): "start" | "home" {
  return stageRequest(location.search) || startSetting() === "puzzle" ? "start" : "home";
}
