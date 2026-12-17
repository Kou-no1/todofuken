import {useEffect,useRef,useState} from "react";
import {prefectures,prefectureById,JAPAN_BBOX} from "../../data/prefectures";
import {regions} from "../../data/regions";
import {normalizeSongVideoUrl,validateSongFile,validSongDuration,parseSongTimeline,timelineMatchesDuration,addSongCue,removeSongCue,findSongCue,formatSongTime,MAX_SONG_TIMELINE_BYTES,MAX_SONG_CUES,type SongTimeline} from "../../utils/songPractice";
import "../../styles/song-practice.css";

export function SongPractice(){
 const [region,setRegion]=useState("all");
 const [index,setIndex]=useState(0);
 const [audio,setAudio]=useState<{url:string;name:string}|null>(null);
 const [message,setMessage]=useState("");
 const [video,setVideo]=useState("");
 const [videoUrl,setVideoUrl]=useState<string|null>(null);
 const [videoError,setVideoError]=useState("");
 const [duration,setDuration]=useState<number|null>(null);
 const [time,setTime]=useState(0);
 const [timeline,setTimeline]=useState<SongTimeline|null>(null);
 const [sync,setSync]=useState(false);
 const [timelineMessage,setTimelineMessage]=useState("");
 const fileRef=useRef<HTMLInputElement>(null);
 const cueFileRef=useRef<HTMLInputElement>(null);
 const audioRef=useRef<HTMLAudioElement>(null);
 const activeUrl=useRef<string|null>(null);
 const importRequest=useRef(0);
 const scope=prefectures.filter(p=>region==="all"||p.regionId===region);
 const manual=scope[Math.min(index,scope.length-1)];
 const ready=!!timeline&&duration!==null&&timelineMatchesDuration(timeline,duration);
 const following=sync&&ready;
 const cue=following&&timeline?findSongCue(timeline.cues,time):undefined;
 const active=following?(cue?prefectureById.get(cue.prefectureId):undefined):manual;
 const activeIndex=active?scope.findIndex(p=>p.id===active.id):-1;
 useEffect(()=>()=>{importRequest.current++;if(activeUrl.current)URL.revokeObjectURL(activeUrl.current);activeUrl.current=null;},[]);
 const clear=()=>{
  importRequest.current++;audioRef.current?.pause();if(activeUrl.current)URL.revokeObjectURL(activeUrl.current);
  activeUrl.current=null;setAudio(null);setDuration(null);setTime(0);setTimeline(null);setSync(false);setTimelineMessage("");
  if(fileRef.current)fileRef.current.value="";if(cueFileRef.current)cueFileRef.current.value="";
 };
 const pickFile=(file?:File)=>{
  if(!file)return;
  if(!validateSongFile(file)){setMessage("60MB以下の音声ファイルを選んでください。");if(fileRef.current)fileRef.current.value="";return;}
  clear();const url=URL.createObjectURL(file);activeUrl.current=url;setAudio({url,name:file.name});setMessage("");
 };
 const updateDuration=(el:HTMLAudioElement)=>{
  if(audioRef.current!==el)return;
  const d=validSongDuration(el.duration)?el.duration:null;
  setDuration(d);
  if(d===null){setSync(false);return;}
  setTimeline(old=>old??{schemaVersion:1,durationSeconds:d,cues:[]});
  if(Number.isFinite(el.currentTime))setTime(el.currentTime);
 };
 const updateTime=(el:HTMLAudioElement)=>{if(audioRef.current===el&&Number.isFinite(el.currentTime))setTime(el.currentTime);};
 const audioFailed=()=>{setSync(false);setDuration(null);setMessage("この端末で再生できない音声形式です。MP3など別の形式を試してください。");};
 const selectRegion=(id:string)=>{if(following)return;setRegion(id);setIndex(0);};
 const selectPrefecture=(id:string)=>{
  if(following)return;const i=scope.findIndex(p=>p.id===id);if(i>=0)setIndex(i);
 };
 const toggleSync=()=>{
  if(sync){setSync(false);if(active){setRegion("all");setIndex(prefectures.findIndex(p=>p.id===active.id));}return;}
  if(!ready||!timeline?.cues.length||!audioRef.current)return;
  setRegion("all");setIndex(0);updateTime(audioRef.current);setSync(true);
 };
 const capture=()=>{
  const el=audioRef.current;if(!el||!timeline||!ready||following)return;
  importRequest.current++;
  const next=addSongCue(timeline,el.currentTime,manual.id);
  if(!next){setTimelineMessage("同じ時刻には1件だけ登録できます。曲の終端・件数上限・時刻も確認してください。");return;}
  setTimeline(next);setTimelineMessage(manual.name+"を "+formatSongTime(el.currentTime)+" に登録しました。");
 };
 const seekCue=(at:number,id:string)=>{
  const el=audioRef.current;if(!el||!ready)return;
  try{el.currentTime=at;updateTime(el);if(!following){setRegion("all");setIndex(prefectures.findIndex(p=>p.id===id));}}
  catch{setTimelineMessage("この音源では指定した位置に移動できませんでした。");}
 };
 const deleteCue=(at:number)=>{if(!timeline||following)return;importRequest.current++;setTimeline(removeSongCue(timeline,at));setTimelineMessage("タイミングを1件外しました。");};
 const exportTimeline=()=>{
  if(!timeline||!ready||!timeline.cues.length)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify(timeline,null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download="todofuken-song-timeline.json";document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  setTimelineMessage("同期設定をJSONに書き出しました。音源は含まれません。");
 };
 const importTimeline=async(file?:File)=>{
  if(cueFileRef.current)cueFileRef.current.value="";
  if(!file||!audioRef.current||duration===null||following)return;
  const token=++importRequest.current;const originalUrl=activeUrl.current;
  try{
   if(file.size>MAX_SONG_TIMELINE_BYTES)throw Error("size");
   const checked=parseSongTimeline(await file.text());
   if(token!==importRequest.current||originalUrl!==activeUrl.current)return;
   const d=audioRef.current?.duration;
   if(!checked||!checked.cues.length||!validSongDuration(d)||!timelineMatchesDuration(checked,d))throw Error("invalid");
   setTimeline({...checked,durationSeconds:d});setSync(false);
   setTimelineMessage(checked.cues.length+"件の同期設定を読み込みました。同じ長さでも別の曲の場合があるので、音源と内容を確認してください。");
  }catch{if(token===importRequest.current)setTimelineMessage("読み込めない設定です。音源の長さ・県ID・時刻を確認してください。現在の設定は変更していません。");}
 };
 const setVideoLink=()=>{
  const valid=normalizeSongVideoUrl(video);
  setVideoUrl(valid);setVideoError(valid?"":"YouTubeの動画URLを入力してください。");
 };
 return <section className="atlas-panel song-practice" aria-label="歌でおぼえる都道府県">
  <div className="song-practice-hero"><p className="atlas-kicker">SING & FIND JAPAN</p><h2>歌でおぼえる都道府県</h2><p>音楽を聴きながら、歌に出てきた都道府県を地図で確認しよう。</p></div>
  <div className="song-practice-player">
   <h3>音源を聴く</h3><p className="atlas-caption">利用してよい音声を端末から選びます。アップロードせず、この画面の中だけで再生します。同期設定があれば曲に合わせて地図を切り替えられます。自動再生はありません。</p>
   <label htmlFor="song-local-file">使う音声ファイル</label><input id="song-local-file" ref={fileRef} type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac" onChange={e=>pickFile(e.target.files?.[0])}/>
   {audio&&<div className="song-local-player"><p className="atlas-caption">{audio.name}</p><audio key={audio.url} ref={audioRef} controls preload="metadata" src={audio.url} onLoadedMetadata={e=>updateDuration(e.currentTarget)} onDurationChange={e=>updateDuration(e.currentTarget)} onTimeUpdate={e=>updateTime(e.currentTarget)} onSeeking={e=>updateTime(e.currentTarget)} onSeeked={e=>updateTime(e.currentTarget)} onEnded={e=>updateTime(e.currentTarget)} onError={audioFailed}/><button type="button" onClick={()=>{clear();setMessage("");}}>音源を外す</button></div>}
   {message&&<p className="atlas-notice" role="status">{message}</p>}
   {audio&&duration!==null&&<div className="song-sync-controls"><div><strong>地図と音楽の同期</strong><p className="atlas-caption">{following?"音源の再生位置に合わせて県が切り替わります。":timeline?.cues.length?"同期設定を確認してから開始しよう。":"保護者・先生が同期設定を作るか読み込むと使えます。"}</p></div><button className="song-sync-toggle" type="button" aria-pressed={following} disabled={!ready||!timeline?.cues.length} onClick={toggleSync}>{following?"手動モードに戻す":"地図を音楽に合わせる"}</button></div>}
  </div>
  <div className="atlas-options song-region" aria-label="地方を選ぶ"><button type="button" disabled={following} aria-pressed={region==="all"} onClick={()=>selectRegion("all")}>全国</button>{regions.map(r=><button type="button" disabled={following} key={r.id} aria-pressed={region===r.id} onClick={()=>selectRegion(r.id)}>{r.name}</button>)}</div>
  <div className="song-map-layout">
   <svg className="song-map" role="img" aria-label={active?active.name+"の位置":"日本地図・最初の県を待っています"} viewBox={`${JAPAN_BBOX.x-18} ${JAPAN_BBOX.y-18} ${JAPAN_BBOX.width+36} ${JAPAN_BBOX.height+36}`}>
    {prefectures.map(p=><path key={p.id} data-prefecture-id={p.id} d={p.path} className={p.id===active?.id?"song-map-selected":scope.some(r=>r.id===p.id)?"song-map-in-scope":"song-map-muted"} vectorEffect="non-scaling-stroke" onClick={()=>selectPrefecture(p.id)}/>)}
   </svg>
   <div><div className="song-current" aria-live="polite">{active?<><span>{activeIndex+1} / {scope.length}</span><h3><ruby>{active.name}<rt>{active.kana}</rt></ruby></h3><p>県庁所在地：<ruby>{active.capital}<rt>{active.capitalKana}</rt></ruby></p></>:<><span>イントロ</span><h3>最初の都道府県を待っています</h3><p>音楽に合わせて地図が切り替わります。</p></>}</div><div className="song-controls"><button type="button" disabled={following||index===0} onClick={()=>setIndex(n=>Math.max(0,n-1))}>← 前の県</button><button type="button" disabled={following||index>=scope.length-1} onClick={()=>setIndex(n=>Math.min(scope.length-1,n+1))}>次の県 →</button></div><div className="song-prefecture-list">{scope.map(p=><button type="button" key={p.id} disabled={following} aria-pressed={p.id===active?.id} onClick={()=>selectPrefecture(p.id)}><ruby>{p.name}<rt>{p.kana}</rt></ruby></button>)}</div></div>
  </div>
  <p className="atlas-caption">{following?"同期設定の時刻に従い、再生・一時停止・再生位置の移動に合わせて地図が切り替わります。歌の実際の内容と一致するか、設定者が確認してください。":"県の並びはこの教材の地図帳順です。歌詞の順番とは異なることがあります。歌に出てきた県のボタンを自由に押せます。"}</p>
  <details className="song-timeline-settings"><summary>保護者・先生へ：音楽と地図の同期設定</summary>
   <p>音源を選び、手動モードで再生位置と都道府県を合わせ、「今の時刻に県を登録」を押します。曲を変えると設定は消えます。音源に合う設定JSONを保存しておくと、次回も読み込めます。</p>
   <p className="atlas-caption">同期は登録した時刻から次の登録までの県を表示する方式です。歌詞の自動認識やYouTubeとの同期ではありません。音源・ファイル名・動画URLは設定JSONに含みません。音源を取り替える前に設定を書き出してください。</p>
   {audio&&duration!==null&&ready&&timeline?<div className="song-timeline-editor">
    <div className="song-timeline-clock"><div><span>再生位置</span><strong data-song-time>{formatSongTime(time)} / {formatSongTime(duration)}</strong></div><div><span>手動で選択中の県</span><strong>{manual.name}</strong></div></div>
    <div className="song-timeline-actions"><button type="button" disabled={following||timeline.cues.length>=MAX_SONG_CUES} onClick={capture}>今の時刻に県を登録</button><button type="button" disabled={!timeline.cues.length} onClick={exportTimeline}>同期設定を保存（JSON）</button><button type="button" disabled={following} onClick={()=>cueFileRef.current?.click()}>同期設定を読み込む</button><input id="song-timeline-file" type="file" ref={cueFileRef} accept=".json,application/json" hidden onChange={e=>void importTimeline(e.target.files?.[0])}/></div>
    <p className="atlas-caption">{timeline.cues.length} / {MAX_SONG_CUES}件　同じ県を別の時刻に登録することもできます。読み込みは現在の同期設定を置き換えます。</p>
    {timeline.cues.length>0?<ol className="song-cue-list">{timeline.cues.map(c=><li key={c.at}><button className="song-cue-seek" type="button" onClick={()=>seekCue(c.at,c.prefectureId)}><span>{formatSongTime(c.at)}</span><strong>{prefectureById.get(c.prefectureId)?.name}</strong><span>この位置へ →</span></button><button type="button" disabled={following} aria-label={formatSongTime(c.at)+" "+prefectureById.get(c.prefectureId)?.name+" の設定を外す"} onClick={()=>deleteCue(c.at)}>外す</button></li>)}</ol>:<p>まだ同期タイミングがありません。</p>}
   </div>:<p className="atlas-caption">再生できる音源の読み込みを先に行ってください。</p>}
   {timelineMessage&&<p className="atlas-notice" role="status">{timelineMessage}</p>}
  </details>
  <details className="song-video-settings"><summary>保護者・先生へ：動画で学ぶ場合</summary><p>利用してよいYouTube動画のURLを入力すると、別タブで開けます。この画面を閉じると入力は消えます。動画は自動で読み込まず、限定公開URLをアプリに登録・配信しません。</p><label htmlFor="song-video-url">動画URL</label><input id="song-video-url" type="url" value={video} placeholder="YouTubeの動画URL" onChange={e=>{setVideo(e.target.value);setVideoUrl(null);setVideoError("");}}/><button type="button" onClick={setVideoLink}>リンクを確認する</button>{videoError&&<p role="status">{videoError}</p>}{videoUrl&&<p><a href={videoUrl} target="_blank" rel="noopener noreferrer">YouTubeで動画を開く（外部サイト）</a></p>}</details>
 </section>;
}
