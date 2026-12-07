import {useEffect,useRef,useState} from "react";
import {ArtworkViewer} from "./ArtworkViewer";
type Preview={name:string;url:string;width:number;height:number};
const MAX_BYTES=20*1024*1024;
const MAX_PIXELS=40_000_000;
export function ArtworkReview(){
  const [preview,setPreview]=useState<Preview|null>(null);
  const [message,setMessage]=useState("");
  const [expanded,setExpanded]=useState(false);
  const currentUrl=useRef<string|null>(null);
  const generation=useRef(0);
  const fileRef=useRef<HTMLInputElement>(null);
  const clear=()=>{generation.current++;if(currentUrl.current)URL.revokeObjectURL(currentUrl.current);currentUrl.current=null;setPreview(null);setExpanded(false);if(fileRef.current)fileRef.current.value="";};
  useEffect(()=>()=>{generation.current++;if(currentUrl.current)URL.revokeObjectURL(currentUrl.current);},[]);
  const read=async(file?:File)=>{
    clear();setMessage("");
    if(!file)return;
    if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>MAX_BYTES){setMessage("PNG・JPEG・WebPの20MB以下の画像を選んでください。");return;}
    const token=generation.current;
    const url=URL.createObjectURL(file);currentUrl.current=url;
    const image=new Image();image.src=url;
    try{
      await image.decode();
      if(token!==generation.current)return;
      if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>MAX_PIXELS)throw Error("image dimensions");
      setPreview({name:file.name,url,width:image.naturalWidth,height:image.naturalHeight});
    }catch{if(token===generation.current){clear();setMessage("画像を読み込めませんでした。形式とサイズを確認してください。");}}
  };
  return <details className="art-review"><summary>制作素材の確認（保護者・先生向け）</summary>
    <p>端末にある生成イラストを試しに拡大できます。画像はこの画面内だけで表示され、アプリの公開画像や学習記録には登録されません。外部へ送信しません。</p>
    <label className="art-review-label" htmlFor="art-review-file">原画またはWebPを選ぶ</label>
    <input id="art-review-file" ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>void read(e.target.files?.[0])}/>
    {message&&<p role="status">{message}</p>}
    {preview&&<div className="art-review-result"><p className="atlas-caption">{preview.name}・{preview.width}×{preview.height}px</p><img src={preview.url} alt="端末から読み込んだ監修用画像" width={preview.width} height={preview.height}/><div className="atlas-options"><button type="button" onClick={()=>setExpanded(true)}>試作画像を拡大</button><button type="button" onClick={()=>{clear();setMessage("");}}>画像を消す</button></div>{expanded&&<ArtworkViewer src={preview.url} alt="端末から読み込んだ監修用画像" width={preview.width} height={preview.height} draft onClose={()=>setExpanded(false)}/>}</div>}
  </details>;
}
