import {describe,it,expect} from "vitest";
import {curriculumPaths,CURRICULUM_SOURCE} from "../data/curriculumPaths";
describe("curriculum navigation",()=>{
 it("has five optional stages and unique units with valid routes and goals",()=>{
  expect(curriculumPaths.map(x=>x.id)).toEqual(["grade3","grade4","grade5","junior","unsure"]);
  const all=curriculumPaths.flatMap(s=>s.units);
  expect(all).toHaveLength(17);
  expect(new Set(all.map(u=>u.id)).size).toBe(all.length);
  const valid=new Set(["puzzle","atlas","capital-map","landmarks","feature-map","compare","production","geography-test","guide","map-skills","layered-atlas"]);
  for(const u of all){expect(valid.has(u.view)).toBe(true);expect(u.goal).toBeTruthy();expect(u.reference).toBeTruthy();}
  expect(CURRICULUM_SOURCE.url).toContain("mext.go.jp");
 });
 it("distinguishes adjacent learning and extension from the core grade content",()=>{
  const byId=(id:string)=>curriculumPaths.find(s=>s.id===id)!;
  expect(byId("grade3").units.find(u=>u.id==="g3-direction")?.scope).toBe("core");
  expect(byId("grade3").units.filter(u=>u.id!=="g3-direction").every(u=>u.scope==="extension")).toBe(true);
  expect(byId("grade4").units.find(u=>u.id==="g4-map-skills")?.view).toBe("map-skills");
  expect(byId("grade4").units.find(u=>u.id==="g4-capital")?.scope).toBe("extension");
  expect(byId("grade4").units[0].view).toBe("puzzle");
  expect(byId("grade5").units.map(u=>u.view)).toEqual(["feature-map","compare","layered-atlas","production"]);
  expect(byId("unsure").units.some(u=>u.view==="guide")).toBe(true);
 });
});
