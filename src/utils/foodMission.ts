import { regionalStudy, regionalStudyById, foodMissionId } from "../data/regionalStudy";
import { prefectureById } from "../data/prefectures";

export type FoodQuestion = { id: string; prefectureId: string; choiceIds: string[]; answerIndex: number };
export function shuffleItems<T>(items: readonly T[], rng = Math.random): T[] {
  const result = [...items];
  for(let i=result.length-1;i>0;i--) {
    const j = Math.floor(rng()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
export function createFoodMission(regionId: string, solved: readonly string[], uncollectedOnly: boolean, rng = Math.random): FoodQuestion[] {
  const scope = regionalStudy.filter(r => regionId === "all" || prefectureById.get(r.id)?.regionId === regionId);
  const solvedIds = new Set(solved);
  const targets = scope.filter(r => !uncollectedOnly || !solvedIds.has(foodMissionId(r.id)));
  return shuffleItems(targets,rng).map(target => {
    const sameRegion = scope.filter(r=>r.id!==target.id);
    const otherRegion = regionalStudy.filter(r=>r.id!==target.id && !sameRegion.some(s=>s.id===r.id));
    const distractors = [...shuffleItems(sameRegion,rng), ...shuffleItems(otherRegion,rng)].slice(0,2).map(r=>r.id);
    const choiceIds = shuffleItems([target.id,...distractors],rng);
    return {id:foodMissionId(target.id),prefectureId:target.id,choiceIds,answerIndex:choiceIds.indexOf(target.id)};
  });
}
export function getFoodCollections(solved: readonly string[]): string[] {
  const ids = new Set(solved);
  return regionalStudy.filter(r=>ids.has(foodMissionId(r.id)) && regionalStudyById.has(r.id)).map(r=>r.id);
}
