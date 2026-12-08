import {useState} from "react";
import {mediaFor,mediaUrl} from "../../data/journeyMedia";
import {ArtworkViewer} from "./ArtworkViewer";
export function JourneyArt({id,variant="detail",caption=true}:{id:string;variant?:"thumb"|"detail";caption?:boolean}){
  const media=mediaFor(id);
  if(!media)return null;
  return <JourneyArtImage key={id+":"+variant} id={id} variant={variant} caption={caption}/>;
}
function JourneyArtImage({id,variant,caption}:{id:string;variant:"thumb"|"detail";caption:boolean}){
  const [failed,setFailed]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const m=mediaFor(id)!;
  const v=m[variant];
  if(failed)return caption?<p className="atlas-caption journey-art-unavailable">イラストを表示できません。説明はそのまま読めます。</p>:null;
  if(!caption)return <span className={"journey-art journey-art-"+variant}><img src={mediaUrl(v.path)} width={v.width} height={v.height} loading="lazy" decoding="async" alt={m.alt} onError={()=>setFailed(true)}/></span>;
  return <figure className={"journey-art journey-art-"+variant}>
    <img src={mediaUrl(v.path)} width={v.width} height={v.height} loading="lazy" decoding="async" alt={m.alt} onError={()=>setFailed(true)}/>
    <figcaption>生成イラスト（題材の特徴を示す参考画。実際の写真や正確な再現図ではありません）{m.status==="candidate"?"・制作候補":""}</figcaption>
    <button className="journey-art-expand" type="button" onClick={()=>setExpanded(true)}>イラストを大きく見る</button>
    {expanded&&<ArtworkViewer src={mediaUrl(m.detail.path)} alt={m.alt} width={m.detail.width} height={m.detail.height} onClose={()=>setExpanded(false)}/> }
  </figure>;
}
