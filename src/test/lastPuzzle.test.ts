import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getBestTimeKey } from "../hooks/useBestTime";
import { lastPuzzle, rememberPuzzle } from "../utils/lastPuzzle";

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value)
  });
});
afterEach(() => { vi.unstubAllGlobals(); });

it("prefers the last start over the most recent pre-upgrade personal best", () => {
  expect(lastPuzzle()).toBeUndefined();
  const mode = "prefecture-region";
  for (const [regionId, achievedAt] of [["kanto","2026-01-03"],["chubu","2026-01-02"]]) {
    localStorage.setItem(getBestTimeKey(mode,regionId), JSON.stringify({
      mode, regionId, achievedAt, bestTimeSeconds:20, bestMistakes:0
    }));
  }
  expect(lastPuzzle()).toMatchObject({regionId:"kanto", playMode:"time-attack"});
  rememberPuzzle("time-attack-color");
  expect(lastPuzzle()?.label).toBe("全国・カラー");
  rememberPuzzle("learn","kinki");
  expect(lastPuzzle()?.label).toBe("近畿・覚える");
});

it("ignores unknown regions, unsupported modes and damaged preferences", () => {
  rememberPuzzle("learn","unknown");
  expect(lastPuzzle()).toBeUndefined();
  rememberPuzzle("time-attack-color","kanto");
  expect(lastPuzzle()).toBeUndefined();
  localStorage.setItem("pref-puzzle:last-puzzle:v1","{");
  expect(lastPuzzle()).toBeUndefined();
});

it("can still start when storage is unavailable", () => {
  vi.stubGlobal("localStorage", undefined);
  rememberPuzzle("learn");
  expect(lastPuzzle()).toBeUndefined();
});
