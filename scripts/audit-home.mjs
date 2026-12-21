import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {openBrowser,dismissOnboarding} from "./browser-helpers.mjs";
const browser=await openBrowser();
const out="artifacts/qa";
await fs.mkdir(out,{recursive:true});
const base=process.env.APP_URL??"http://127.0.0.1:5174/";
try{
 for(const [width,height] of [[320,640],[375,667],[390,844],[768,1024],[1024,768],[1440,900],[844,390]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
  await context.addInitScript(()=>{if(!sessionStorage.getItem("home-fixture")){sessionStorage.setItem("home-fixture","1");localStorage.setItem("pref-puzzle:atlas:v1",JSON.stringify({schemaVersion:1,visited:["gunma","tokyo"],solved:["food-gunma","craft-gunma","place-gunma","food-tokyo","land-fuji"]}));}});
  const page=await context.newPage();const errors=[];page.on("pageerror",error=>errors.push(error.message));
  await page.goto(base);await dismissOnboarding(page);
  const home=page.locator(".flagship-home");
  await home.waitFor();
  assert.equal(await page.locator(".flagship-map path").count(),47);
  assert.equal(await page.locator(".flagship-map-complete").count(),1);
  assert.match(await page.locator(".flagship-stat").nth(0).textContent(),/2 \/ 47/);
  assert.match(await page.locator(".flagship-stat").nth(1).textContent(),/4 \/ 141/);
  assert.match(await page.locator(".flagship-stat").nth(2).textContent(),/1 \/ 47/);
  assert.equal(await page.locator(".mode-card").count(),6);
  assert.equal(await page.locator(".home-destination").count(),6);
  assert.equal(await page.locator(".flagship-destinations [data-view]").count(),6);
  const ctaSizes=await page.locator(".home-destination,.flagship-start,.flagship-secondary button").evaluateAll(els=>els.map(el=>({label:el.textContent.trim().slice(0,45),w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height})));
  assert.ok(ctaSizes.every(x=>x.w>=48&&x.h>=48),JSON.stringify(ctaSizes));
  const layout=await home.evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,bodyWidth:document.body.scrollWidth,viewport:innerWidth}));
  assert.ok(layout.scroll<=layout.width+1&&layout.bodyWidth<=layout.viewport+1,JSON.stringify(layout));
  await page.screenshot({path:`${out}/flagship-home-${width}x${height}.png`});
  assert.equal(await page.locator(".curriculum-navigator").count(),0);
  await page.locator(".atlas-adult-entry").click();
  const curriculum=page.locator(".curriculum-navigator");
  assert.equal(await curriculum.locator(".curriculum-stages button").count(),5);
  assert.equal(await curriculum.locator('[data-stage="grade4"]').getAttribute("aria-pressed"),"true");
  assert.equal(await curriculum.locator(".curriculum-units button").count(),4);
  await curriculum.locator('[data-stage="grade3"]').click();
  assert.equal(await curriculum.locator(".curriculum-units button").count(),3);
  await curriculum.locator('[data-stage="grade5"]').click();
  assert.equal(await curriculum.locator(".curriculum-units button").count(),4);
  await curriculum.locator('[data-unit="g5-land"]').click();
  await page.locator(".feature-map-study").waitFor();
  await page.getByText("← 単元に戻る",{exact:true}).click();
  await curriculum.locator('[data-stage="unsure"]').click();
  await curriculum.locator('[data-unit="u-paper"]').click();
  await page.locator(".sample-visual-sheet").waitFor();
  assert.equal(await page.locator(".sample-visual-sheet").getAttribute("data-answer"),"no");
  await page.getByRole("button",{name:"解答・指導用",exact:true}).click();
  assert.match(await page.locator(".sample-visual-sheet").textContent(),/山梨県・静岡県/);
  await page.getByRole("button",{name:"児童用",exact:true}).click();
  assert.equal(await page.locator(".sample-answer").count(),0);
  await page.locator("#print-sample-title").waitFor();
  await curriculum.getByRole("button",{name:"自由に選ぶ ↓",exact:true}).click();
  assert.equal(await page.locator("#flagship-explore-title").evaluate(el=>el===document.activeElement),true);
  await page.locator(".flagship-start").click();
  assert.equal(await page.locator("#flagship-puzzle-title").evaluate(el=>el===document.activeElement),true);
  assert.ok(await page.locator("#flagship-puzzle-title").evaluate(el=>el.getBoundingClientRect().top>=0&&el.getBoundingClientRect().top<innerHeight));
  for(const [view,selector] of [["atlas",".atlas-pref-list"],["food",".regional-journey"],["gallery",".journey-gallery"],["compare",".regional-compare"],["themes",".atlas-topic-list"],["quiz",".atlas-quiz"],["capital-map",".capital-map-mode"],["geography-test",".geo-test"],["production",".production-study"],["feature-map",".feature-map-study"],["song",".song-practice"],["learning",".learning-dashboard"],["landmarks",".landmark-explorer"],["map-skills",".map-skills"],["layered-atlas",".layered-atlas"]]){
    await page.locator(`.flagship-home [data-view="${view}"]`).click();
    await page.locator(selector).waitFor();
    if(view==="food")assert.match(await page.locator(".regional-passport-count").textContent(),/4 \/ 141/);
    await page.getByRole("button",{name:"← ホーム",exact:true}).click();
    await home.waitFor();
  }
  assert.equal(await page.locator(".mode-card").count(),6);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:atlas:v1"))),{schemaVersion:1,visited:["gunma","tokyo"],solved:["food-gunma","craft-gunma","place-gunma","food-tokyo","land-fuji"]});
  assert.deepEqual(errors,[]);
  console.log("Flagship home audit passed "+width+"x"+height);
  await context.close();
 }
}finally{await browser.close();}

// Also verify the default screen before entering the full catalogue.
await import("./audit-mode-images.mjs");
await import("./audit-start.mjs");
await import("./audit-treasure.mjs");
