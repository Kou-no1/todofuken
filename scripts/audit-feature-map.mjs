import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {openBrowser,dismissOnboarding} from "./browser-helpers.mjs";
const browser=await openBrowser(),out="artifacts/qa";
await fs.mkdir(out,{recursive:true});
try{for(const [width,height] of [[320,640],[390,844],[768,1024],[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
 const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(process.env.APP_URL??"http://127.0.0.1:5174/");await dismissOnboarding(page);
 await page.locator('[data-view="feature-map"]').click();await page.locator(".feature-map-study").waitFor();
 assert.match(await page.locator(".feature-total").textContent(),/0 \/ 33/);
 for(const [i,count,name] of [[0,9,"日高山脈"],[1,10,"信濃川"],[2,5,"石狩平野"],[3,9,"京浜工業地帯"]]){
  await page.locator(".feature-kind-grid button").nth(i).click();
  assert.equal(await page.locator(".feature-list button").count(),count);
  await page.locator(".feature-list button").filter({hasText:name}).click();
  assert.match(await page.locator(".feature-detail h3").textContent(),new RegExp(name));
  assert.equal(await page.locator(".feature-study-map path").count(),47);
  await page.getByRole("button",{name:"周辺を拡大",exact:true}).click();
  assert.equal(await page.locator(".feature-map-figure.is-closeup").count(),1);
 }
 await page.screenshot({path:`${out}/feature-map-study-${width}.png`});
 await page.locator(".feature-study-tabs button").nth(1).click();
 await page.getByRole("button",{name:"全9問に挑戦",exact:true}).click();
 const id=await page.locator(".feature-quiz-question").getAttribute("data-feature-id");
 assert.ok(id);
 await page.locator(`.feature-choices [data-choice-id="${id}"]`).click();
 assert.match(await page.locator(".atlas-feedback").textContent(),/正解/);
 assert.match(await page.locator(".feature-total").textContent(),/1 \/ 33/);
 assert.ok(await page.locator(".atlas-body").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await page.screenshot({path:`${out}/feature-map-quiz-${width}.png`});
 await page.reload();await dismissOnboarding(page);await page.locator('[data-view="feature-map"]').click();
 assert.match(await page.locator(".feature-total").textContent(),/1 \/ 33/);
 assert.deepEqual(errors,[]);
 console.log("Feature map audit passed "+width);
 await context.close();
}}finally{await browser.close();}
