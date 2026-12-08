import {describe,it,expect} from "vitest";
import {normalizeSongVideoUrl,validateSongFile} from "../utils/songPractice";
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
