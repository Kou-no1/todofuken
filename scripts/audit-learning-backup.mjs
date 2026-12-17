import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {openBrowser,dismissOnboarding} from "./browser-helpers.mjs";
const browser=await openBrowser();const base=process.env.APP_URL??"http://127.0.0.1:5174/";const out="artifacts/qa";await fs.mkdir(out,{recursive:true});
try{
 for(const [width,height] of [[320,640],[390,844],[1024,768],[1440,900]]){
  const context=await browser.newContext({viewport:{width,height},acceptDownloads:true,reducedMotion:"reduce"});
  const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base);await dismissOnboarding(page);
  await page.evaluate(()=>{
   localStorage.setItem("pref-puzzle:atlas:v1",JSON.stringify({schemaVersion:1,visited:["gunma"],solved:["food-gunma"]}));
   localStorage.setItem("pref-puzzle:capital-map:v1",JSON.stringify({schemaVersion:1,label:["gunma"],pin:[]}));
   localStorage.setItem("pref-puzzle:geography-test:v1",JSON.stringify({schemaVersion:1,items:{"shape-gunma":{attempts:2,correct:1,lastCorrect:false}}}));
   localStorage.setItem("pref-puzzle:best:prefecture-national",JSON.stringify({mode:"prefecture-national",bestTimeSeconds:108,bestMistakes:2,achievedAt:"2026-12-08T00:00:00Z"}));
   localStorage.setItem("pref-puzzle:landmarks:v1",JSON.stringify({schemaVersion:1,completed:["place-gunma"]}));
   localStorage.setItem("other-app:record","keep");
  });
  await page.reload();await dismissOnboarding(page);await page.locator('[data-view="learning"]').click();await page.locator(".learning-dashboard").waitFor();
  assert.match(await page.locator(".learning-overview").first().textContent(),/図鑑で見た都道府県1 \/ 47/);
  assert.match(await page.locator(".learning-best").textContent(),/1:48/);
  assert.equal(await page.locator(".learning-categories>div").count(),9);
  const layout=await page.locator(".atlas-body").evaluate(el=>({w:el.clientWidth,s:el.scrollWidth}));assert.ok(layout.s<=layout.w+1,JSON.stringify(layout));
  await page.screenshot({path:`${out}/learning-dashboard-${width}.png`});
  await page.locator(".learning-guide-link").click();
  const download=page.waitForEvent("download");
  await page.getByRole("button",{name:"全学習記録を保存（JSON）",exact:true}).click();
  const file=await download;
  const backup=JSON.parse(await fs.readFile(await file.path(),"utf8"));assert.equal(backup.format,"manabitane-todofuken-learning");assert.equal(Object.keys(backup.records).length,5);assert.ok(backup.records["pref-puzzle:landmarks:v1"]);assert.ok(!backup.records["other-app:record"]);
  const before=await page.evaluate(()=>localStorage.getItem("pref-puzzle:atlas:v1"));
  backup.records["pref-puzzle:atlas:v1"]=JSON.stringify({schemaVersion:1,visited:["tokyo"],solved:["food-tokyo"]});
  backup.records["pref-puzzle:landmarks:v1"]=JSON.stringify({schemaVersion:1,completed:["landmark-okinawa-iriomote"]});
  const input=page.locator("#learning-backup-file");
  await input.setInputFiles({name:"transfer.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(backup))});
  await page.locator(".learning-backup-preview").waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem("pref-puzzle:atlas:v1")),before);
  await page.getByRole("button",{name:"記録を統合する",exact:true}).click();
  assert.match(await page.locator(".learning-backup-message").textContent(),/2件を追加・統合/);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:atlas:v1")).visited),["gunma","tokyo"]);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:landmarks:v1")).completed),["place-gunma","landmark-okinawa-iriomote"]);
  await input.setInputFiles({name:"invalid.json",mimeType:"application/json",buffer:Buffer.from('{"schemaVersion":2}')});
  await page.getByText("読み込めないバックアップです。元の学習記録は変更していません。",{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem("other-app:record")),"keep");
  await page.locator(".atlas-nav button").filter({hasText:"学習のきろく"}).click();await page.locator(".learning-dashboard").waitFor();
  assert.match(await page.locator(".learning-overview").first().textContent(),/図鑑で見た都道府県2 \/ 47/);
  assert.match(await page.locator(".learning-overview").first().textContent(),/名所探究パスポート2 \/ 141/);
  assert.deepEqual(errors,[]);
  console.log("Learning backup audit passed "+width+"x"+height);await context.close();
 }
}finally{await browser.close();}
