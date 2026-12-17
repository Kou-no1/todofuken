import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {openBrowser,dismissOnboarding} from "./browser-helpers.mjs";
const browser=await openBrowser(),out="artifacts/qa";await fs.mkdir(out,{recursive:true});
try{for(const [width,height] of [[320,640],[390,844],[768,1024],[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"}),page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));await page.goto(process.env.APP_URL??"http://127.0.0.1:5174/");await dismissOnboarding(page);
 await page.locator('[data-view="map-skills"]').click();await page.locator(".map-skills").waitFor();
 assert.equal(await page.locator(".map-skills-modes button").count(),4);
 assert.equal(await page.locator(".map-skills-linked a").getAttribute("href"),"https://manabitane.jp/chizukigo/");
 const snapshot=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
 for(const mode of ["four","eight","scale","mixed"]){
  await page.locator('[data-map-mode="'+mode+'"]').click();
  await page.locator(".map-skills-start").click();
  assert.equal(await page.locator(".map-skills-grid .map-skills-cell").count(),25);
  assert.equal(await page.locator(".map-skills-answers button").count(),mode==="eight"?8:4);
  assert.ok(await page.locator(".atlas-body").evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  if(mode==="scale")await page.screenshot({path:out+"/map-skills-scale-"+width+".png"});
  for(let i=0;i<8;i++){
   const id=await page.locator(".map-skills-playing").getAttribute("data-map-question");
   const correct=await page.evaluate(async id=>{const {mapSkillQuestions}=await import("/src/data/mapSkills.ts");const q=mapSkillQuestions.find(x=>x.id===id);return q.choices.indexOf(q.answer);},id);
   const buttons=page.locator(".map-skills-answers button");
   await buttons.nth(i===0?(correct+1)%(await buttons.count()):correct).click();
   assert.match(await page.locator(".map-skills-feedback").textContent(),i===0?/答えを確認/:/正解/);
   await page.locator(".map-skills-feedback button").click();
  }
  assert.match(await page.locator(".map-skills-score").textContent(),/7 \/ 8/);
  await page.getByRole("button",{name:/まちがえた問題をもう一度/}).click();
  assert.match(await page.locator(".map-skills-progress").textContent(),/1 \/ 1/);
  const id=await page.locator(".map-skills-playing").getAttribute("data-map-question");
  const correct=await page.evaluate(async id=>{const {mapSkillQuestions}=await import("/src/data/mapSkills.ts");const q=mapSkillQuestions.find(x=>x.id===id);return q.choices.indexOf(q.answer);},id);
  await page.locator(".map-skills-answers button").nth(correct).click();await page.locator(".map-skills-feedback button").click();
  assert.match(await page.locator(".map-skills-score").textContent(),/1 \/ 1/);
  await page.getByRole("button",{name:"練習する分野を選び直す",exact:true}).click();
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())),snapshot);
 assert.deepEqual(errors,[]);await context.close();console.log("Map skills passed "+width);
}}finally{await browser.close();}
