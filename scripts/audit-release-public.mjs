import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {openBrowser,dismissOnboarding} from "./browser-helpers.mjs";
const entry=await fs.readFile("docs/index.html","utf8");
const bundle=entry.match(/\.\/assets\/index-[^"']+\.js/)?.[0]?.slice(2);
assert.ok(bundle,"Missing staged entry bundle");
const urls=["https://manabitane.jp/todofuken/","https://kou-no1.github.io/todofuken/"];
const browser=await openBrowser(),results=[];
try{
 for(const url of urls){
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  try{
   await page.goto(url,{waitUntil:"domcontentloaded",timeout:30000});
   await dismissOnboarding(page);
   await page.locator(".flagship-home").waitFor();
   assert.equal(await page.locator(".home-destination").count(),6);
   assert.equal(await page.locator(".mode-card").count(),6);
   assert.ok(await page.locator("script[type=module]").evaluateAll((scripts,name)=>scripts.some(s=>s.src.endsWith(name)),bundle),"Wrong deployed JS bundle");
   await page.locator('[data-view="landmarks"]').click();
   assert.match(await page.locator(".landmark-result-count").textContent(),/141件/);
   await page.locator(".landmark-regions").getByRole("button",{name:"中部地方",exact:true}).click();
   assert.match(await page.locator(".landmark-result-count").textContent(),/27件/);
   await page.locator(".landmark-regions").getByRole("button",{name:"関東地方",exact:true}).click();
   await page.locator("#landmark-query").fill("富岡");
   await page.locator('[data-landmark-id="landmark-gunma-tomioka"]').click();
   await page.locator(".landmark-detail img").scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector(".landmark-detail img")?.naturalWidth===760);
   assert.match(await page.locator(".landmark-detail").textContent(),/木骨煉瓦造/);
   await page.getByRole("button",{name:"← ホーム",exact:true}).click();
   await page.locator('[data-view="geography-test"]').click();
   assert.match(await page.locator(".geo-test-start").textContent(),/候補 561 問/);
   await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:15000});
   await context.setOffline(true);
   const offline=await context.newPage();
   await offline.goto(new URL("/todofuken/?offline-release=1",page.url()).href);
    await dismissOnboarding(offline);
   await offline.locator(".flagship-home").waitFor();
   await offline.locator(".daily-shortcut").click();
   await offline.waitForSelector(".puzzle-piece:not([disabled])");
   assert.equal(await offline.locator(".puzzle-piece").count(),5);
   assert.deepEqual(errors,[]);
   results.push({url,resolved:page.url(),bundle,landmarks:141,questions:561,offlineDailyPieces:5,status:"pass"});
  }catch(e){results.push({url,status:"fail",error:String(e),errors});}
  finally{await context.close();}
 }
}finally{await browser.close();}
console.log("PUBLIC_RELEASE_RESULTS "+JSON.stringify(results));
if(results.some(r=>r.status!=="pass"))process.exitCode=1;
