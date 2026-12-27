import assert from "node:assert/strict";

// The same full learner flow is used for keyboard/touch, offline and resume audits.
export async function finishInquiry(page,press,{fit=async()=>{},shot=async()=>{},after=async()=>{},reload=null}={}){
 const L=q=>page.locator(q),phase=async value=>{await L('[data-inquiry-phase="'+value+'"]').waitFor();await fit(value);await shot(value);};
 const click=async q=>{await press(q);await fit(q);};
 const select=(key,value)=>click('[data-'+key+'="'+value+'"]');
 const action=id=>select("inquiry",id);
 // Compare real rendered geometry relative to the map, including every retry.
 let exercise,baseline;
 const geometry=()=>L(".site-map").evaluate(root=>{
  const panel=root.querySelector(".local-panel");
  const {width,height,x,y}=panel.getBoundingClientRect();
  const locator=root.querySelector(".japan-inset")?.getBoundingClientRect().toJSON();
  const country=root.querySelector(".country-panel");
  if(root.querySelector('[data-site="forest"]')){
   const inset=country.getBoundingClientRect();
   if(inset.right>x||!country.querySelector(".japan-inset"))throw Error("Japan and Gunma overlap");
   if(!root.classList.contains("site-quiz")){
    const r=country.querySelector('[data-point="obihiro"]').getBoundingClientRect();
    if(r.width<48||r.height<48||r.right>x||r.left<inset.left||r.right>inset.right||r.top<inset.top||r.bottom>inset.bottom)throw Error("Obihiro outside Japan panel");
   }
  }
  const pins=[...root.querySelectorAll("[data-site]")].map(el=>{
   const mark=el.querySelector(".map-sign");
   if(mark){
    const r=mark.getBoundingClientRect();
    for(const other of root.querySelectorAll("button,i")){
     const t=other.getBoundingClientRect();
     if(t.left<r.right&&t.right>r.left&&t.top<r.bottom&&t.bottom>r.top)throw Error(el.dataset.site+" symbol overlaps "+other.outerHTML);
    }
   }
   const dot=el.querySelector("i").getBoundingClientRect();
   const label=el.querySelector("button").getBoundingClientRect();
   return [el.dataset.site,el.querySelector("b").textContent,dot.x-x,dot.y-y,label.x+label.width/2-x,label.y+label.height/2-y];
  });
  return {x,y,width,height,locator,box:panel.querySelector("svg").getAttribute("viewBox"),pins};
 });
 const same=async()=>assert.deepEqual(await geometry(),baseline);
 const observe=async (name,list,ids)=>{
  exercise=name;
  baseline=await geometry();
  assert.deepEqual(baseline.pins.map(row=>row.slice(0,2)),ids.map((id,i)=>[id,"ABC"[i]]));
  const seen=new Set();
  assert.equal(await L('[data-inquiry="observe-next"]').isDisabled(),true);
  for(const [layer,point] of list){
   const button=L('[data-layer="'+layer+'"]');
   if(await button.getAttribute("aria-pressed")!=="true")await select("layer",layer);
   await same();
   if(!seen.has(layer))assert.doesNotMatch(await L(".site-map").innerText(),/℃|[0-9]m/);
   await select("point",point);
   if(point==="obihiro"){
    const fact={temperature:"20.3℃",terrain:"十勝平野",land:"畑作・酪農が盛ん"}[layer];
    assert.ok((await L(".inquiry-fact").innerText()).includes(fact));
    await same();
    await shot("obihiro-"+layer);
   }
   if(layer==="temperature")assert.match(await L('[data-point="'+point+'"]').innerText(),/℃/);
   if(!seen.has(layer)){
    seen.add(layer);
    await shot(name+"-"+layer);
   }
  }
  assert.equal(await L('[data-inquiry="observe-next"]').isDisabled(),false);
  assert.equal(seen.size,await L("[data-layer]").count());
  await action("observe-next");
  await same();
 };
 const placement=async (place,first,second,wrongPlace)=>{
  assert.equal(await L('[data-inquiry="check"]').isDisabled(),true);
  assert.equal(await L(".site-quiz button").count(),wrongPlace?3:2);
  assert.doesNotMatch(await L(".inquiry-cards").innerText(),/嬬恋|前橋|帯広|野辺山|十勝|新得/);
  if(!wrongPlace){
   const dairy=exercise==="dairy";
   await select("place",dairy?"central":"maebashi");
   await select("card",first);await select("card",second);await action("check");
   await same();
   assert.ok(await L('[data-inquiry="back"]').isDisabled());
   await select("point",dairy?"foothill":"nobeyama");
   await shot(exercise+"-retry");
   await action("back");await same();
  }
  if(wrongPlace){
   await select("place",wrongPlace);await select("card",first);
   assert.equal(await L('[data-inquiry="check"]').isDisabled(),true);
   await select("card",second);await action("check");
   await L(".inquiry-observe").waitFor();await same();
   assert.match(await L(".industry").innerText(),/地図を もう一度 しらべてみよう/);
   assert.equal(await L('[data-inquiry="check"]').count(),0);
   assert.ok(await L('[data-inquiry="back"]').isDisabled());
   await select("point","tsumagoi");
   assert.match(await L(".inquiry-fact").innerText(),/嬬恋/);
   await action("back");
   await select("place",place);await select("card","cabbage-height");await select("card","cabbage-temp");await action("check");
   assert.match(await L(".industry").innerText(),/すずしさと 土地の ようすを 1まいずつ えらぼう/);
   assert.ok(await L('[data-inquiry="back"]').isDisabled());
   await select("point","maebashi");await same();await shot("retry");await action("back");await same();
   assert.equal(await L('[data-inquiry="check"]').isDisabled(),true);
   await after("retry");
  }
  await select("place",place);await select("card",first);assert.equal(await L('[data-inquiry="check"]').isDisabled(),true);
  await select("card",second);await action("check");
 };
 await phase("predict");
 assert.equal(await L('[data-inquiry="predict-next"]').isDisabled(),true);
 assert.equal(await L('[data-inquiry="check"]').count(),0);
 await select("predict","北のほう");await action("predict-next");
 await phase("observe");
 assert.doesNotMatch(await L(".inquiry-observe").innerText(),/38m|1,229m/);
 await select("point","obihiro");
 assert.match(await L(".inquiry-fact").innerText(),/帯広.*38m/);
 await shot("obihiro-height");
 await select("point","forest");
 assert.match(await L(".inquiry-fact").innerText(),/資料なし/);
 assert.equal(await L('[data-layer="height"]').isDisabled(),false);
 assert.equal(await L('.site-map i').count(),3);
 // Collect one and reload, then ensure that the prediction and evidence survive.
 await select("point","tsumagoi");
 if(reload){await reload();await phase("observe");assert.match(await L(".inquiry-progress").innerText(),/1 \/ 6/);}
 await observe("cabbage",[["height","maebashi"],["temperature","tsumagoi"],["temperature","obihiro"],["terrain","tsumagoi"],["terrain","maebashi"],["terrain","forest"],["terrain","obihiro"],["land","forest"],["land","obihiro"],["land","tsumagoi"]],["maebashi","tsumagoi","forest"]);
 await phase("place");
 await placement("highland","cabbage-temp","cabbage-field","plain");
 await phase("reason");
 assert.match(await L(".inquiry-prediction").innerText(),/北のほう/);
 await select("reason","0:北のほう");await select("reason","1:高いところ");await action("reason-check");
 assert.match(await L(".industry").innerText(),/地図を もう一度 しらべてみよう/);
 await select("reason","0:高いところ");await select("reason","1:北のほう");await action("reason-check");
 assert.match(await L(".industry").innerText(),/同じ すずしさでも、わけが ちがう！/);
 await action("reason-next");await phase("applyObserve");
 await observe("apply",[["height","nobeyama"],["terrain","nobeyama"],["temperature","nobeyama"],["land","nobeyama"],["land","maebashi"]],["nobeyama","maebashi"]);
 await phase("applyPlace");
 await placement("nobeyama","apply-temp","apply-field");
 await after("gunma");
 await phase("dairyPredict");
 await select("dairy-predict","central");await action("predict-next");
 await phase("dairyObserve");
 assert.equal(await L('[data-layer="temperature"]').count(),0);
 await observe("dairy",[["terrain","central"],["terrain","foothill"],["land","central"],["land","foothill"]],["central","foothill"]);
 await phase("dairyPlace");
 await placement("foothill","dairy-grass","dairy-terrain");
 await phase("complete");
 assert.match(await L(".industry").innerText(),/予想は平野の真ん中/);
 assert.equal(await L(".industry-card").count(),2);
 await click('.industry summary');
 await page.keyboard.press("Escape");
 await after("complete");
}
