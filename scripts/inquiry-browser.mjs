import assert from "node:assert/strict";

// The same full learner flow is used for keyboard/touch, offline and resume audits.
export async function finishInquiry(page,press,{fit=async()=>{},shot=async()=>{},after=async()=>{},reload=null}={}){
 const L=q=>page.locator(q),phase=async value=>{await L('[data-inquiry-phase="'+value+'"]').waitFor();await fit(value);await shot(value);};
 const click=async q=>{await press(q);await fit(q);};
 const select=(key,value)=>click('[data-'+key+'="'+value+'"]');
 const action=id=>select("inquiry",id);
 const observe=async (list)=>{
  assert.equal(await L('[data-inquiry="observe-next"]').isDisabled(),true);
  for(const [layer,point] of list){
   const button=L('[data-layer="'+layer+'"]');
   if(await button.getAttribute("aria-pressed")!=="true")await select("layer",layer);
   await select("point",point);
  }
  assert.equal(await L('[data-inquiry="observe-next"]').isDisabled(),false);
  await action("observe-next");
 };
 const placement=async (place,first,second,wrongPlace)=>{
  assert.equal(await L('[data-inquiry="check"]').isDisabled(),true);
  assert.equal(await L(".site-quiz button").count(),wrongPlace?3:2);
  assert.doesNotMatch(await L(".inquiry-cards").innerText(),/嬬恋|前橋|帯広|野辺山|十勝|新得/);
  if(wrongPlace){
   await select("place",wrongPlace);await select("card",first);
   assert.equal(await L('[data-inquiry="check"]').isDisabled(),true);
   await select("card",second);await action("check");
   await L(".inquiry-observe").waitFor();
   assert.match(await L(".industry").innerText(),/地図を もう一度 しらべてみよう/);
   assert.equal(await L('[data-inquiry="check"]').count(),0);
   assert.ok(await L('[data-inquiry="back"]').isDisabled());
   await select("point","tsumagoi");
   assert.match(await L(".inquiry-fact").innerText(),/嬬恋/);
   await action("back");
   await select("place",place);await select("card","cabbage-height");await select("card","cabbage-temp");await action("check");
   assert.match(await L(".industry").innerText(),/すずしさと 土地の ようすを 1まいずつ えらぼう/);
   assert.ok(await L('[data-inquiry="back"]').isDisabled());
   await select("point","maebashi");await shot("retry");await action("back");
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
 assert.match(await L('[data-point="obihiro"]').innerText(),/38m/);
 assert.equal(await L('[data-layer="height"]').isDisabled(),false);
 assert.equal(await L('.site-map i').count(),3);
 // Collect one and reload, then ensure that the prediction and evidence survive.
 await select("point","tsumagoi");
 if(reload){await reload();await phase("observe");assert.match(await L(".inquiry-progress").innerText(),/1 \/ 6/);}
 await observe([["temperature","tsumagoi"],["temperature","obihiro"],["terrain","tsumagoi"],["terrain","maebashi"],["land","tsumagoi"]]);
 await phase("place");
 await placement("highland","cabbage-temp","cabbage-field","plain");
 await phase("reason");
 assert.match(await L(".inquiry-prediction").innerText(),/北のほう/);
 await select("reason","0:北のほう");await select("reason","1:高いところ");await action("reason-check");
 assert.match(await L(".industry").innerText(),/地図を もう一度 しらべてみよう/);
 await select("reason","0:高いところ");await select("reason","1:北のほう");await action("reason-check");
 assert.match(await L(".industry").innerText(),/同じ すずしさでも、わけが ちがう！/);
 await action("reason-next");await phase("applyObserve");
 await observe([["height","nobeyama"],["temperature","nobeyama"],["land","nobeyama"],["land","maebashi"]]);
 await phase("applyPlace");
 await placement("nobeyama","apply-temp","apply-field");
 await after("gunma");
 await phase("dairyPredict");
 await select("dairy-predict","central");await action("predict-next");
 await phase("dairyObserve");
 assert.equal(await L('[data-layer="temperature"]').count(),0);
 await observe([["terrain","central"],["terrain","foothill"],["land","central"],["land","foothill"]]);
 await phase("dairyPlace");
 await placement("foothill","dairy-grass","dairy-terrain");
 await phase("complete");
 assert.match(await L(".industry").innerText(),/予想は平野の真ん中/);
 assert.equal(await L(".industry-card").count(),2);
 await click('.industry summary');
 await page.keyboard.press("Escape");
 await after("complete");
}
