import {gradeBands,routeUnitById,unitsForGrade,type GradeBand} from "../data/learningRoutes";
import {readStoredValue,writeStoredValue} from "./storage";
export const ROUTE_PREF_KEY="pref-puzzle:learning-route:v1";
export type RoutePreference={schemaVersion:1;grade:GradeBand|null;lastUnitId:string|null};
export const emptyRoutePreference=():RoutePreference=>({schemaVersion:1,grade:null,lastUnitId:null});
export function parseRoutePreference(raw:string|null):RoutePreference|null{
 try{
  const v=JSON.parse(raw??"null");
  if(v?.schemaVersion!==1||!(v.grade===null||gradeBands.some(g=>g.id===v.grade))||!(v.lastUnitId===null||typeof v.lastUnitId==="string"))return null;
  if(v.lastUnitId!==null&&routeUnitById.get(v.lastUnitId)?.grade!==v.grade)return null;
  return {schemaVersion:1,grade:v.grade,lastUnitId:v.lastUnitId};
 }catch{return null;}
}
export function loadRoutePreference(){return parseRoutePreference(readStoredValue(ROUTE_PREF_KEY))??emptyRoutePreference();}
export function selectRouteGrade(old:RoutePreference,grade:GradeBand|null):RoutePreference{
 return {schemaVersion:1,grade,lastUnitId:old.grade===grade?old.lastUnitId:null};
}
export function openRouteUnit(id:string):RoutePreference|null{
 const u=routeUnitById.get(id);return u?{schemaVersion:1,grade:u.grade,lastUnitId:id}:null;
}
export function saveRoutePreference(p:RoutePreference){
 const raw=readStoredValue(ROUTE_PREF_KEY);
 if(raw!==null&&!parseRoutePreference(raw))return false;
 const serialized=JSON.stringify(p);return !!parseRoutePreference(serialized)&&writeStoredValue(ROUTE_PREF_KEY,serialized);
}
export function recommendedUnit(p:RoutePreference){
 if(!p.grade)return undefined;
 const list=unitsForGrade(p.grade);
 return list.find(u=>u.id===p.lastUnitId)??list[0];
}
export function nextRouteUnit(p:RoutePreference){
 if(!p.grade||!p.lastUnitId)return undefined;
 const list=unitsForGrade(p.grade),i=list.findIndex(u=>u.id===p.lastUnitId);
 return i>=0?list[i+1]:undefined;
}
