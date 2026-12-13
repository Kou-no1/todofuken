import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {openBrowser,dismissOnboarding} from "./browser-helpers.mjs";
const browser=await openBrowser(),out="artifacts/qa";await fs.mkdir(out,{recursive:true});
try{for(const [width,height] of [[320,640],[390,844],[768,1024],[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"}),page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));await page.goto(process.env.APP_URL??"http://127.0.0.1:5174/");await dismissOnboarding(page);
 await page.locator('[data-view="layered-atlas"]').click();await page.locator(".layered-atlas").waitFor();
 assert.equal(await page.locator(".layered-map [data-layer-pref]").count(),47);
 assert.equal(await page.locator(".layered-map [data-layer-point]").count(),5);
 const legend=await page.locator(".layered-legend").textContent();
 const snapshot=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
 await page.locator(".layered-regions button").filter({hasText:"関東地方"}).click();
 assert.equal(await page.locator(".layered-legend").textContent(),legend);
 assert.equal(await page.locator(".layered-map .is-in-scope").count(),7);
 await page.locator('[data-layer-slot="b"]').click();await page.locator('[data-layer-pick="tokyo"]').click();
 assert.match(await page.locator(".layered-difference").textContent(),/2,642/);
 await page.locator('[data-layer-metric="shipments"]').click();
 assert.match(await page.locator(".layered-difference").textContent(),/15,958/);
 await page.locator('[data-layer-kind="river"]').click();assert.ok(await page.locator(".layered-map [data-layer-point]").count()>0);
 await page.locator(".layered-feature-list button").first().click();await page.locator(".layered-feature-detail").waitFor();
 await page.getByRole("button",{name:"重ね表示なし",exact:true}).click();assert.equal(await page.locator(".layered-map [data-layer-point]").count(),0);
 assert.equal(await page.locator(".layered-feature-detail").count(),0);
 assert.ok(await page.locator(".atlas-body").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await page.screenshot({path:out+"/layered-atlas-"+width+".png"});
 assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),snapshot);
 await page.getByRole("button",{name:"群馬県の図鑑へ →",exact:true}).click();assert.match(await page.locator(".atlas-detail").textContent(),/群馬県/);
 assert.deepEqual(errors,[]);await context.close();console.log("Layered atlas passed "+width);
}}finally{await browser.close();}
