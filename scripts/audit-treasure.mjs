import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { openBrowser } from "./browser-helpers.mjs";

const base = process.env.APP_URL ?? "http://127.0.0.1:5174/";
const out = "artifacts/qa/pr2";
const sizes = [[390,844],[390,664],[768,1024],[1280,800],[1366,768]];
const seen = "todofuken:onboarding:v1:seen";
const setting = "pref-puzzle:start-screen:v1";
const best = "pref-puzzle:best:prefecture-learn-region:kanto";
const value = JSON.stringify({mode:"prefecture-learn-region", regionId:"kanto", bestTimeSeconds:86,
  bestMistakes:1, achievedAt:"2026-12-10T00:00:00Z"});
const records = [], errors = [];

async function addResponseDiagnostics(page,initial){
 await page.addInitScript(data=>{
  Object.assign(localStorage,data);
  window.times=[];
  window.timings=[];
  window.longTasks=[];
  if(globalThis.PerformanceObserver?.supportedEntryTypes?.includes("longtask")){
   const longTaskObserver=new PerformanceObserver(list=>{
    for(const entry of list.getEntries()) window.longTasks.push({start:entry.startTime,duration:entry.duration});
   });
   longTaskObserver.observe({type:"longtask",buffered:true});
  }
  const labelFor=button=>{
   const stage=button.closest("[data-hunt]")?.dataset.hunt;
   const prefix=stage?"stage"+stage+":":button.closest(".industry")?"stage5:":"";
   for(const key of ["stop","way","cm","scale","product"]){
    if(button.dataset[key]) return prefix+key+":"+button.dataset[key];
   }
   if(button.classList.contains("continue-play")) return prefix+"continue-play";
   return prefix+(button.getAttribute("aria-label")||button.textContent||button.className||"button")
    .replace(/\s+/g," ").trim().slice(0,80);
  };
  document.addEventListener("click",event=>{
   const button=event.target.closest(".hunt button,.industry button");
   if(!button||button.matches("[data-scale][aria-pressed=true]"))return;
   const root=document.querySelector(".first-map");
   if(!root)return;
   const start=performance.now(),label=labelFor(button);
   let settled=false;
   const finish=(mutationAt,timeout=false)=>{
    const paintAt=performance.now();
    const longTasks=window.longTasks.filter(task=>
     task.start < paintAt && task.start+task.duration > start);
    const sample={
     label,
     clickToMutation:mutationAt===null?null:mutationAt-start,
     mutationToPaint:mutationAt===null?null:paintAt-mutationAt,
     total:timeout?null:paintAt-start,
     timeout,
     longTasks
    };
    window.timings.push(sample);
    if(sample.total!==null)window.times.push(sample.total);
   };
   const observer=new MutationObserver(()=>{
    if(settled)return;
    settled=true;
    observer.disconnect();
    clearTimeout(timer);
    const mutationAt=performance.now();
    requestAnimationFrame(()=>finish(mutationAt));
   });
   observer.observe(root,{subtree:true,attributes:true,childList:true,characterData:true});
   const timer=setTimeout(()=>{
    if(settled)return;
    settled=true;
    observer.disconnect();
    finish(null,true);
   },1000);
  },true);
 },initial);
}

const browser=await openBrowser();
await fs.mkdir(out,{recursive:true});
try {
 for(const [width,height] of sizes) for(const old of [false,true]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:"reduce",locale:"ja-JP"});
  p.setDefaultTimeout(5000);
  p.on("pageerror",e=>errors.push(e.message));
  p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  const L=q=>p.locator(q);
  const id=width+"x"+height;
  const saved=old?{[best]:value,[seen]:"1",[setting]:"もっと遊ぶ"}:{};
  await addResponseDiagnostics(p,saved);
  await p.goto(base+"?stage=1");
  await L(".first-piece").waitFor();
  assert.deepEqual(await p.evaluate(()=>({...localStorage})),saved);
  for(let i=0;i<2;i++){
    await press(".first-piece");await press(".first-target");
    await fits("piece"+i);
    await p.waitForFunction(n=>Array.from(document.querySelectorAll(".local-scene img")).filter(img=>img.naturalWidth>0).length===n,i+1);
    if(!old)await p.screenshot({path:out+"/scene"+i+"-"+id+".png"});
    if(i===1){
      await press(".reveal-copy summary");
      await fits("reasons");
      await press(".reveal-copy summary");
    }
    await press(".reveal-copy .continue-play");
  }
  await L(".hunt").waitFor();
  if(!old)saved[seen]="1";
  const key="pref-puzzle:treasure:v1";
  const expected=(cards,cleared)=>{saved[key]=JSON.stringify({schemaVersion:1,cards,cleared})};
  expected([],[1]);
  const checkStorage=async()=>assert.deepEqual(await p.evaluate(()=>({...localStorage})),saved);
  await checkStorage();
  async function press(q){
    const rendered=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    if(!old){
      await L(q).tap();
      return rendered();
    }
    for(let i=0;i<32;i++){
      if(await L(q).evaluate(e=>e===document.activeElement)){
        await p.keyboard.press(i%2?"Enter":"Space");
        return rendered();
      }
      await p.keyboard.press("Tab");
    }
    assert.fail("Tab cannot reach "+q);
  }
  async function fits(label){
    const result=await L(".first-map").evaluate(root=>{
      const rects=[...root.querySelectorAll("button,summary")].map(el=>el.getBoundingClientRect());
      return [root.scrollWidth-root.clientWidth,root.scrollHeight-root.clientHeight,root.scrollTop,
        rects.filter(r=>r.width<48||r.height<48||r.top<0||r.left<0||r.right>innerWidth||r.bottom>innerHeight).length];
    });
    assert.deepEqual(result,[0,0,0,0],id+" "+label+" "+result);
    assert.doesNotMatch(await L(".first-map").innerText(),/学年|単元|出典|年度|保存|×|÷|そこにある物を知らせる★|一発で/);
    assert.equal(await L(".first-bar button").count(),3);
  }
  async function predict(n){
    await fits(n);
    assert.equal(await L(".forecast button").count(),3);
    if(!old){
      await press(".forecast button:first-child");
      assert.equal(await L(".forecast [aria-pressed=true]").count(),1);
    }
  }
  async function finish(n){
    await L(".learned").waitFor();
    await fits("end"+n);
    assert.equal(await L(".learned h3").innerText(),"わかった！");
    await press('summary[aria-label="理由"]');
    assert.equal(await L("details[open] p:visible").count(),3);
    await fits("reason"+n);
    await p.keyboard.press("Escape");
    assert.equal(await L("details[open]").count(),0);
    if(n!==4)await press(".continue-play");
  }
  await predict(2);
  for(const sign of ['[data-stop="0"]', '.map-note span:first-child']){
    assert.equal(await L(sign+" svg circle").count(),1);
    assert.equal(await L(sign+" svg path").count(),1);
  }
  if(!old)await p.screenshot({path:out+"/post-"+id+".png"});
  for(let i=0;i<4;i++){
    if(i===1&&!old){
      await press('[data-stop="3"]');
      assert.equal(await L('.hint[aria-hidden="true"]').textContent(),"↻");
    }
    assert.equal(await L(".visited").count(),i);
    assert.equal(await L(".badge").count(),Number(i===3));
    await press('[data-stop="'+i+'"]');
    await fits("stop"+i);
    await p.waitForFunction(n=>Array.from(document.querySelectorAll(".visited img")).filter(img=>img.naturalWidth>0).length===n,i+1);
    if(i===3&&!old)await p.screenshot({path:out+"/stops-"+id+".png"});
    if(i===2&&!old)await p.screenshot({path:out+"/symbols-"+id+".png"});
  }
  await finish(2);
  await predict(3);
  assert.equal(await L(".way").count(),4);
  if(!old){
    await press('[data-way="南"]');
    assert.equal(await L(".hint").textContent(),"そこは 南だよ");
    await p.getByText("もう少し 東！",{exact:true}).waitFor();
  }
  await press('[data-way="東"]');
  assert.equal(await L(".way").count(),8);
  assert.equal(await L(".badge").innerText(),"北と東のあいだは『北東』！");
  if(!old){
    await press('[data-way="南西"]');
    assert.equal(await L(".hint").textContent(),"そこは 南西だよ");
    await fits("retry");
    await p.screenshot({path:out+"/compass-"+id+".png"});
  }
  await press('[data-way="北西"]');
  await finish(3);
  await predict(4);
  const widths=[];
  await press('[data-scale="25000"]');
  for(const n of [1,2]){
    if(n===2)await press('[data-scale="50000"]');
    assert.equal(await L(".badge").count(),n-1);
    assert.equal(await L(".tracks").count(),0);
    assert.equal(await L(".ruler i").count(),20);
    assert.equal(await L(".meter-label span").innerText(),"25mプール"+n*10+"個ぶん");
    const [bar,total,delta,arrow]=await p.evaluate(()=>{
      const rect=q=>document.querySelector(q).getBoundingClientRect();
      const a=rect(".meter-fill"),b=rect(".ruler");
      return [a.width,b.width,a.left-b.left,rect(".cm-arrow").width];
    });
    assert.ok(Math.abs(bar-total*n/2)<=1&&delta===0,JSON.stringify({n,bar,total,delta,arrow}));
    if(n===2)assert.deepEqual([total,arrow],[widths[0][1],widths[0][2]]);
    widths.push([bar,total,arrow]);
    await fits("scale"+n);
    if(!old)await p.screenshot({path:out+"/"+id+"-"+n*250+"m.png"});
    if(!old){
      await press('[data-cm="4"]');
      assert.ok((await L(".hint").innerText()).startsWith(n*1000+"m "));
      await fits("miss"+n);
    }
    await press('[data-cm="'+(3-n)+'"]');
    await fits("solved"+n);
  }
  await finish(4);
  expected([],[1,2,3,4]);
  await checkStorage();
  await press(".learned .continue-play");
  await L(".industry").waitFor();
  await fits("layers");
  await press(".industry-guess button:nth-of-type(2)");
  for(const [i,area] of ["hokkaido","gunma"].entries()){
    const a=old?2:1,b=3-a;
    const toggle=n=>press(".layer-toggles button:nth-child("+n+")");
    await toggle(a);
    assert.equal(await L(".industry-glow").count(),0);
    assert.equal(await L("[data-product]").count(),0);
    await toggle(b);
    assert.equal(await L(".industry-glow").count(),1);
    assert.equal(await L(".industry-actions strong").innerText(),"地形と仕事が ピタッと重なった！");
    await toggle(a);
    assert.equal(await L(".industry-glow").count(),0);
    await toggle(a);
    await fits("overlay");
    if(!old)await p.screenshot({path:out+"/layers-"+area+"-"+id+".png"});
    await press('[data-product="'+(i?"hokkaido":"gunma")+'"]');
    await checkStorage();
    await fits("retry layer");
    await press('[data-product="'+area+'"]');
    expected(i?["hokkaido","gunma"]:["hokkaido"],i?[1,2,3,4,5]:[1,2,3,4]);
    await checkStorage();
    await fits("collection");
    if(!i)await press(".industry .continue-play");
  }
  await press('.industry summary');
  await fits("end reasons");
  await p.keyboard.press("Escape");
  assert.equal(await L(".industry-card").count(),2);
  await checkStorage();
  const [times,timings]=await p.evaluate(()=>[window.times,window.timings]);
  const ms=Math.max(...times);
  assert.equal(timings.filter(item=>item.timeout).length,0,JSON.stringify(timings));
  assert.ok(times.length>=9,JSON.stringify(timings));
  records.push({id,old,widths,ms,over100:timings.filter(item=>item.total>100).length,timings});
  console.log(id,old,widths,ms);
  await p.close();
 }
 await fs.writeFile(out+"/measurements.json",JSON.stringify(records,null,2));

 const diagnostics=[];
 const diagnosticCases=[[390,844,false],[390,844,true],[1280,800,false]];
 for(const [width,height,old] of diagnosticCases){
  for(let run=1;run<=20;run++){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:"reduce",locale:"ja-JP"});
   p.setDefaultTimeout(6000);
   p.on("pageerror",error=>errors.push(error.message));
   p.on("console",message=>{if(message.type()==="error")errors.push(message.text())});
   const initial=old?{[best]:value,[seen]:"1",[setting]:"もっと遊ぶ"}:{};
   await addResponseDiagnostics(p,initial);
   await p.goto(base+"?stage=4");
   await p.locator('[data-hunt="4"]').waitFor();
   const rendered=()=>p.evaluate(()=>new Promise(resolve=>
    requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   for(const selector of ['[data-cm="2"]','[data-scale="50000"]','[data-cm="1"]']){
    await p.locator(selector).tap();
    await rendered();
   }
   await p.locator(".learned").waitFor();
   await p.locator(".learned .continue-play").tap();
   await p.locator(".industry").waitFor();
   await rendered();
   const timings=await p.evaluate(()=>window.timings);
   const transition=timings.findLast(item=>item.label.endsWith("continue-play"));
   assert.ok(transition&&!transition.timeout,JSON.stringify({width,height,old,run,timings}));
   diagnostics.push({id:width+"x"+height,old,run,transition,timings});
   await p.close();
  }
 }
 const percentile=(values,ratio)=>{
  const sorted=[...values].sort((a,b)=>a-b);
  return sorted[Math.max(0,Math.ceil(sorted.length*ratio)-1)];
 };
 const summaries=diagnosticCases.map(([width,height,old])=>{
  const samples=diagnostics.filter(item=>item.id===width+"x"+height&&item.old===old)
   .map(item=>item.transition);
  const totals=samples.map(item=>item.total);
  const mutations=samples.map(item=>item.clickToMutation);
  const paints=samples.map(item=>item.mutationToPaint);
  return {
   id:width+"x"+height,
   old,
   count:samples.length,
   over100:totals.filter(value=>value>100).length,
   median:percentile(totals,.5),
   p95:percentile(totals,.95),
   max:Math.max(...totals),
   clickToMutationP95:percentile(mutations,.95),
   mutationToPaintP95:percentile(paints,.95),
   longTasks:samples.reduce((sum,item)=>sum+item.longTasks.length,0)
  };
 });
 assert.ok(summaries.every(item=>item.count===20),JSON.stringify(summaries));
 const conditionId=(id,old)=>id+":"+(old?"old-record":"no-record");
 const diagnosticOperations=[
  ...records.flatMap(record=>record.timings.map(sample=>({
   ...sample,condition:conditionId(record.id,record.old),source:"full-run"
  }))),
  ...diagnostics.flatMap(record=>record.timings.map(sample=>({
   ...sample,condition:conditionId(record.id,record.old),run:record.run,source:"transition-repeat"
  })))
 ];
 const labels=[...new Set(diagnosticOperations.map(item=>item.label))].sort();
 const operationSummaries=labels.map(label=>{
  const samples=diagnosticOperations.filter(item=>item.label===label);
  const totals=samples.filter(item=>item.total!==null).map(item=>item.total);
  return {
   label,
   count:samples.length,
   conditions:[...new Set(samples.map(item=>item.condition))].sort(),
   timeouts:samples.filter(item=>item.timeout).length,
   over100:totals.filter(value=>value>100).length,
   median:percentile(totals,.5),
   p95:percentile(totals,.95),
   max:Math.max(...totals),
   longTasks:samples.reduce((sum,item)=>sum+item.longTasks.length,0)
  };
 });
 const previousOverruns={
  shrine:"stage2:stop:0",
  east:"stage3:way:東",
  oneCentimeter:"stage4:cm:1",
  stage4To5:"stage4:continue-play"
 };
 const fullConditions=new Set(records.map(record=>conditionId(record.id,record.old)));
 const targetOperations=Object.fromEntries(Object.entries(previousOverruns).map(([key,label])=>{
  const samples=diagnosticOperations.filter(item=>item.source==="full-run"&&item.label===label);
  assert.deepEqual(new Set(samples.map(item=>item.condition)),fullConditions,label+" missing a condition");
  return [key,operationSummaries.find(item=>item.label===label)];
 }));
 assert.ok(diagnosticOperations.length>=300,"diagnostic operations "+diagnosticOperations.length);
 assert.ok(operationSummaries.every(item=>item.timeouts===0),JSON.stringify(operationSummaries));
 await fs.writeFile(out+"/response-diagnostics.json",JSON.stringify({
  totalOperations:diagnosticOperations.length,
  conditionCount:fullConditions.size,
  targetOperations,
  operationSummaries,
  summaries,
  diagnostics
 },null,2));
 console.log("Response diagnostics",JSON.stringify({
  totalOperations:diagnosticOperations.length,
  conditionCount:fullConditions.size,
  targetOperations,
  summaries
 }));

 // Exercise both exits and the actual resume button, including a skipped stage.
 const entry = await browser.newPage({viewport:{width:390,height:664},reducedMotion:"reduce"});
 entry.setDefaultTimeout(6000);
 entry.on("pageerror",e=>errors.push(e.message));
 entry.on("console",m=>{if(m.type()==="error") errors.push(m.text())});
 const key = "pref-puzzle:treasure:v1";
 const last = "pref-puzzle:last-puzzle:v1";
 const saved = cleared=>JSON.stringify({schemaVersion:1,cards:[],cleared});
 await entry.goto(base);
 async function resume(raw, mode) {
   await entry.evaluate(({key,last,raw,mode})=>{
     localStorage.setItem(key,raw);
     if(mode) localStorage.setItem(last,JSON.stringify({playMode:mode}));
     else localStorage.removeItem(last);
   },{key,last,raw,mode});
   await entry.reload();
   await entry.getByRole("button",{name:"つづきから",exact:true}).click();
   assert.equal(await entry.evaluate(k=>localStorage.getItem(k),key),raw);
 }
 async function checkPuzzle(mode) {
   await entry.locator(".puzzle-piece").first().waitFor();
   assert.equal(await entry.locator(".puzzle-piece").count(),47);
   assert.deepEqual(await entry.evaluate(k=>JSON.parse(localStorage.getItem(k)),last),{playMode:mode});
 }
 for(const [cleared,n] of [[[1],2],[[1,2,3,4],5],[[5],5]]){
   await resume(saved(cleared));
   await entry.locator('[data-hunt="'+n+'"]').waitFor();
 }
 for(const area of ["hokkaido","gunma"]){
   for(const b of await entry.locator(".layer-toggles button").all()) await b.click();
   await entry.locator('[data-product="'+area+'"]').click();
   if(area==="hokkaido") await entry.locator(".industry .continue-play").click();
 }
 await entry.getByRole("button",{name:"全国パズル",exact:true}).click();
 await checkPuzzle("learn");
 await resume(saved([1]),"master");
 await checkPuzzle("master");
 await entry.evaluate(({key,last})=>{
   localStorage.removeItem(last);
   localStorage.setItem(key,"{broken");
 },{key,last});
 await entry.goto(base+"?stage=4");
 for(const q of ['[data-cm="2"]','[data-scale="50000"]','[data-cm="1"]']) await entry.locator(q).click();
 await entry.getByRole("button",{name:"全国パズル",exact:true}).click();
 await checkPuzzle("learn");
 assert.equal(await entry.evaluate(k=>localStorage.getItem(k),key),"{broken");
 await entry.close();
 console.log("Stage 4/5 exits, resume priority and damaged records passed");
 const p=await browser.newPage({viewport:{width:390,height:664},permissions:["clipboard-write","clipboard-read"]});
 p.setDefaultTimeout(5000);
 p.on("pageerror",e=>errors.push(e.message));
 await p.goto(base);
 await p.evaluate(([setting,seen])=>{localStorage.setItem(setting,"home");localStorage.setItem(seen,"1")},[setting,seen]);
 for(const query of ["","?stage=2&stage=3","?stage=0","?stage=6"]){
   await p.goto(base+query);
   await p.locator(".flagship-home").waitFor();
 }
 const show=p.locator("button.play-guide").first();
 await show.click();
 const video=p.locator(".play-dialog video");
 assert.equal(await video.evaluate(v=>v.paused&&!v.autoplay),true);
 await video.evaluate(v=>v.play());
 await p.waitForFunction(()=>document.querySelector("video").currentTime>0);
 await p.keyboard.press("Escape");
 await p.waitForFunction(()=>document.querySelector("video").paused);
 assert.ok(await show.evaluate(e=>e===document.activeElement));
 for(const [i,q] of [".first-piece",'[data-hunt="2"]','[data-hunt="3"]','[data-hunt="4"]','[data-hunt="5"] .industry-map'].entries()){
   await p.goto(base+"?stage="+(i+1));
   await p.locator(q).waitFor();
   if(i===4){
     assert.equal(await p.getByText("わかった！",{exact:true}).count(),0);
     assert.equal(await p.locator('.tracks,.badge,.learned').count(),0);
     assert.equal(await p.locator('.layer-toggles [aria-pressed="false"]').count(),2);
   }
   assert.deepEqual(await p.evaluate(()=>({...localStorage})),{[setting]:"home",[seen]:"1"});
 }
 await p.getByText("先生・保護者",{exact:true}).click();
 await p.locator(".stage-links").waitFor();
 for(const i of [1,2,3,4,5]){
   const url=new URL("/todofuken/?stage="+i,p.url());
   assert.equal(await p.locator(".stage-links a").nth(i-1).getAttribute("href"),url.href);
   await p.locator(".stage-links button").nth(i-1).click();
   assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),url.href);
 }
 // 合格基準: 10条件の通し操作は、すべて100ms以内。超過は内訳を出して不合格にする。
 const slow=records.filter(record=>record.ms>100).map(record=>({
  id:record.id,old:record.old,ms:record.ms,timings:record.timings.filter(item=>item.total>100)
 }));
 assert.deepEqual(slow,[],"100ms超過 "+JSON.stringify(slow));
 assert.deepEqual(errors,[]);
 console.log("B51 stages passed");
} finally {await browser.close()}
