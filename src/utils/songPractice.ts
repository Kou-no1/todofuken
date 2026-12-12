import {prefectureById} from "../data/prefectures";

// Do not ship a private or unlisted video URL. Families/teachers may enter
// their own link locally; the app never embeds or requests a video on its own.
export function normalizeSongVideoUrl(input:string):string|null{
 try{
  const u=new URL(input.trim());
  if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
  let id:string|null=null;
  if(u.hostname==="youtu.be"){
   const m=/^\/([A-Za-z0-9_-]{11})\/?$/.exec(u.pathname);id=m?.[1]??null;
  }else if(["youtube.com","www.youtube.com","m.youtube.com"].includes(u.hostname)){
   if(u.pathname==="/watch")id=u.searchParams.get("v");
   else id=/^\/shorts\/([A-Za-z0-9_-]{11})\/?$/.exec(u.pathname)?.[1]??null;
  }
  return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?"https://www.youtube.com/watch?v="+id:null;
 }catch{return null;}
}
const extensions=/\.(mp3|wav|m4a|aac|ogg|opus|flac|webm)$/i;
export function validateSongFile(file:{name:string;size:number;type:string}):boolean{
 return Number.isFinite(file.size)&&file.size>0&&file.size<=60*1024*1024&&
   (file.type.startsWith("audio/")||(!file.type||file.type==="application/octet-stream"||file.type==="video/webm")&&extensions.test(file.name));
}

export const MAX_SONG_TIMELINE_BYTES=128*1024;
export const MAX_SONG_CUES=512;
export type SongCue={at:number;prefectureId:string};
export type SongTimeline={schemaVersion:1;durationSeconds:number;cues:SongCue[]};

export function validSongDuration(value:unknown):value is number{
 return typeof value==="number"&&Number.isFinite(value)&&value>0;
}
export function parseSongTimeline(raw:string):SongTimeline|null{
 if(raw.length>MAX_SONG_TIMELINE_BYTES)return null;
 try{
  const v=JSON.parse(raw);
  if(!v||v.schemaVersion!==1||!validSongDuration(v.durationSeconds)||!Array.isArray(v.cues)||v.cues.length>MAX_SONG_CUES)return null;
  const cues:SongCue[]=[];let previous=-1;
  for(const c of v.cues){
   if(!c||typeof c.at!=="number"||!Number.isFinite(c.at)||c.at<0||c.at>=v.durationSeconds||c.at<=previous||typeof c.prefectureId!=="string"||!prefectureById.has(c.prefectureId))return null;
   cues.push({at:c.at,prefectureId:c.prefectureId});previous=c.at;
  }
  return {schemaVersion:1,durationSeconds:v.durationSeconds,cues};
 }catch{return null;}
}
export function timelineMatchesDuration(timeline:SongTimeline,duration:number):boolean{
 return validSongDuration(duration)&&Math.abs(timeline.durationSeconds-duration)<=.25&&timeline.cues.every(c=>c.at<duration);
}
export function addSongCue(timeline:SongTimeline,time:number,prefectureId:string):SongTimeline|null{
 if(!Number.isFinite(time)||time<0||time>=timeline.durationSeconds||!prefectureById.has(prefectureId)||timeline.cues.length>=MAX_SONG_CUES)return null;
 const at=Math.round(time*1000)/1000;
 if(at>=timeline.durationSeconds||timeline.cues.some(c=>c.at===at))return null;
 const result={...timeline,cues:[...timeline.cues,{at,prefectureId}].sort((a,b)=>a.at-b.at)};
 return parseSongTimeline(JSON.stringify(result));
}
export function removeSongCue(timeline:SongTimeline,at:number):SongTimeline{
 return {...timeline,cues:timeline.cues.filter(c=>c.at!==at)};
}
export function findSongCue(cues:readonly SongCue[],time:number):SongCue|undefined{
 if(!Number.isFinite(time)||time<0)return undefined;
 let lo=0,hi=cues.length;
 while(lo<hi){const mid=Math.floor((lo+hi)/2);if(cues[mid].at<=time)lo=mid+1;else hi=mid;}
 return lo===0?undefined:cues[lo-1];
}
export function formatSongTime(time:number):string{
 const ms=Number.isFinite(time)&&time>=0?Math.round(time*1000):0;
 const minutes=Math.floor(ms/60000),seconds=Math.floor(ms/1000)%60;
 return minutes+":"+String(seconds).padStart(2,"0")+"."+String(ms%1000).padStart(3,"0");
}
