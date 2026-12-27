import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import { finishInquiry } from "./inquiry-browser.mjs";
import { openBrowser, dismissOnboarding } from "./browser-helpers.mjs";

const root = process.cwd();
const types = { ".mp4":"video/mp4", ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json" };
let seedOldEntry = true;
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1:4175");
    if (!url.pathname.startsWith("/todofuken/")) { res.writeHead(404).end(); return; }
    if (seedOldEntry && url.pathname === "/todofuken/docs/index.html" && url.search === "?v=latest") {
      seedOldEntry = false;
      res.writeHead(200, { "Content-Type": "text/html", "Cache-Control": "public, max-age=600" });
      res.end("<!doctype html><title>previous release</title>");
      return;
    }
    const relative = decodeURIComponent(url.pathname.slice("/todofuken/".length)) || "index.html";
    const filename = path.resolve(root, relative);
    if (!filename.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    const data = await fs.readFile(filename);
    res.writeHead(200, { "Content-Type": types[path.extname(filename)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(4175, "127.0.0.1", resolve));
const browser = await openBrowser();
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  // Keep a previous release in the HTTP cache across worker activation.
  await page.goto("http://127.0.0.1:4175/todofuken/docs/index.html?v=latest");
  assert.equal(await page.title(), "previous release");
  await page.goto("http://127.0.0.1:4175/todofuken/docs/index.html");
  await dismissOnboarding(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const manifest = await page.evaluate(async () => {
    const url = document.querySelector('link[rel="manifest"]').href;
    const data = await (await fetch(url)).json();
    return { ...data, url, icons: await Promise.all(data.icons.map(async icon => ({ ...icon, url: new URL(icon.src, url).href, status: (await fetch(new URL(icon.src, url))).status }))) };
  });
  assert.equal(manifest.start_url, "/todofuken/"); assert.equal(manifest.scope, "/todofuken/");
  assert.ok(manifest.icons.every(icon => icon.status === 200));
  const cached = await page.evaluate(async () => {
    const names = await caches.keys();
    const cache = await caches.open(names.find(name => name.startsWith("todofuken-pwa-")));
    return (await cache.keys()).map(request => request.url);
  });
  assert.ok(cached.some(url => /assets\/.*\.js$/.test(url)));
  assert.ok(cached.some(url => /assets\/.*\.css$/.test(url)));
  assert.ok(cached.some(url => /assets\/.*\.woff2$/.test(url)));
  assert.deepEqual(cached.filter(url=>/\.(webm|mp4)$/.test(url)),["http://127.0.0.1:4175/todofuken/docs/play-guide.mp4"]);
  assert.equal(cached.filter(url=>url.includes("/assets/images/modes/")).length,15);
  const scenes = cached.filter(url=>url.includes("/atlas-art/treasure-"));
  assert.equal(scenes.length,2);
  for (const id of ["hokkaido","gunma"]) assert.ok(scenes.some(url=>url.includes("treasure-"+id+"-detail-")));
  for (const [i,selector] of [".first-piece",'[data-hunt="2"]','[data-hunt="3"]','[data-hunt="4"]','[data-hunt="5"][data-inquiry-phase="predict"]'].entries()) {
    const entry = await context.newPage();
    const query = "?stage="+(i+1)+"&source=class";
    await entry.goto("http://127.0.0.1:4175/todofuken/"+query);
    await entry.locator(selector).waitFor();
    assert.equal(entry.url(),"http://127.0.0.1:4175/todofuken/docs/index.html"+query);
    if(i===1) await entry.waitForFunction(async()=>{
      const cache = await caches.open((await caches.keys()).find(key=>key.startsWith("todofuken-pwa-")));
      return (await cache.keys()).filter(req=>/treasure-(post|school|orchard|shrine)-detail-/.test(req.url)).length===4;
    });
    await entry.close();
  }
  await context.setOffline(true);
  const reopened = await context.newPage();
  await reopened.goto("http://127.0.0.1:4175/todofuken/docs/index.html?v=latest");
  assert.notEqual(await reopened.title(), "previous release");
  await reopened.locator(".first-piece").waitFor();
  await reopened.close();
  const stops = await context.newPage();
  await stops.goto("http://127.0.0.1:4175/todofuken/?stage=2");
  for(let i=0;i<4;i++) await stops.locator('[data-stop="'+i+'"]').click();
  await stops.waitForFunction(()=>Array.from(document.querySelectorAll(".visited img")).filter(img=>img.naturalWidth>0).length===4);
  await stops.close();
  console.log("Two precached scenes and four offline stops passed");
  const inquiry=await context.newPage();
  await inquiry.goto("http://127.0.0.1:4175/todofuken/?stage=5");
  await finishInquiry(inquiry,async q=>inquiry.locator(q).click(),{reload:async()=>inquiry.reload()});
  assert.deepEqual(await inquiry.evaluate(()=>JSON.parse(localStorage.getItem("pref-puzzle:treasure:v1"))),{schemaVersion:1,cards:["gunma","hokkaido"],cleared:[2,5]});
  await inquiry.close();
  console.log("Stage 5 inquiry completed offline, including reload");

  const offline = await context.newPage();
  const errors = [];
  offline.on("pageerror", e => errors.push(e.message));
  await offline.goto("http://127.0.0.1:4175/todofuken/?offline-test=1");
    await dismissOnboarding(offline);
  await offline.waitForSelector(".mode-card");
  const paintings = offline.locator(".flagship-destinations img, .flagship-secondary img");
  assert.equal(await paintings.count(),15);
  await paintings.evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
  console.log("All 15 mode illustrations decoded offline");
  assert.equal(await offline.locator(".mode-card").count(), 6);
  await offline.locator("button.play-guide").first().click();
  const guide = offline.locator(".play-dialog video");
  assert.equal(await guide.locator("source").count(),1);
  await guide.evaluate(video=>video.play());
  await offline.waitForFunction(()=>document.querySelector(".play-dialog video").currentTime>1);
  assert.ok((await guide.evaluate(video=>video.currentSrc)).endsWith("/play-guide.mp4"));
  await offline.keyboard.press("Escape");
  console.log("Stage redirects 1-5 and offline MP4 playback passed");
  await offline.locator(".daily-shortcut").click();
  await offline.waitForSelector(".puzzle-piece:not([disabled])");
  assert.equal(await offline.locator(".puzzle-piece").count(), 5);
  await offline.getByRole("button", { name: "モードを選ぶ", exact: true }).click();
  await offline.locator(".mode-card").filter({ hasText: "全国カラーモード" }).click();
  await offline.waitForSelector(".puzzle-piece:not([disabled])");
  assert.equal(await offline.locator(".puzzle-piece").count(), 47);
  await offline.getByRole("button", { name: "モードを選ぶ", exact: true }).click();
  await offline.locator(".handwriting-shortcut").click();
  await offline.waitForSelector('.tracing-canvas[data-font-ready="true"]');
  assert.ok(await offline.evaluate(() => document.fonts.check('600 790px "Handwriting Guide"', "北")));
  await offline.getByRole("button", { name: "モードを選ぶ", exact: true }).click();
  await offline.locator(".atlas-shortcut").click();
  await offline.waitForSelector(".atlas-pref-list");
  assert.equal(await offline.locator(".atlas-pref-list button").count(), 47);
  await offline.locator(".atlas-pref-list button").filter({ hasText: "東京都" }).click();
  assert.match(await offline.locator(".atlas-detail").textContent(), /東京都/);
  await offline.locator(".atlas-nav button").filter({hasText:"総合地理テスト"}).click();
  await offline.locator(".geo-test-start .atlas-primary").click();
  await offline.locator(".geo-options button").first().click();
  await offline.locator(".geo-submit").click();
  assert.match(await offline.locator(".geo-question-top").textContent(),/2 \/ 10/);
  assert.deepEqual(errors, []);
  await offline.screenshot({ path: "artifacts/qa/pwa-offline.png" });
  const result = { manifest, cached, offlineStartUrl: offline.url(), offlinePieceCount: 47, offlineDailyPieceCount: 5, errors };
  await fs.writeFile("artifacts/qa/pwa-results.json", JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
