import {describe,it,expect,vi} from "vitest";
import {gradeBands,routeUnits,routeUnitById,unitsForGrade,ROUTE_CURRICULUM} from "../data/learningRoutes";
import {emptyRoutePreference,selectRouteGrade,openRouteUnit,parseRoutePreference,saveRoutePreference,loadRoutePreference,recommendedUnit,nextRouteUnit,ROUTE_PREF_KEY} from "../utils/learningRoutePrefs";
import {geoCategories} from "../data/geographyQuestions";
describe("grade and unit routes",()=>{
 it("covers all five learning stages, unique stable IDs and valid source metadata",()=>{
  expect(gradeBands).toHaveLength(5);
  expect(routeUnitById.size).toBe(routeUnits.length);
  for(const g of gradeBands){const u=unitsForGrade(g.id);expect(u.length).toBeGreaterThanOrEqual(3);expect(u.every(r=>r.goal&&r.curriculumRef&&ROUTE_CURRICULUM[r.source].url.startsWith("https://"))).toBe(true);}
  for(const u of routeUnits)if(u.target.kind==="atlas"&&u.target.options?.geoCategory&&u.target.options.geoCategory!=="all")expect(geoCategories.some(c=>c.id===u.target.options?.geoCategory)).toBe(true);
  expect(routeUnitById.get("g4-puzzle")?.alignment).toBe("verified");
  expect(routeUnitById.get("g4-capital")?.alignment).toBe("recommended");
  expect(routeUnitById.get("g5-industry")?.target).toEqual({kind:"atlas",view:"production",options:{industryTab:"industry"}});
 });
 it("continues only a valid unit for the selected stage and changes without editing scores",()=>{
  const p=selectRouteGrade(emptyRoutePreference(),"g4");
  expect(recommendedUnit(p)?.id).toBe("g4-puzzle");
  const old=openRouteUnit("g4-atlas")!;
  expect(recommendedUnit(old)?.id).toBe("g4-atlas");
  expect(nextRouteUnit(old)?.id).toBe("g4-capital");
  expect(selectRouteGrade(old,"g5")).toEqual({schemaVersion:1,grade:"g5",lastUnitId:null});
  expect(openRouteUnit("unknown")).toBeNull();
  expect(parseRoutePreference('{"schemaVersion":1,"grade":"g5","lastUnitId":"g4-atlas"}')).toBeNull();
  expect(parseRoutePreference('{"schemaVersion":2,"grade":"g4","lastUnitId":null}')).toBeNull();
 });
 it("persists only route preference, protects invalid future format and all learning keys",()=>{
  const mem=new Map([["pref-puzzle:atlas:v1","existing"]]);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>mem.get(k)??null,setItem:(k:string,v:string)=>mem.set(k,v)});
  try{const p=openRouteUnit("g5-industry")!;expect(saveRoutePreference(p)).toBe(true);expect(loadRoutePreference()).toEqual(p);expect(saveRoutePreference(emptyRoutePreference())).toBe(true);expect(mem.get("pref-puzzle:atlas:v1")).toBe("existing");mem.set(ROUTE_PREF_KEY,'{"schemaVersion":2}');expect(saveRoutePreference(p)).toBe(false);expect(mem.get(ROUTE_PREF_KEY)).toBe('{"schemaVersion":2}');}finally{vi.unstubAllGlobals();}
 });
});
