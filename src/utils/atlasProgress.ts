import { prefectureById } from "../data/prefectures";
import { atlasTopics } from "../data/atlasTopics";
import { regionalStudy, foodMissionId } from "../data/regionalStudy";
import { readStoredValue, writeStoredValue } from "./storage";

export const ATLAS_PROGRESS_KEY = "pref-puzzle:atlas:v1";
export type AtlasProgress = { schemaVersion: 1; visited: string[]; solved: string[] };
const topicIds = new Set([...atlasTopics.map(topic => topic.id), ...regionalStudy.map(r=>foodMissionId(r.id))]);

export function emptyAtlasProgress(): AtlasProgress {
  return { schemaVersion: 1, visited: [], solved: [] };
}

// Strict import rejects invalid identifiers and schema versions instead of silently losing data.
export function parseAtlasProgress(raw: string): AtlasProgress | null {
  try {
    const item = JSON.parse(raw) as Partial<AtlasProgress> | null;
    if (!item || item.schemaVersion !== 1 || !Array.isArray(item.visited) || !Array.isArray(item.solved)) return null;
    if (!item.visited.every(id => typeof id === "string" && prefectureById.has(id)) ||
        !item.solved.every(id => typeof id === "string" && topicIds.has(id))) return null;
    return { schemaVersion: 1, visited: [...new Set(item.visited)], solved: [...new Set(item.solved)] };
  } catch { return null; }
}

export function loadAtlasProgress(): AtlasProgress {
  return parseAtlasProgress(readStoredValue(ATLAS_PROGRESS_KEY) ?? "") ?? emptyAtlasProgress();
}
export function mergeAtlasProgress(a: AtlasProgress, b: AtlasProgress): AtlasProgress {
  return { schemaVersion: 1, visited: [...new Set([...a.visited, ...b.visited])], solved: [...new Set([...a.solved, ...b.solved])] };
}
export function addAtlasProgress(progress: AtlasProgress, kind: "visited" | "solved", id: string): AtlasProgress {
  if (!(kind === "visited" ? prefectureById.has(id) : topicIds.has(id))) return progress;
  return { ...progress, [kind]: [...new Set([...progress[kind], id])] };
}
export function saveAtlasProgress(progress: AtlasProgress): boolean {
  const existing = readStoredValue(ATLAS_PROGRESS_KEY);
  if (existing !== null && !parseAtlasProgress(existing)) return false;
  const encoded = JSON.stringify(progress);
  if (!parseAtlasProgress(encoded)) return false;
  return writeStoredValue(ATLAS_PROGRESS_KEY, encoded);
}
