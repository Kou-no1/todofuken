import {describe,it,expect} from "vitest";
import {journeyById,journeyRecords} from "../data/journeyCatalog";
import {filterJourneyGallery,normalizeSearch} from "../utils/journeyGallery";
import {journeyMedia,validateJourneyMedia,mediaFor,isKnownMediaId,type JourneyMedia} from "../data/journeyMedia";
describe("discovery gallery",()=>{
  it("keeps all 141 educational cards accessible with or without stamps",()=>{
    expect(filterJourneyGallery("","all","all","all",[])).toHaveLength(141);
    expect(filterJourneyGallery("","craft","kanto","all",[])).toHaveLength(7);
    expect(filterJourneyGallery("ぐんま","all","all","all",[])).toHaveLength(3);
    expect(filterJourneyGallery("オッキリコミ","food","all","all",[]).map(r=>r.id)).toEqual(["food-gunma"]);
    expect(normalizeSearch("　ｵｯｷﾘｺﾐ ")).toBe("おっきりこみ");
    expect(filterJourneyGallery("","all","all","collected",["food-gunma","craft-gunma","land-fuji"])).toHaveLength(2);
    expect(filterJourneyGallery("","all","all","missing",["food-gunma"])).toHaveLength(140);
  });
  it("corrects official reading and disambiguates garden sources",()=>{
    expect(journeyById.get("craft-gunma")?.reading).toBe("いせさきがすり");
    expect(journeyById.get("food-gunma")?.sourceUrl).toContain("32_1_gunma.html");
    expect(new Set(["place-ibaraki","place-ishikawa","place-okayama"].map(id=>journeyById.get(id)?.sourceUrl)).size).toBe(3);
  });
  it("registers only approved, local, valid artwork and keeps text fallback",()=>{
    expect(validateJourneyMedia(journeyMedia)).toEqual([]);
    expect(journeyMedia.every(m=>isKnownMediaId(m.id))).toBe(true);
    expect(journeyMedia).toHaveLength(20);
    const art=journeyMedia.filter(m=>m.id.startsWith("treasure-"));
    expect(art.map(m=>m.id)).toEqual(["treasure-hokkaido","treasure-gunma","treasure-post","treasure-school","treasure-orchard","treasure-shrine"]);
    expect(art.every(m=>m.detail.bytes+m.thumb.bytes<=300000)).toBe(true);
    expect(art.reduce((n,m)=>n+m.detail.bytes+m.thumb.bytes,0)).toBeLessThan(1000000);
    expect(journeyMedia.filter(m=>m.id.startsWith("landmark-"))).toHaveLength(8);
    expect(journeyMedia.filter(m=>m.id.startsWith("food-"))).toHaveLength(4);
    expect(journeyMedia.filter(m=>m.id.startsWith("specialty-"))).toHaveLength(2);
    expect(validateJourneyMedia(journeyMedia,true)).toEqual([]);
    expect(journeyMedia.every(m=>m.approvalScope==="free-educational-reference-only")).toBe(true);
    expect(mediaFor("specialty-hokkaido")?.originalWidth).toBe(627);
    expect(mediaFor("invalid")).toBeUndefined();
    const hash="a".repeat(64);
    const m={id:"food-gunma",status:"approved",origin:"generated",generatedAt:"2026-12-07",checkedAt:"2026-12-07",sourceUrl:"https://www.maff.go.jp/",alt:"参考イラスト",reviewNote:"確認",rightsNote:"確認",originalWidth:1254,originalHeight:1254,originalSha256:hash,
      thumb:{path:"atlas-art/food-gunma-thumb-"+hash.slice(0,12)+".webp",width:320,height:320,bytes:12000,sha256:hash},
      detail:{path:"atlas-art/food-gunma-detail-"+hash.slice(0,12)+".webp",width:960,height:960,bytes:90000,sha256:hash}} satisfies JourneyMedia;
    expect(validateJourneyMedia([m])).toEqual([]);
    expect(validateJourneyMedia([m,m]).length).toBeGreaterThan(0);
    expect(validateJourneyMedia([{...m,thumb:{...m.thumb,path:"https://other.example/art.webp"}}]).length).toBeGreaterThan(0);
    expect(validateJourneyMedia([{...m,detail:{...m.detail,width:2000}}]).length).toBeGreaterThan(0);
  });
});
