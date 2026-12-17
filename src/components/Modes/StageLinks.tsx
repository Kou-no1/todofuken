import {useState} from "react";

export function StageLinks(){
  const [status,setStatus]=useState("");
  return <section className="stage-links">
    <h3>段階別のURL</h3>
    {[1,2,3,4].map(n=>{
      const url=location.origin+location.pathname+"?stage="+n;
      return <div key={n}><a href={url}>段階{n}　{url}</a>
        <button aria-label={`段階${n}のURLをコピー`} onClick={async()=>{
          try{await navigator.clipboard.writeText(url);setStatus(`段階${n}をコピーしました`);}
          catch{setStatus("リンクを長押ししてコピーしてください。");}
        }}>コピー</button></div>;
    })}
    <div role="status">{status}</div>
    <p>?stage=5 は段階5の接続まで段階4の終わりから始まります。前の段階にはクリア記録を付けません。</p>
    <p>縮尺の例　1cm×25,000÷100＝250m</p>
    <p>群馬で一番大きい部門は畜産（1,327億円）で、キャベツの題材は野菜が県で1位という意味ではない。</p>
  </section>;
}
