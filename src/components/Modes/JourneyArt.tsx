import {useState} from "react";
import {mediaFor,mediaUrl} from "../../data/journeyMedia";
export function JourneyArt({id,variant="detail",caption=true}:{id:string;variant?:"thumb"|"detail";caption?:boolean}){
  const media=mediaFor(id);
  if(!media)return null;
  return <JourneyArtImage key={id+":"+variant} id={id} variant={variant} caption={caption}/>;
}
function JourneyArtImage({id,variant,caption}:{id:string;variant:"thumb"|"detail";caption:boolean}){
  const [failed,setFailed]=useState(false);
  const m=mediaFor(id)!;
  const v=m[variant];
  if(failed)return caption?<p className="atlas-caption journey-art-unavailable">イラストを表示できません。説明はそのまま読めます。</p>:null;
  if(!caption)return <span className={"journey-art journey-art-"+variant}><img src={mediaUrl(v.path)} width={v.width} height={v.height} loading="lazy" decoding="async" alt={m.alt} onError={()=>setFailed(true)}/></span>;
  return <figure className={"journey-art journey-art-"+variant}>
    <img src={mediaUrl(v.path)} width={v.width} height={v.height} loading="lazy" decoding="async" alt={m.alt} onError={()=>setFailed(true)}/>
    {caption&&<figcaption>生成イラスト（参考資料に基づく一例。実際の写真ではありません）</figcaption>}
  </figure>;
}
