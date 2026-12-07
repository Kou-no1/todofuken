import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { openBrowser, dismissOnboarding } from "./browser-helpers.mjs";

const browser=await openBrowser();
const base=process.env.APP_URL ?? "http://127.0.0.1:5174/";
const out="artifacts/qa";
await fs.mkdir(out,{recursive:true});
try {
  for(const width of [320,390,768,1024,1440]) {
    const context=await browser.newContext({viewport:{width,height:width<500?720:900},acceptDownloads:true});
    const page=await context.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.goto(base); await dismissOnboarding(page);
    await page.evaluate(()=>localStorage.setItem("pref-puzzle:learning:v1","legacy"));
    await page.locator(".atlas-shortcut").click();
    await page.waitForSelector(".atlas-pref-list");
    assert.equal(await page.locator(".atlas-pref-list button").count(),47);
    assert.equal(await page.locator(".atlas-map path").count(),47);
    const tokyo=page.locator(".atlas-pref-list button").filter({hasText:"東京都"});
    await tokyo.focus(); await page.keyboard.press("Enter");
    await page.waitForSelector(".atlas-detail h3");
    assert.match(await page.locator(".atlas-detail").textContent(),/東京都/);
    assert.match(await page.locator(".regional-agriculture").textContent(),/226億円/);
    assert.match(await page.locator(".regional-culture").textContent(),/深川めし/);
    assert.match(await page.locator(".regional-craft").textContent(),/江戸切子/);
    assert.match(await page.locator(".regional-place").textContent(),/浅草/);
    assert.equal(await page.locator(".atlas-map .is-selected").count(),1);
    await page.getByRole("button",{name:"関東地方",exact:true}).click();
    assert.equal(await page.locator(".atlas-pref-list button").count(),7);
    await page.locator(".atlas-nav button").nth(1).click();
    assert.equal(await page.locator(".atlas-map .is-marked").count(),2);
    await page.getByRole("button",{name:"白黒表示"}).click();
    assert.equal(await page.locator(".atlas-monochrome").count(),1);
    assert.ok(await page.locator(".atlas-body").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.screenshot({path:`${out}/atlas-${width}.png`});
    await page.locator(".atlas-nav button").nth(2).click();
    for(const index of [0,1,2,0,1]){
      await page.locator(".atlas-answers button").nth(index).click();
      await page.locator(".atlas-quiz .atlas-primary").click();
    }
    assert.match(await page.locator(".atlas-score").textContent(),/5 \/ 5/);
    await page.locator(".atlas-nav button").nth(3).click();
    assert.equal(await page.locator(".regional-compare-grid article").count(),2);
    assert.match(await page.locator(".regional-compare-grid").textContent(),/3,103億円/);
    await page.locator(".regional-picker button").filter({hasText:"群馬県"}).click();
    assert.match(await page.locator(".regional-compare-grid").textContent(),/2,868億円/);
    assert.ok(await page.locator(".atlas-body").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.screenshot({path:`${out}/agriculture-compare-${width}.png`});
    await page.locator(".atlas-nav button").nth(4).click();
    assert.equal(await page.locator(".regional-stamps button").count(),47);
    await page.screenshot({path:`${out}/food-journey-${width}.png`});
    await page.getByRole("button",{name:"関東地方",exact:true}).click();
    assert.equal(await page.locator(".regional-stamps button").count(),7);
    await page.getByRole("button",{name:"まだの県に挑戦（7県）"}).click();
    const correctFood=await page.evaluate(async()=>{
      const {prefectures}=await import("/src/data/prefectures.ts");
      const {regionalStudyById}=await import("/src/data/regionalStudy.ts");
      const heading=document.querySelector(".regional-travel-question h3")?.textContent??"";
      return regionalStudyById.get(prefectures.find(p=>heading.startsWith(p.name))?.id)?.food;
    });
    assert.ok(correctFood);
    await page.locator(".regional-food-choices button").filter({hasText:correctFood}).click();
    assert.match(await page.locator(".atlas-feedback").textContent(),/スタンプ獲得/);
    await page.getByRole("button",{name:"旅の手帳にもどる"}).click();
    assert.equal(await page.locator(".regional-stamps .is-collected").count(),1);
    assert.match(await page.locator(".regional-passport-count").textContent(),/1 \/ 47/);
    for(const kind of ["craft","place"]){
      await page.locator(".journey-course-grid button").nth(kind==="craft"?1:2).click();
      await page.getByRole("button",{name:"まだの問題から5問",exact:true}).click();
      const name=await page.evaluate(async()=>{const {journeyById}=await import("/src/data/journeyCatalog.ts");return journeyById.get(document.querySelector(".regional-travel-question")?.getAttribute("data-mission-id"))?.name;});
      assert.ok(name);
      await page.locator(".regional-food-choices button").filter({hasText:name}).click();
      assert.match(await page.locator(".atlas-feedback").textContent(),/スタンプ獲得/);
      await page.getByRole("button",{name:"旅の手帳にもどる"}).click();
      assert.match(await page.locator(".regional-passport-count").textContent(),/1 \/ 47/);
    }
    await page.locator(".journey-course-grid button").nth(3).click();
    assert.match(await page.locator(".regional-passport-count").textContent(),/3 \/ 141/);
    assert.equal(await page.locator(".journey-passport-map path").count(),47);
    assert.ok(await page.locator(".atlas-body").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.screenshot({path:`${out}/discovery-passport-${width}.png`});
    await page.locator(".atlas-footer button").click();
    const downloadPromise=page.waitForEvent("download");
    await page.getByRole("button",{name:"図鑑記録を保存（JSON）"}).click();
    const download=await downloadPromise;
    const backup=JSON.parse(await fs.readFile(await download.path(),"utf8"));
    assert.deepEqual(backup.visited,["tokyo"]);
    assert.equal(backup.solved.length,8);
    assert.equal(backup.solved.filter(id=>id.startsWith("craft-")).length,1);
    assert.equal(backup.solved.filter(id=>id.startsWith("place-")).length,1);
    assert.equal(backup.solved.filter(id=>id.startsWith("food-")).length,1);
    await page.locator('input[type="file"]').setInputFiles({name:"backup.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({schemaVersion:1,visited:["osaka"],solved:[]}))});
    await page.waitForSelector(".atlas-notice");
    assert.match(await page.locator(".atlas-notice").textContent(),/追加しました/);
    const record=await page.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:atlas:v1")));
    assert.deepEqual(record.visited,["tokyo","osaka"]);
    assert.equal(await page.evaluate(()=>localStorage.getItem("pref-puzzle:learning:v1")),"legacy");
    if(width===1024) await page.pdf({path:`${out}/atlas-free-sample.pdf`,format:"A4",printBackground:true});
    await page.getByRole("button",{name:"← ホーム",exact:true}).click();
    assert.equal(await page.locator(".mode-card").count(),6);
    await page.locator(".atlas-adult-entry").click();
    assert.equal(await page.locator(".atlas-guide").count(),1);
    assert.deepEqual(errors,[]);
    console.log(`Atlas audit passed at width ${width}`);
    await context.close();
  }
}finally{await browser.close();}
