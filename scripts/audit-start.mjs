import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { openBrowser } from "./browser-helpers.mjs";

const base = process.env.APP_URL ?? "http://127.0.0.1:5174/";
const out = "artifacts/qa/b51";
const sizes = [[390,844],[390,664],[768,1024],[1280,800],[1366,768]];
const best = "pref-puzzle:best:prefecture-learn-region:kanto";
const value = JSON.stringify({mode:"prefecture-learn-region", regionId:"kanto", bestTimeSeconds:86,
  bestMistakes:1, achievedAt:"2026-12-10T00:00:00Z"});
const records = [], errors = [];
const browser = await openBrowser();
await fs.mkdir(out,{recursive:true});
try {
 for (const [width,height] of sizes) for (const old of [false,true]) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:true,locale:"ja-JP",
    reducedMotion:old?"reduce":"no-preference"});
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error") errors.push(m.text());});
  if(old) await page.addInitScript(([key,data])=>localStorage.setItem(key,data),[best,value]);
  await page.goto(base);
  const piece=page.locator(".first-piece"),target=page.locator(".first-target");
  await piece.waitFor();
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator(".first-bar button").count(),3);
  assert.equal(await page.locator(".onboarding-card,.curriculum-navigator,.atlas-guide").count(),0);
  assert.equal(await page.locator(".continue-play").count(),Number(old));
  assert.equal(await page.locator(".piece-dock button").first().innerText(),old?"つづきから":"北海道");
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const metric = await page.evaluate(()=>{
    const root=document.querySelector(".first-map");
    const buttons=[...root.querySelectorAll("button")].map(b=>b.getBoundingClientRect());
    return {controls:buttons.length,chars:[...root.innerText.replace(/\s/g,"")].length,
      screens:root.scrollHeight/root.clientHeight,
      fits:buttons.every(r=>r.width>=48&&r.height>=48&&r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth)
        &&root.scrollWidth<=root.clientWidth&&root.scrollTop===0};
  });
  assert.ok(metric.fits&&metric.screens===1,JSON.stringify({width,height,old,metric}));
  const demo = page.locator(".start-demo-piece");
  assert.equal(await demo.isVisible(), !old);
  assert.equal(await demo.evaluate(el=>getComputedStyle(el).animationName), "none");
  await page.screenshot({path:out+"/"+width+"x"+height+(old?"-saved":"-new")+".png"});
  await page.evaluate(()=>{
    document.addEventListener("pointerup",()=>{
      const start=performance.now();
      requestAnimationFrame(()=>{
        if(document.querySelector(".revealed")) window.responseMs=performance.now()-start;
      });
    },true);
  });
  if(old){
    await piece.tap();
    await target.tap();
  } else {
    const a=await piece.boundingBox(),b=await target.boundingBox();
    await page.mouse.move(a.x+a.width/2,a.y+a.height/2);
    await page.mouse.down();
    await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:5});
    await page.mouse.up();
  }
  await page.waitForFunction(()=>window.responseMs!=null,null,{timeout:3000});
  const ms=await page.evaluate(()=>window.responseMs);
  assert.ok(ms<=100,"First response "+ms);
  assert.equal(await page.locator(".map-hand").count(),0);
  assert.doesNotMatch(await page.locator(".first-map").innerText(),/1つ はめてみよう|場所によって/);
  await page.getByText("群馬県 →").click();
  await piece.focus();await page.keyboard.press("Enter");await page.keyboard.press("Enter");
  await page.getByText("場所によって けしきがちがう！").waitFor();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),best),old?value:null);
  records.push({width,height,old,...metric,ms});
  console.log(records.at(-1));
  if(old){
    await page.reload();
    await page.locator(".continue-play").click();
    await page.waitForSelector(".puzzle-piece");
    assert.equal(await page.locator(".puzzle-piece").count(),7);
  }
  await page.close();
 }
 assert.deepEqual(errors,[]);
 await fs.writeFile(out+"/measurements.json",JSON.stringify(records,null,2));
 const page=await browser.newPage({viewport:{width:390,height:664}});
 await page.goto(base);
 await page.getByText("先生・保護者",{exact:true}).click();
 const stages=await page.locator("[data-stage]").evaluateAll(els=>els.map(e=>e.dataset.stage));
 assert.equal(stages.length,5);
 const units=new Set();
 for(const stage of stages){
  await page.locator('[data-stage="'+stage+'"]').click();
  const ids=await page.locator("[data-unit]").evaluateAll(els=>els.map(e=>e.dataset.unit));
  for(const id of ids){
   const unit=page.locator('[data-unit="'+id+'"]');
   const route=await unit.getAttribute("data-curriculum-route");
   await unit.click();
   if(id==="u-paper") {
    assert.equal(await page.evaluate(()=>document.activeElement.id),"print-sample-title");
   } else {
    if(route==="puzzle")await page.locator(".brand-button").click();
    else await page.getByText("← 単元に戻る",{exact:true}).click();
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.unit),id);
   }
   units.add(id);
  }
 }
 assert.equal(units.size,17);
 await page.locator(".curriculum-free").click();
 assert.equal(await page.evaluate(()=>document.activeElement.id),"flagship-explore-title");
 await page.locator(".atlas-adult-entry").click();
 await page.locator(".start-settings button").last().click();
 await page.reload();await page.locator(".flagship-home").waitFor();
 await page.goto(base+"?stage=4");await page.locator(".first-piece").waitFor();
 assert.equal(new URL(page.url()).searchParams.get("stage"),"4");
 console.log("Curriculum 5/17, paper and free focus, entry priority OK");
} finally {await browser.close();}
