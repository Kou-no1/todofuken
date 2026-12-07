import {useEffect,useRef,useState} from "react";

const LEVELS=[1,1.5,2,3] as const;
export function ArtworkViewer({src,alt,width,height,onClose,draft=false}:{src:string;alt:string;width:number;height:number;onClose:()=>void;draft?:boolean}){
  const ref=useRef<HTMLDialogElement>(null);
  const viewport=useRef<HTMLDivElement>(null);
  const closeRef=useRef<HTMLButtonElement>(null);
  const [level,setLevel]=useState(0);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const dialog=ref.current;
    if(!dialog)return;
    const previous=document.activeElement as HTMLElement|null;
    if(!dialog.open)dialog.showModal();
    closeRef.current?.focus({preventScroll:true});
    return ()=>{if(dialog.open)dialog.close();if(previous?.isConnected)previous.focus({preventScroll:true});};
  },[]);
  const change=(delta:number)=>setLevel(n=>Math.min(LEVELS.length-1,Math.max(0,n+delta)));
  const reset=()=>{setLevel(0);viewport.current?.scrollTo({top:0,left:0});};
  return <dialog className="art-viewer" ref={ref} aria-label="イラスト拡大鑑賞" onCancel={e=>{e.preventDefault();onClose();}} onKeyDown={e=>{
    if(e.key==="+"||e.key==="="){e.preventDefault();change(1);}
    if(e.key==="-"){e.preventDefault();change(-1);}
    if(e.key==="0"){e.preventDefault();reset();}
  }}>
    <header className="art-viewer-header"><div><strong>{draft?"原画レビュー（試作）":"イラスト拡大鑑賞"}</strong><small>生成イラスト・実際の写真ではありません</small></div><button type="button" ref={closeRef} onClick={onClose}>閉じる</button></header>
    <div className="art-viewer-toolbar"><button type="button" aria-label="縮小" onClick={()=>change(-1)} disabled={level===0}>−</button><span role="status">{Math.round(LEVELS[level]*100)}%</span><button type="button" aria-label="拡大" onClick={()=>change(1)} disabled={level===LEVELS.length-1}>＋</button><button type="button" onClick={reset}>元の大きさ</button></div>
    <div className="art-viewer-viewport" ref={viewport} tabIndex={0} aria-label="拡大画像。スクロールして細部を確認">
      {failed?<p role="status">画像を表示できません。図鑑の説明は引き続き読めます。</p>:<img src={src} alt={alt} width={width} height={height} draggable={false} onError={()=>setFailed(true)} style={{width:LEVELS[level]*100+"%"}}/>}
    </div>
    <footer className="art-viewer-footer">元の画像 {width} × {height}px・拡大は表示倍率です。画像の細かさは増えません。</footer>
  </dialog>;
}
