import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { openBrowser } from "./browser-helpers.mjs";

const base = process.env.APP_URL ?? "http://127.0.0.1:5174/";
const out = "artifacts/qa/b51";
const sizes = [[390,844],[390,664],[768,1024],[1280,800],[1366,768]];
const seen = "todofuken:onboarding:v1:seen";
const setting = "pref-puzzle:start-screen:v1";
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
  if(old) await page.addInitScript(([key,data,seen])=>{
    localStorage.setItem(key,data);
    localStorage.setItem(seen,"1");
  },[best,value,seen]);
  await page.goto(base);
  const piece=page.locator(".first-piece"),target=page.locator(".first-target");
  await piece.waitFor();
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator(".first-bar button").count(),3);
  const styles = await page.locator(".play-levels button").evaluateAll(buttons=>buttons.map(b=>{const s=getComputedStyle(b);return [s.backgroundColor,s.color,s.borderColor].join("|")}));
  assert.equal(new Set(styles).size,1);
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
  const question="はめた土地から、何が出てくる？";
  const choices=["名前だけ","山や川・産業の絵","何も出ない"];
  assert.equal(metric.controls,old?9:11);
  assert.equal(metric.chars,56+(width>=1280?5:0)+(old?5:[...question+choices.join("")].length));
  assert.equal(await page.locator(".prediction").count(),Number(!old));
  if(!old){
    assert.equal(await page.locator(".prediction p").textContent(),question);
    assert.deepEqual(await page.locator(".prediction button").allTextContents(),choices);
    await page.locator(".prediction button").nth(1).tap();
    assert.equal(await page.locator(".prediction button[aria-pressed=true]").textContent(),choices[1]);
  }
  const hand = page.locator(".map-hand");
  assert.equal(await hand.count(),old?0:1);
  if(!old){
    assert.equal(await hand.evaluate(el=>getComputedStyle(el).animationIterationCount),"3");
    await hand.evaluate(el=>{const a=el.getAnimations()[0];a.pause();a.currentTime=500;});
    assert.ok(await hand.evaluate(el=>{
      const h=el.getBoundingClientRect(), shape=el.parentElement.querySelector("path").getBoundingClientRect();
      return h.width===28 && h.height===32 && h.width<=shape.width/2 && h.height<=shape.height/2 &&
        h.x>shape.x+shape.width/2 && h.y>shape.y+shape.height/2 && getComputedStyle(el).pointerEvents==="none";
    }), "hand "+width+"x"+height);
  }
  await page.screenshot({path:out+"/"+width+"x"+height+(old?"-saved":"-new")+".png"});
  await page.evaluate(old=>{
    document.addEventListener("pointerup",event=>{
      if(old && !event.target.closest(".first-target"))return;
      const start=performance.now();
      requestAnimationFrame(function observe(){
        if(document.querySelector(".revealed")) window.responseMs=performance.now()-start;
        else if(performance.now()-start<200) requestAnimationFrame(observe);
      });
    },true);
  },old);
  if(old){
    await piece.tap();
    await target.tap();
  } else {
    const a=await piece.boundingBox(),b=await target.boundingBox();
    await page.mouse.move(a.x+a.width/2,a.y+a.height/2);
    await page.mouse.down();
    await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:5});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const error=await page.evaluate(()=>{
      const a=document.querySelector(".piece-ghost path").getBoundingClientRect();
      const b=document.querySelector(".islands > path").getBoundingClientRect();
      return Math.max(...["x","y","width","height"].map(k=>Math.abs(a[k]-b[k])));
    });
    assert.ok(error<1,"ghost alignment: "+error);
    await page.mouse.up();
  }
  await page.waitForFunction(()=>window.responseMs!=null,null,{timeout:3000});
  const ms=await page.evaluate(()=>window.responseMs);
  assert.ok(ms<=100,"First response "+ms);
  assert.equal(await page.locator(".map-hand").count(),0);
  assert.doesNotMatch(await page.locator(".first-map").innerText(),/1つ はめてみよう|場所によって/);
  await page.getByText("群馬県 →").click();
  assert.equal(await hand.count(),0);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),seen),"1");
  await piece.focus();await page.keyboard.press("Enter");await page.keyboard.press("Enter");
  await page.getByText("場所によって けしきがちがう！").waitFor();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),best),old?value:null);
  assert.equal(await page.locator(".reveal-copy h3").innerText(),"わかった！");
  assert.equal(await page.locator(".reveal-copy h3 + p").innerText(),"場所がちがうと、山や川、さかんな仕事もちがう。");
  const reason=page.locator(".reveal-copy h3 + p + details summary");
  assert.equal(await reason.getAttribute("aria-label"),"理由");
  assert.equal(await reason.innerText(),"？");
  await reason.click();
  assert.equal(await page.locator("details[open] p:visible").count(),3);
  await reason.click();
  assert.equal(await page.locator("details[open]").count(),0);
  records.push({width,height,old,...metric,ms});
  console.log(records.at(-1));
  await page.reload();
  await piece.waitFor();
  assert.equal(await page.locator(".prediction").count(),0);
  assert.equal(await hand.count(),0);
  if(old){
    await page.locator(".continue-play").click();
    await page.waitForSelector(".puzzle-piece");
    assert.equal(await page.locator(".puzzle-piece").count(),7);
  }
  await page.close();
 }
 // Real touch events at double pixel density. The production ghost sits 100 CSS px above the finger.
 const touch=await browser.newPage({viewport:{width:390,height:664},deviceScaleFactor:2,hasTouch:true,reducedMotion:"reduce"});
 touch.on("pageerror",e=>errors.push(e.message));
 await touch.goto(base);
 const session=await touch.context().newCDPSession(touch);
 const send=(type,x,y)=>session.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x,y,id:1}]});
 for(let i=0;i<2;i++){
   const a=await touch.locator(".first-piece").boundingBox(), b=await touch.locator(".first-target").boundingBox();
   await send("touchStart",a.x+a.width/2,a.y+a.height/2);
   await send("touchMove",b.x+b.width/2+9,b.y+b.height/2+100);
   await touch.waitForFunction(()=>{
     const ghost=document.querySelector(".piece-ghost path"), goal=document.querySelector(".islands > path");
     const a=ghost.getBoundingClientRect(), b=goal.getBoundingClientRect();
     return ghost.parentElement.getAttribute("visibility")==="visible" &&
       ["x","y","width","height"].every(k=>Math.abs(a[k]-b[k])<1);
   },null,{timeout:3000});
   await send("touchEnd");
   await touch.locator(".revealed").waitFor();
   if(i===0)await touch.locator(".continue-play").click();
 }
 await touch.close();
 // Exercise all octants independently of the implementation on an unseen, reduced-motion device.
 const retry=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
 retry.on("pageerror",e=>errors.push(e.message));
 retry.on("console",m=>{if(m.type()==="error") errors.push(m.text());});
 await retry.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new DOMException("blocked","SecurityError")};});
 await retry.goto(base);
 const piece=retry.locator(".first-piece"), goal=retry.locator(".first-target");
 await piece.waitFor();
 assert.equal(await retry.locator(".map-hand").evaluate(e=>getComputedStyle(e).animationName),"none");
 const arrow=retry.locator(".miss-arrow line");
 for(const [x,y,name] of [[0,-1,"北"],[1,-1,"北東"],[1,0,"東"],[1,1,"南東"],[0,1,"南"],[-1,1,"南西"],[-1,0,"西"],[-1,-1,"北西"]]){
   const a=await piece.boundingBox(), b=await goal.boundingBox();
   const tx=b.x+b.width/2,ty=b.y+b.height/2;
   await retry.mouse.move(a.x+a.width/2,a.y+a.height/2);
   await retry.mouse.down();
   await retry.mouse.move(tx-x*85,ty-y*85,{steps:3});
   await retry.mouse.up();
   await retry.waitForFunction(dir=>document.querySelector(".piece-dock strong").textContent==="もう少し "+dir+"！",name,{timeout:1500});
   const hint=await retry.locator(".piece-dock strong").innerText();
   assert.match(hint,/^もう少し (北|北東|東|南東|南|南西|西|北西)！$/);
   assert.equal(hint,"もう少し "+name+"！");
   const coords=await arrow.evaluate(el=>["x1","y1","x2","y2"].map(k=>Number(el.getAttribute(k))));
   [tx-x*85,ty-y*85,tx,ty].forEach((v,i)=>assert.ok(Math.abs(v-coords[i])<2));
   if(name!=="北西") await arrow.waitFor({state:"detached",timeout:2000});
 }
 await goal.click();
 await retry.locator(".revealed").waitFor();
 assert.equal(await arrow.count(),0);
 assert.equal(await retry.locator(".map-hand").count(),0);
 await retry.reload();await retry.locator(".map-hand").waitFor();
 await retry.close();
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
 const levelKey="pref-puzzle:start-level:v1";
 const options=page.locator(".start-settings [role=group] button");
 assert.deepEqual(await options.allTextContents(),["見習い","一人前","名人"]);
 await options.last().click();
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),levelKey),"master");
 await page.locator(".start-settings > button").last().click();
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),setting),"home");
 await page.reload();await page.locator(".flagship-home").waitFor();
 const buttons=page.locator(".flagship-home .start-settings > button");
 assert.equal(await buttons.last().getAttribute("aria-pressed"),"true");
 await buttons.first().click();
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),setting),"puzzle");
 assert.equal(await options.last().getAttribute("aria-pressed"),"true");
 await page.evaluate(()=>{for(const [mode,seconds] of [["prefecture-national",120],["prefecture-national-master",45]]) localStorage.setItem("pref-puzzle:best:"+mode,JSON.stringify({mode,bestTimeSeconds:seconds,bestMistakes:0,achievedAt:"2026-12-10T00:00:00Z"}))});
 await page.reload();
 await page.locator(".puzzle-piece:not([disabled])").first().waitFor();
 assert.match(await page.locator(".status-message").innerText(),/ピースを持つと、名前が出ます/);
 assert.match(await page.locator(".status-message").innerText(),/全国 ハードモード（名人）/);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:last-puzzle:v1")).playMode),"master");
 assert.equal(await page.locator('[aria-label="タイムアタック"] strong').last().innerText(),"0:45");
 assert.equal(await page.locator(".hint-panel").count(),0);
 const view=await page.locator(".japan-map").getAttribute("viewBox");
 await page.locator(".puzzle-piece").first().dispatchEvent("pointerdown",{pointerId:7,button:0,isPrimary:true,bubbles:true,pointerType:"mouse"});
 await page.locator(".drag-layer").waitFor();
 assert.doesNotMatch(await page.locator(".status-message").innerText(),/地方|ヒント|県庁/);
 assert.equal(await page.locator(".japan-map").getAttribute("viewBox"),view);
 await page.goto(base+"?stage=1");
 await page.locator(".first-piece").focus();
 await page.keyboard.press("Space");await page.keyboard.press("Escape");
 assert.equal(await page.locator(".first-piece").getAttribute("aria-pressed"),"false");
 for(const [i,title] of ["覚えるモード（見習い）","カラーモード（一人前）","ハードモード（名人）"].entries()){
   await page.goto(base+"?stage=1");
   await page.locator(".play-levels button").nth(i).click();
   await page.locator(".status-message").waitFor();
   assert.ok((await page.locator(".status-message").innerText()).includes(title));
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),levelKey),"master");
 }
 await page.goto(base+"?stage=1");
 await page.locator(".continue-play").click();
 await page.locator(".status-message").waitFor();
 assert.match(await page.locator(".status-message").innerText(),/（名人）/);
 await page.goto(base+"?stage=1");
 await page.locator(".start-more").click();
 const skip=page.getByText("スキップ",{exact:true});
 await page.locator(".flagship-home").waitFor();
 if(await skip.isVisible()) await skip.click();
 const hardCard=page.locator(".mode-card").filter({hasText:"全国47ピース"});
 assert.match(await hardCard.innerText(),/2:00/);
 assert.doesNotMatch(await hardCard.innerText(),/0:45/);
 assert.equal(await page.locator(".master-best").innerText(),"名人 ベスト 0:45");
 assert.match(await page.locator(".start-settings").innerText(),/次からは最初の画面をとばして/);
 await options.nth(1).click();
 await hardCard.click();
 await page.locator(".hint-panel").waitFor();
 assert.equal(await page.locator('[aria-label="タイムアタック"] strong').last().innerText(),"2:00");
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:last-puzzle:v1")).playMode),"time-attack");
 await page.goto(base);
 await page.locator(".status-message").waitFor();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:last-puzzle:v1")).playMode),"time-attack-color");
 assert.match(await page.locator(".status-message").innerText(),/カラーモード/);
 await page.goto(base+"?stage=4");await page.locator("[data-hunt='4']").waitFor();
 assert.equal(new URL(page.url()).searchParams.get("stage"),"4");
 console.log("Curriculum 5/17, paper and free focus, entry priority OK");
} finally {await browser.close();}
