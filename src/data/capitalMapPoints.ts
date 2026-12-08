import coordinates from "./capitalCoordinates.json";
import { prefectures } from "./prefectures";
// Recovered using the original generator and pinned upstream GeoJSON.
// 46 of 47 current paths reproduced exactly; the existing hand-adjusted map remains untouched.
export const CAPITAL_MAP_SOURCE = {
  coordinatesUrl:"https://github.com/BeaGietner/JapanEdStats/blob/main/Documentation.qmd",
  referenceUrl:"https://ton2net.com/yakuba_address/",
  gsiUrl:"https://www.gsi.go.jp/KOKUJYOHO/center-faq.html",
  geometryRevision:"513fb852832c99470e16b95a30ddd68bf3469dc0",
  checkedAt:"2026-12-08",
  projectionRun:"https://github.com/Kou-no1/todofuken/actions/runs/47955620625"
} as const;
export const CAPITAL_PROJECTION={xOrigin:-5098.456827448865,yOrigin:1933.380636139136,scale:41.77997818797485} as const;
type Coordinate={lat:number;lon:number};
export function projectCapital(coordinate:Coordinate){
  const {xOrigin,yOrigin,scale}=CAPITAL_PROJECTION;
  return {x:xOrigin+coordinate.lon*scale,y:yOrigin-coordinate.lat*scale};
}
const data:Record<string,Coordinate>=coordinates;
export const capitalMapPoints=prefectures.map(p=>{
  const coordinate=data[p.id];
  return {id:p.id,prefecture:p,coordinate,point:projectCapital(coordinate)};
});
export const capitalMapById=new Map(capitalMapPoints.map(p=>[p.id,p]));
export type CapitalMapPoint=typeof capitalMapPoints[number];
