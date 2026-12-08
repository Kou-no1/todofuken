import {useEffect,useRef,useState} from "react";
import {prefectures,prefectureById,JAPAN_BBOX} from "../../data/prefectures";
import {regions} from "../../data/regions";
import {normalizeSongVideoUrl,validateSongFile} from "../../utils/songPractice";
import "../../styles/song-practice.css";
export function SongPractice(){
 const [region,setRegion]=useState("all");
 const [index,setIndex]=useState(0);
 const [audio,setAudio]=useState<{url:string;name:string}|null>(null);
 const [message,setMessage]=useState("");
 const [video,setVideo]=useState("");
 const [videoUrl,setVideoUrl]=useState<string|null>(null);
 const [videoError,setVideoError]=useState("");
 const fileRef=useRef<HTMLInputElement>(null);
 const audioRef=useRef<HTMLAudioElement>(null);
 const activeUrl=useRef<string|null>(null);
 const scope=prefectures.filter(p=>region==="all"||p.regionId===region);
 const active=scope[Math.min(index,scope.length-1)];
 useEffect(()=>()=>{if(activeUrl.current)URL.revokeObjectURL(activeUrl.current);activeUrl.current=null;},[]);
 const clear=()=>{
  audioRef.current?.pause();if(activeUrl.current)URL.revokeObjectURL(activeUrl.current);
  activeUrl.current=null;setAudio(null);if(fileRef.current)fileRef.current.value="";
 };
 const pickFile=(file?:File)=>{
  if(!file)return;
  if(!validateSongFile(file)){setMessage("60MB以下の音声ファイルを選んでください。");if(fileRef.current)fileRef.current.value="";return;}
  clear();const url=URL.createObjectURL(file);activeUrl.current=url;setAudio({url,name:file.name});setMessage("");
 };
 const setVideoLink=()=>{
  const valid=normalizeSongVideoUrl(video);
  setVideoUrl(valid);setVideoError(valid?"":"YouTubeの動画URLを入力してください。");
 };
 return <section className="atlas-panel song-practice" aria-label="歌でおぼえる都道府県">
  <div className="song-practice-hero"><p className="atlas-kicker">SING & FIND JAPAN</p><h2>歌でおぼえる都道府県</h2><p>音楽を聴きながら、歌に出てきた都道府県を地図で確認しよう。</p></div>
  <div className="song-practice-player">
   <h3>音源を聴く</h3><p className="atlas-caption">音声は端末から選択します。アップロードせず、この画面の中だけで再生します。自動再生・歌との自動同期はありません。</p>
   <label htmlFor="song-local-file">使う音声ファイル</label><input id="song-local-file" ref={fileRef} type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac" onChange={e=>pickFile(e.target.files?.[0])}/>
   {audio&&<div className="song-local-player"><p className="atlas-caption">{audio.name}</p><audio key={audio.url} ref={audioRef} controls preload="metadata" src={audio.url} onError={()=>setMessage("この端末で再生できない音声形式です。MP3など別の形式を試してください。")}/><button type="button" onClick={()=>{clear();setMessage("");}}>音源を外す</button></div>}
   {message&&<p className="atlas-notice" role="status">{message}</p>}
  </div>
  <div className="atlas-options song-region" aria-label="地方を選ぶ"><button type="button" aria-pressed={region==="all"} onClick={()=>{setRegion("all");setIndex(0);}}>全国</button>{regions.map(r=><button type="button" key={r.id} aria-pressed={region===r.id} onClick={()=>{setRegion(r.id);setIndex(0);}}>{r.name}</button>)}</div>
  <div className="song-map-layout">
   <svg className="song-map" role="img" aria-label={active.name+"の位置"} viewBox={`${JAPAN_BBOX.x-18} ${JAPAN_BBOX.y-18} ${JAPAN_BBOX.width+36} ${JAPAN_BBOX.height+36}`}>
    {prefectures.map(p=><path key={p.id} d={p.path} className={p.id===active.id?"song-map-selected":scope.some(r=>r.id===p.id)?"song-map-in-scope":"song-map-muted"} vectorEffect="non-scaling-stroke" onClick={()=>{const i=scope.findIndex(r=>r.id===p.id);if(i>=0)setIndex(i);}}/>)}
   </svg>
   <div><div className="song-current" aria-live="polite"><span>{index+1} / {scope.length}</span><h3><ruby>{active.name}<rt>{active.kana}</rt></ruby></h3><p>県庁所在地：<ruby>{active.capital}<rt>{active.capitalKana}</rt></ruby></p></div><div className="song-controls"><button type="button" disabled={index===0} onClick={()=>setIndex(n=>Math.max(0,n-1))}>← 前の県</button><button type="button" disabled={index>=scope.length-1} onClick={()=>setIndex(n=>Math.min(scope.length-1,n+1))}>次の県 →</button></div><div className="song-prefecture-list">{scope.map((p,i)=><button type="button" key={p.id} aria-pressed={i===index} onClick={()=>setIndex(i)}><ruby>{p.name}<rt>{p.kana}</rt></ruby></button>)}</div></div>
  </div>
  <p className="atlas-caption">県の並びはこの教材の地図帳順です。歌詞の順番とは異なることがあります。歌に出てきた県のボタンを自由に押せます。</p>
  <details className="song-video-settings"><summary>保護者・先生へ：動画で学ぶ場合</summary><p>利用してよいYouTube動画のURLを入力すると、別タブで開けます。この画面を閉じると入力は消えます。動画は自動で読み込まず、限定公開URLをアプリに登録・配信しません。</p><label htmlFor="song-video-url">動画URL</label><input id="song-video-url" type="url" value={video} placeholder="YouTubeの動画URL" onChange={e=>{setVideo(e.target.value);setVideoUrl(null);setVideoError("");}}/><button type="button" onClick={setVideoLink}>リンクを確認する</button>{videoError&&<p role="status">{videoError}</p>}{videoUrl&&<p><a href={videoUrl} target="_blank" rel="noopener noreferrer">YouTubeで動画を開く（外部サイト）</a></p>}</details>
 </section>;
}
