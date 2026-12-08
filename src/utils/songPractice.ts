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
