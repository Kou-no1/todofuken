import {inquirySources} from "../../data/inquiry";
import {useState} from "react";

export function StageLinks(){
  const [status,setStatus]=useState("");
  return <section className="stage-links">
    <h3>段階別のURL</h3>
    {[1,2,3,4,5].map(n=>{
      const url=location.origin+"/todofuken/?stage="+n;
      return <div key={n}><a href={url}>段階{n}　{url}</a>
        <button aria-label={`段階${n}のURLをコピー`} onClick={async()=>{
          try{await navigator.clipboard.writeText(url);setStatus(`段階${n}をコピーしました`);}
          catch{setStatus("リンクを長押ししてコピーしてください。");}
        }}>コピー</button></div>;
    })}
    <div role="status">{status}</div>
    <p>指定した段階から始まります。前の段階にはクリア記録を付けません。</p>
    <p>縮尺の例　1cm×25,000÷100＝250m</p>
    <p>段階5の地図は地域を表す模式図です。北海道は十勝平野の酪農とチーズ、群馬県は嬬恋村の夏秋キャベツを扱います。</p>
    <p>探究の気温は気象庁1991〜2020年の8月平均気温（℃）。嬬恋は田代観測点。標高の色は気象庁の観測地点のみ（低い＝500m未満、高い＝1,000m以上）。赤城山の標高と気温は資料なし。地形・土地利用の絵は周辺の例で、分布や観測所の敷地を表すものではありません。十勝の中央部は帯広、山麓は新得を代表点とし、農場の所在地や区画は示しません。新得の牧草栽培は北広牧場の例。森は赤城山・荒山高原付近を例にした模式図です。十勝中央部にも酪農があり、山麓にも畑作があります。土地利用の地域的な傾向を比較する問題で、気温だけで酪農の適地を決めません。</p>
    <ul>{inquirySources.map(([name,url])=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>)}</ul>
    <p>農林水産省「令和6年生産農業所得統計」（億円）　北海道の農業産出額14,817、うち畜産8,399。群馬県は2,868、うち野菜1,042。いずれも道県全体の値です。</p>
    <p>資料　<a href="https://www.maff.go.jp/j/wpaper/w_maff/r7/pdf/zentaiban.pdf#page=102">農林水産省 図表2-1-3</a> ／ <a href="https://www.maff.go.jp/j/shokusan/gi_act/register/0128/pdf/0128_register.pdf">十勝ラクレット</a> ／ <a href="https://www.maff.go.jp/j/nousin/sekkei/museum/m_siki/index.html">嬬恋村の高原野菜</a></p>
    <p>群馬で一番大きい部門は畜産（1,327億円）で、キャベツの題材は野菜が県で1位という意味ではない。</p>
  </section>;
}
