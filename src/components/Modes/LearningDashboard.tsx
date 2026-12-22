import {Album} from "./IndustryStage";
import {useRef,useState} from "react";
import {regions} from "../../data/regions";
import {landmarksForPrefecture} from "../../data/landmarkCatalog";
import {landmarkStudyStats,loadLandmarkProgress} from "../../utils/landmarkProgress";
import {atlasTopics} from "../../data/atlasTopics";
import {geographyQuestions} from "../../data/geographyQuestions";
import {mapFeatures,mapFeatureKinds} from "../../data/landIndustryMap";
import {loadAtlasProgress} from "../../utils/atlasProgress";
import {loadCapitalMapRecord} from "../../utils/capitalMapMission";
import {loadGeoProgress,geoCategoryStats} from "../../utils/geographyTest";
import {loadLearningProgress,getReviewPrefectureIds} from "../../utils/learningProgress";
import {loadHandwritingProgress} from "../../utils/handwriting";
import {journeyCounts} from "../../utils/journeyMission";
import {loadBestTime} from "../../hooks/useBestTime";
import {formatClock} from "../../utils/timeFormat";
import {createLearningBackup,parseLearningBackup,planLearningRestore,restoreLearningBackup,readFeatureProgress,MAX_BACKUP_BYTES,type LearningBackup} from "../../utils/learningBackup";
import type {AtlasView} from "./AtlasMode";
import "../../styles/learning-dashboard.css";

function Meter({label,value,total,note}:{label:string;value:number;total:number;note?:string}){
 return <div className="learning-meter"><span>{label}</span><strong>{value}<small> / {total}</small></strong><progress value={value} max={total} aria-label={label}/>{note&&<small>{note}</small>}</div>;
}
export function LearningDashboard({onNavigate,onHome}:{onNavigate:(view:AtlasView)=>void;onHome:()=>void}){
 const atlas=loadAtlasProgress(),capital=loadCapitalMapRecord(),geo=loadGeoProgress(),puzzle=loadLearningProgress(),writing=loadHandwritingProgress(),features=readFeatureProgress();
 const journey=journeyCounts(atlas.solved);
 const landmarks=landmarkStudyStats(loadLandmarkProgress());
 const categories=geoCategoryStats(geo);
 const answered=Object.keys(geo.items).length;
 const right=Object.values(geo.items).filter(x=>x.lastCorrect).length;
 const missed=answered-right;
 const visited=new Set(atlas.visited);
 const review=getReviewPrefectureIds(puzzle);
 const best=loadBestTime("prefecture-national");
 const masterBest=loadBestTime("prefecture-national-master");
 const learnBest=loadBestTime("prefecture-learn-national");
 const colorBest=loadBestTime("prefecture-national-color");
 return <section className="atlas-panel learning-dashboard" aria-label="学習のきろく">
  <div className="learning-dashboard-hero"><p className="atlas-kicker">MY GEOGRAPHY JOURNAL</p><h2>学習のきろく</h2><p>これまで取り組んだことを振り返って、次の学びを選ぼう。速さや数だけで、できる・できないを決めるものではありません。</p></div>
  <div className="learning-next">
   <div><p className="atlas-kicker">NEXT STEP</p><h3>次に何をする？</h3><p>{review.length?"パズルでまちがえた県を、もう一度練習しよう。":missed?"総合地理テストの苦手な問題を復習しよう。":journey.total<141?"日本一周の旅で、まだのスタンプを集めよう。":"気になる分野を選んで、もう一度学ぼう。"}</p></div>
   <button className="atlas-primary" type="button" onClick={()=>review.length?onHome():onNavigate(missed?"geography-test":journey.total<141?"food":"geography-test")}>{review.length?"ホームで復習を選ぶ":missed?"総合地理テストへ":journey.total<141?"日本一周の旅へ":"地理テストへ"} →</button>
  </div>
  <div className="learning-overview">
   <Meter label="図鑑で見た都道府県" value={atlas.visited.length} total={47} note="カードを開いた県"/>
   <Meter label="旅のスタンプ" value={journey.total} total={141} note={journey.complete+"県で3種類を獲得"}/>
   <Meter label="名所探究パスポート" value={landmarks.completed} total={landmarks.total} note={landmarks.completePrefectures+"都道府県で全題材・自己確認"}/>
   <Meter label="パズルで練習した県" value={Object.keys(puzzle).length} total={47} note={"復習の対象："+review.length+"県"}/>
   <Meter label="県庁所在地・県名ラベル" value={capital.label.length} total={47} note="一度でも正解した県"/>
   <Meter label="県庁所在地・位置ピン" value={capital.pin.length} total={47} note="一度でも正解した県"/>
   <Meter label="地形・工業地域の位置" value={features.solved.length} total={mapFeatures.length} note="一度でも正解した題材"/>
   <Meter label="漢字・県名の練習" value={writing.prefecture.length} total={47} note="自己確認の練習済み"/>
   <Meter label="漢字・所在地の練習" value={writing.capital.length} total={47} note="自己確認の練習済み"/>
   <Meter label="テーマ地理ミッション" value={atlasTopics.filter(t=>atlas.solved.includes(t.id)).length} total={atlasTopics.length} note="一度でも正解した問題"/>
  </div>
  <h3>全国・地方ごとの記録</h3><p className="atlas-caption">地図パズルの習熟度とは別に、図鑑閲覧・旅のスタンプ・名所探究の記録を表示します。</p>
  <div className="learning-regions">{regions.map(r=>{
    const seen=r.prefectureIds.filter(id=>visited.has(id)).length;
    const stamps=r.prefectureIds.reduce((n,id)=>n+(journey.prefectureCounts[id]??0),0);
    const max=r.prefectureIds.length;
    const studied=r.prefectureIds.reduce((n,id)=>n+(landmarks.prefectureCounts[id]??0),0);
    const landmarkTotal=r.prefectureIds.reduce((n,id)=>n+landmarksForPrefecture(id).length,0);
    return <article key={r.id}><h4>{r.name}</h4><div><span>ずかん</span><progress value={seen} max={max} aria-label={r.name+" 図鑑"}/><strong>{seen}/{max}</strong></div><div><span>スタンプ</span><progress value={stamps} max={max*3} aria-label={r.name+" スタンプ"}/><strong>{stamps}/{max*3}</strong></div><div><span>名所探究</span><progress value={studied} max={landmarkTotal} aria-label={r.name+" 名所探究"}/><strong>{studied}/{landmarkTotal}</strong></div></article>;
  })}</div>
  <button type="button" className="atlas-primary" onClick={()=>onNavigate("landmarks")}>名所探究パスポートを開く →</button>
  <h3>総合地理テスト</h3>
  <div className="learning-overview"><Meter label="解いた問題" value={answered} total={geographyQuestions.length}/><Meter label="最後に正解した問題" value={right} total={geographyQuestions.length}/><div className="learning-meter"><span>苦手の復習</span><strong>{missed}<small> 問</small></strong><small>最後の回答が不正解だった問題</small></div></div>
  <div className="learning-categories">{categories.map(c=><div key={c.id}><strong>{c.label}</strong><div className="learning-stacked" role="img" aria-label={"最後に正解 "+c.correct+"問・最後に不正解 "+c.wrong+"問・未回答 "+(c.total-c.answered)+"問"}><span className="learning-correct" style={{width:(c.total?c.correct/c.total*100:0)+"%"}}/><span className="learning-wrong" style={{width:(c.total?c.wrong/c.total*100:0)+"%"}}/></div><small>正解 {c.correct} / {c.total}　復習 {c.wrong}</small></div>)}</div>
  <button type="button" className="atlas-primary" onClick={()=>onNavigate("geography-test")}>総合地理テストを開く →</button>
  <h3>地形・工業地域の記録</h3><div className="learning-overview">{mapFeatureKinds.map(k=>{const pool=mapFeatures.filter(x=>x.kind===k.id);return <Meter key={k.id} label={k.label} value={pool.filter(x=>features.solved.includes(x.id)).length} total={pool.length}/>;})}</div>
  <Album/>
  <h3>全国パズルのベスト</h3>
  <div className="learning-best">
   <div><span>ハードモード</span><strong>{best?formatClock(best.bestTimeSeconds):"まだ記録なし"}</strong></div>
   <div><span>カラーモード</span><strong>{colorBest?formatClock(colorBest.bestTimeSeconds):"まだ記録なし"}</strong></div>
   <div><span>覚えるモード</span><strong>{learnBest?formatClock(learnBest.bestTimeSeconds):"まだ記録なし"}</strong></div>
   {masterBest&&<div><span>名人</span><strong>{formatClock(masterBest.bestTimeSeconds)}</strong></div>}
  </div>
  <p className="atlas-caption">この画面は保存された記録だけを集計しています。端末の記録を持ち運ぶときは、保護者・先生向けの一括バックアップを使ってください。</p><button type="button" className="learning-guide-link" onClick={()=>onNavigate("guide")}>保護者・先生へ：学習記録の保存</button>
 </section>;
}
function downloadJson(data:LearningBackup){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
 const a=document.createElement("a");a.href=url;a.download="todofuken-learning-backup-"+data.exportedAt.slice(0,10)+".json";document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function LearningBackupPanel({onRestored}:{onRestored:()=>void}){
 const [pending,setPending]=useState<LearningBackup|null>(null);
 const [message,setMessage]=useState("");
 const [preview,setPreview]=useState<{changes:number;kept:number;blocked:number}|null>(null);
 const input=useRef<HTMLInputElement>(null);
 const request=useRef(0);
 const clear=()=>{request.current++;setPending(null);setPreview(null);if(input.current)input.current.value="";};
 const exportBackup=()=>{
  try{
   const {backup,skipped}=createLearningBackup(localStorage);
   if(!backup){setMessage("端末の保存領域を読み込めませんでした。");return;}
   if(new Blob([JSON.stringify(backup,null,2)]).size>MAX_BACKUP_BYTES){setMessage("記録のファイルが大きすぎるため、書き出せませんでした。");return;}
   downloadJson(backup);setMessage(Object.keys(backup.records).length+"件の保存項目をファイルにまとめました。"+(skipped?"形式が不明な"+skipped+"件は書き出しから除外し、元の記録を残しました。":""));
  }catch{setMessage("バックアップを書き出せませんでした。");}
 };
 const select=async(file?:File)=>{
  clear();setMessage("");if(!file)return;const token=request.current;
  try{
   if(file.size>MAX_BACKUP_BYTES)throw Error("size");
   const checked=parseLearningBackup(await file.text());if(token!==request.current)return;
   if(!checked)throw Error("invalid");
   const plan=planLearningRestore(localStorage,checked);if(!plan)throw Error("unavailable");
   setPending(checked);setPreview({changes:plan.changes.length,kept:plan.kept,blocked:plan.blocked});
  }catch{if(token===request.current)setMessage("読み込めないバックアップです。元の学習記録は変更していません。");}
 };
 const apply=()=>{
  if(!pending)return;
  try{
   const result=restoreLearningBackup(localStorage,pending);
   if(result.status==="ok"){setMessage(result.changed+"件を追加・統合しました。"+(result.blocked?"形式が不明な"+result.blocked+"件は変更していません。":""));onRestored();}
   else if(result.status==="rollback-incomplete"){setMessage("保存中のエラーで一部の変更を元に戻せませんでした。再度書き出して記録を確認してください。");onRestored();}
   else setMessage("保存できませんでした。変更を元に戻したか、書き込み前に中止しました。");
  }catch{setMessage("保存領域を使用できません。");}
  clear();
 };
 return <section className="learning-backup-panel" aria-label="学習記録の一括バックアップ">
  <h3>学習記録の一括バックアップ</h3><p>パズル・タイム記録（毎日の記録も含む）・復習・なぞり書き・図鑑・旅・名所探究・県庁所在地の地図・地形・総合地理テストの保存済み記録をまとめます。設定・筆跡・音源・画像・他のアプリのデータは含みません。</p>
  <p>復元は記録の追加・統合です。スタンプ等は重複を除き、タイムは良い記録を残します。復習記録は最終練習日が新しい状態を優先、総合テストの回数は重複加算せず回数の多い側（同数ならこの端末）を残します。自動同期ではありません。</p>
  <div className="atlas-options"><button type="button" onClick={exportBackup}>全学習記録を保存（JSON）</button><button type="button" onClick={()=>input.current?.click()}>全学習記録を読み込む</button></div>
  <input id="learning-backup-file" ref={input} type="file" accept=".json,application/json" hidden onChange={e=>void select(e.target.files?.[0])}/>
  {preview&&pending&&<div className="learning-backup-preview"><h4>読み込み内容の確認</h4><p>バックアップ：{pending.exportedAt.slice(0,10)}</p><p>追加・統合予定 {preview.changes}件 ／ 維持 {preview.kept}件 ／ 形式不明のため変更しない {preview.blocked}件</p><p>確定前に、この端末の記録も書き出しておくと安心です。</p><div className="atlas-options"><button className="atlas-primary" type="button" onClick={apply}>記録を統合する</button><button type="button" onClick={clear}>やめる</button></div></div>}
  {message&&<p role="status" className="learning-backup-message">{message}</p>}
  <p className="atlas-caption">保存できていない途中のプレイ記録は対象外です。ファイルは端末に保存され、アプリから外部へ送信しません。別端末では保護者・先生がファイルを移してください。</p>
 </section>;
}
