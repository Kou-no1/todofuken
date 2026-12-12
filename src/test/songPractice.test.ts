import {describe,it,expect} from "vitest";
import {normalizeSongVideoUrl,validateSongFile,parseSongTimeline,timelineMatchesDuration,addSongCue,removeSongCue,findSongCue,formatSongTime,MAX_SONG_CUES,type SongTimeline} from "../utils/songPractice";
describe("local song practice",()=>{
 it("accepts only the intended HTTPS YouTube video URL forms and strips tracking parameters",()=>{
  const id="abcdefghijk";
  expect(normalizeSongVideoUrl("https://youtu.be/"+id+"?si=xyz")).toBe("https://www.youtube.com/watch?v="+id);
  expect(normalizeSongVideoUrl("https://www.youtube.com/watch?v="+id+"&t=20")).toBe("https://www.youtube.com/watch?v="+id);
  expect(normalizeSongVideoUrl("https://m.youtube.com/shorts/"+id)).toBe("https://www.youtube.com/watch?v="+id);
  for(const url of ["javascript:alert(1)","https://youtube.com.evil.example/watch?v="+id,"http://youtu.be/"+id,"https://user@youtu.be/"+id,"https://youtu.be:444/"+id,"https://youtu.be/"+id+"/other","https://www.youtube.com/watch?v=invalid"])expect(normalizeSongVideoUrl(url)).toBeNull();
 });
 it("validates local media size and type without transmitting file bytes",()=>{
  expect(validateSongFile({name:"song.mp3",size:1000,type:"audio/mpeg"})).toBe(true);
  expect(validateSongFile({name:"song.m4a",size:1000,type:""})).toBe(true);
  expect(validateSongFile({name:"song.mp3",size:61*1024*1024,type:"audio/mpeg"})).toBe(false);
  expect(validateSongFile({name:"page.html",size:1000,type:"text/html"})).toBe(false);
  expect(validateSongFile({name:"empty.wav",size:0,type:"audio/wav"})).toBe(false);
 });
});

describe("local song timeline",()=>{
 const empty:SongTimeline={schemaVersion:1,durationSeconds:12,cues:[]};
 it("registers cues in order, allows repeated prefectures but rejects duplicate and invalid times",()=>{
  const one=addSongCue(empty,5,"gunma")!;
  const two=addSongCue(one,1.2344,"tokyo")!;
  const three=addSongCue(two,9,"gunma")!;
  expect(three.cues).toEqual([{at:1.234,prefectureId:"tokyo"},{at:5,prefectureId:"gunma"},{at:9,prefectureId:"gunma"}]);
  expect(addSongCue(three,5,"chiba")).toBeNull();
  expect(addSongCue(three,12,"gunma")).toBeNull();
  expect(addSongCue(three,11.9999,"gunma")).toBeNull();
  expect(addSongCue(three,NaN,"gunma")).toBeNull();
  expect(addSongCue(three,2,"invalid")).toBeNull();
  expect(removeSongCue(three,5).cues).toHaveLength(2);
  expect(empty.cues).toEqual([]);
 });
 it("follows the media time before the first cue, at boundaries, during seeking and after the last cue",()=>{
  const cues=[{at:1,prefectureId:"gunma"},{at:3,prefectureId:"tokyo"},{at:7,prefectureId:"okinawa"}];
  expect(findSongCue(cues,0)).toBeUndefined();
  expect(findSongCue(cues,1)?.prefectureId).toBe("gunma");
  expect(findSongCue(cues,2.999)?.prefectureId).toBe("gunma");
  expect(findSongCue(cues,3)?.prefectureId).toBe("tokyo");
  expect(findSongCue(cues,99)?.prefectureId).toBe("okinawa");
  expect(findSongCue(cues,1.2)?.prefectureId).toBe("gunma");
  expect(findSongCue(cues,NaN)).toBeUndefined();
  expect(findSongCue([],3)).toBeUndefined();
 });
 it("validates imports without leaking arbitrary metadata and checks the selected audio duration",()=>{
  const valid={...empty,cues:[{at:2,prefectureId:"gunma"},{at:4,prefectureId:"tokyo"}]};
  expect(parseSongTimeline(JSON.stringify({...valid,fileName:"private.mp3",url:"https://example.com"}))).toEqual(valid);
  for(const item of [{...valid,schemaVersion:2},{...valid,durationSeconds:0},{...valid,cues:[{at:12,prefectureId:"gunma"}]},{...valid,cues:[{at:-1,prefectureId:"gunma"}]},{...valid,cues:[{at:2,prefectureId:"unknown"}]},{...valid,cues:[...valid.cues,...valid.cues]},{...valid,cues:[...valid.cues].reverse()},{...valid,cues:Array.from({length:MAX_SONG_CUES+1},(_,i)=>({at:i/1000,prefectureId:"gunma"}))}])expect(parseSongTimeline(JSON.stringify(item))).toBeNull();
  expect(timelineMatchesDuration(valid,12.1)).toBe(true);
  expect(timelineMatchesDuration(valid,13)).toBe(false);
  expect(timelineMatchesDuration(valid,Infinity)).toBe(false);
  expect(timelineMatchesDuration({...valid,cues:[{at:11.95,prefectureId:"gunma"}]},11.9)).toBe(false);
  expect(formatSongTime(61.234)).toBe("1:01.234");
 });
});
