import { beforeEach, describe, expect, it, vi } from "vitest";
import { atlasTopics, atlasCategories } from "../data/atlasTopics";
import { prefectureById } from "../data/prefectures";
import { addAtlasProgress, ATLAS_PROGRESS_KEY, emptyAtlasProgress, loadAtlasProgress, mergeAtlasProgress, parseAtlasProgress, saveAtlasProgress } from "../utils/atlasProgress";

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => values.get(k) ?? null, setItem: (k: string,v: string) => values.set(k,v) });
});
describe("atlas content", () => {
  it("has unique topics, valid prefectures, three choices and dated official sources", () => {
    expect(new Set(atlasTopics.map(t=>t.id)).size).toBe(atlasTopics.length);
    for (const t of atlasTopics) {
      expect(atlasCategories.some(c=>c.id===t.category)).toBe(true);
      expect(t.prefectureIds.length).toBeGreaterThan(0);
      expect(t.prefectureIds.every(id=>prefectureById.has(id))).toBe(true);
      expect(new Set(t.choices).size).toBe(3);
      expect(t.choices[t.answerIndex]).toBeTruthy();
      expect(t.source.url).toMatch(/^https:\/\/www\.pref\./);
      expect(t.source.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("preserves both prefectures for the Fuji topic", () => {
    expect(atlasTopics.find(t=>t.id==="land-fuji")?.prefectureIds).toEqual(["yamanashi","shizuoka"]);
  });
});
describe("atlas progress and backup", () => {
  it("keeps viewed and solved separate, deduplicates and validates IDs", () => {
    let p=addAtlasProgress(emptyAtlasProgress(),"visited","tokyo");
    p=addAtlasProgress(p,"visited","tokyo");
    p=addAtlasProgress(p,"solved","land-fuji");
    expect(addAtlasProgress(p,"visited","bad")).toBe(p);
    expect(p).toEqual({schemaVersion:1,visited:["tokyo"],solved:["land-fuji"]});
  });
  it("merges a backup without modifying existing puzzle keys", () => {
    localStorage.setItem("pref-puzzle:learning:v1","legacy");
    const a=addAtlasProgress(emptyAtlasProgress(),"visited","tokyo");
    const b=addAtlasProgress(emptyAtlasProgress(),"visited","osaka");
    expect(saveAtlasProgress(mergeAtlasProgress(a,b))).toBe(true);
    expect(loadAtlasProgress().visited).toEqual(["tokyo","osaka"]);
    expect(localStorage.getItem("pref-puzzle:learning:v1")).toBe("legacy");
  });
  it("rejects malformed, unknown and future-version data", () => {
    for (const raw of ["{","null","[]",'{"schemaVersion":2,"visited":[],"solved":[]}','{"schemaVersion":1,"visited":["bad"],"solved":[]}','{"schemaVersion":1,"visited":[],"solved":["bad"]}']) expect(parseAtlasProgress(raw)).toBeNull();
    localStorage.setItem(ATLAS_PROGRESS_KEY,"{");
    expect(loadAtlasProgress()).toEqual(emptyAtlasProgress());
    expect(saveAtlasProgress(emptyAtlasProgress())).toBe(false);
    expect(localStorage.getItem(ATLAS_PROGRESS_KEY)).toBe("{");
  });
  it("fails safely when localStorage is unavailable", () => {
    vi.stubGlobal("localStorage",{getItem(){throw Error("denied");},setItem(){throw Error("full");}});
    expect(loadAtlasProgress()).toEqual(emptyAtlasProgress());
    expect(saveAtlasProgress(emptyAtlasProgress())).toBe(false);
  });
});
