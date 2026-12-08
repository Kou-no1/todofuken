import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {openBrowser,dismissOnboarding} from "./browser-helpers.mjs";
const browser=await openBrowser();
const base=process.env.APP_URL??"http://127.0.0.1:5174/";
const out="artifacts/qa";
await fs.mkdir(out,{recursive:true});
try{
 for(const [width,height] of [[320,640],[390,844],[768,1024],[1440,900]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
  const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base);await dismissOnboarding(page);
  await page.locator('[data-view="geography-test"]').click();
  await page.locator(".geo-test-start").waitFor();
  assert.match(await page.locator(".geo-test-start").textContent(),/候補 561 問/);
  await page.locator(".geo-count-grid button").nth(2).click();
  assert.match(await page.locator(".geo-test-start").textContent(),/この条件で 50 問/);
  await page.locator(".geo-category-grid button").filter({hasText:"地形・産業"}).click();
  assert.match(await page.locator(".geo-test-start").textContent(),/この条件で 38 問/);
  await page.locator(".geo-category-grid button").first().click();
  await page.locator(".geo-count-grid button").first().click();
  await page.screenshot({path:`${out}/geo-test-setup-${width}.png`});
  await page.locator(".geo-test-start .atlas-primary").click();
  const ids=new Set();let missed;
  for(let i=0;i<10;i++){
   const id=await page.locator(".geo-test-playing").getAttribute("data-question-id");
   assert.ok(id&&!ids.has(id));ids.add(id);
   const correct=await page.evaluate(async id=>{const {geographyQuestionById}=await import("/src/data/geographyQuestions.ts");return geographyQuestionById.get(id).answer.text;},id);
   const choices=page.locator(".geo-options button");
   const good=choices.filter({hasText:correct});
   // Compare base text directly, without ruby reading, to avoid substring collisions.
   const texts=await choices.locator("strong").evaluateAll(els=>els.map(el=>{const copy=el.cloneNode(true);copy.querySelectorAll("rt").forEach(x=>x.remove());return copy.textContent;}));
   const index=texts.indexOf(correct);assert.ok(index>=0,correct);
   if(i===0){missed=id;await choices.nth((index+1)%texts.length).click();}
   else await choices.nth(index).click();
   if(i===0)await page.screenshot({path:`${out}/geo-test-question-${width}.png`});
   await page.locator(".geo-submit").click();
  }
  assert.equal(ids.size,10);
  assert.match(await page.locator(".geo-score").textContent(),/9 \/ 10/);
  assert.equal(await page.locator(".geo-answer-review.is-wrong").count(),1);
  await page.screenshot({path:`${out}/geo-test-result-${width}.png`});
  await page.getByRole("button",{name:/まちがえた問題だけ再挑戦/}).click();
  assert.equal(await page.locator(".geo-test-playing").getAttribute("data-question-id"),missed);
  const correct=await page.evaluate(async id=>{const {geographyQuestionById}=await import("/src/data/geographyQuestions.ts");return geographyQuestionById.get(id).answer.text;},missed);
  const choices=page.locator(".geo-options button");
  const texts=await choices.locator("strong").evaluateAll(els=>els.map(el=>{const copy=el.cloneNode(true);copy.querySelectorAll("rt").forEach(x=>x.remove());return copy.textContent;}));
  await choices.nth(texts.indexOf(correct)).click();await page.locator(".geo-submit").click();
  assert.match(await page.locator(".geo-score").textContent(),/1 \/ 1/);
  await page.getByRole("button",{name:"問題を選び直す",exact:true}).click();
  assert.ok(await page.getByRole("button",{name:"苦手だけ復習（0問）",exact:true}).isDisabled());
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:geography-test:v1")));
  assert.equal(saved.items[missed].attempts,2);assert.equal(saved.items[missed].lastCorrect,true);
  assert.ok(await page.locator(".atlas-body").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.reload();await dismissOnboarding(page);await page.locator('[data-view="geography-test"]').click();
  assert.ok(await page.getByRole("button",{name:"苦手だけ復習（0問）",exact:true}).isDisabled());
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:geography-test:v1"))),saved);
  assert.deepEqual(errors,[]);
  console.log("Geography test audit passed "+width+"x"+height);
  await context.close();
 }
}finally{await browser.close();}
