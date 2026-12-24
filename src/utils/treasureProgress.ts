import { industries, type IndustryId } from "../data/treasureStages";

export const TREASURE_KEY = "pref-puzzle:treasure:v1";
export type Collection = {schemaVersion:1; cards:IndustryId[]; cleared:number[]};
const empty = ():Collection => ({schemaVersion:1,cards:[],cleared:[]});

export function parseCollection(raw:string):Collection|null {
  try {
    const v=JSON.parse(raw);
    if(v?.schemaVersion!==1 || Object.keys(v).length!==3 ||
      !Array.isArray(v.cards) || !v.cards.every((id:unknown)=>industries.some(i=>i.id===id)) ||
      !Array.isArray(v.cleared) || !v.cleared.every((n:number)=>Number.isInteger(n)&&n>=1&&n<=5)) return null;
    return {schemaVersion:1,cards:[...new Set<IndustryId>(v.cards)],cleared:[...new Set<number>(v.cleared)]};
  } catch { return null; }
}
export function mergeCollection(a:Collection,b:Collection):Collection {
  return {schemaVersion:1,cards:[...new Set([...a.cards,...b.cards])],cleared:[...new Set([...a.cleared,...b.cleared])].sort()};
}
export function collection():Collection {
  try {return parseCollection(localStorage.getItem(TREASURE_KEY)??"")??empty();}
  catch {return empty();}
}
// Write only for completed actions. Do not replace damaged or newer records.
export function earn(stage:number|null, card?:IndustryId) {
  try {
    const raw=localStorage.getItem(TREASURE_KEY);
    const prev=raw===null?empty():parseCollection(raw);
    if(!prev) return false;
    const value=mergeCollection(prev,{schemaVersion:1,cards:card?[card]:[],cleared:stage?[stage]:[]});
    if(value.cards.length!==prev.cards.length || value.cleared.length!==prev.cleared.length)
      localStorage.setItem(TREASURE_KEY,JSON.stringify(value));
    return true;
  } catch { return false; }
}
