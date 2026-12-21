import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {openBrowser,dismissOnboarding} from "./browser-helpers.mjs";

const browser=await openBrowser();
const out="artifacts/qa/modes";
await fs.mkdir(out,{recursive:true});
try {
  for(const [width,height] of [[390,844],[390,664],[768,1024],[1280,800],[1366,768]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",e=>{if(e.type()==="error")errors.push(e.text())});
    await page.goto(process.env.APP_URL??"http://127.0.0.1:5174/");
    await dismissOnboarding(page);
    const section=page.locator('[aria-labelledby="flagship-explore-title"]');
    await section.waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const images=await section.locator("img").evaluateAll(async imgs=>{
      await Promise.all(imgs.map(img=>img.decode()));
      return imgs.map(img=>[img.src.split("/").pop(),img.naturalWidth,img.naturalHeight,
        Number(img.getAttribute("width")),Number(img.getAttribute("height"))]);
    });
    assert.equal(new Set(images.map(a=>a[0])).size,15);
    for(const [name,w,h,attrW,attrH] of images){
      assert.deepEqual([w,h],[attrW,attrH],name);
      assert.deepEqual([w,h],name.startsWith("mode_")?[182,182]:[156,83],name);
    }
    for(const [selector,n,columns] of [[".flagship-destinations",6,width>=1200?6:width>=720?3:2],[".flagship-secondary",9,width>600?3:1]]){
      const grid=section.locator(selector);
      assert.equal(await grid.locator("button img").count(),n);
      assert.equal(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length),columns);
      assert.deepEqual(await grid.locator("button").evaluateAll(items=>items.filter(btn=>{
        const r=btn.getBoundingClientRect();
        return btn.scrollWidth>btn.clientWidth+1 || btn.scrollHeight>btn.clientHeight+1 ||
          [...btn.querySelectorAll("strong,small,img")].some(child=>{
            const b=child.getBoundingClientRect();
            return !b.width||!b.height||b.left<r.left-1||b.right>r.right+1||b.bottom>r.bottom+1;
          });
      }).map(btn=>btn.dataset.view)),[],width+" "+selector);
    }
    assert.ok(await page.locator(".flagship-home").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.locator(".flagship-home").evaluate(el=>{el.style.height="auto";el.style.overflow="visible"});
    await page.evaluate(()=>{for(const el of document.querySelectorAll("html,body,#root,.app-shell")){el.style.height="auto";el.style.overflow="visible"}});
    await section.screenshot({path:out+"/"+width+"x"+height+".png"});
    assert.deepEqual(errors,[]);
    console.log(width,height,"15 images OK");
    await page.close();
  }
} finally {await browser.close()}
