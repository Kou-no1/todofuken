import type {AtlasView} from "./AtlasMode";
const steps:readonly {label:string;description:string;view:AtlasView}[]=[
 {label:"1. 地図で見る",description:"都道府県・県庁所在地を地図帳と照合する。",view:"atlas"},
 {label:"2. カードで調べる",description:"食・工芸・名所などの地域の例を見つける。",view:"gallery"},
 {label:"3. 位置を覚える",description:"県庁所在地を地図で確認し、紙に書く。",view:"capital-map"},
 {label:"4. 地形を考える",description:"山地・河川・平野とくらしの関係を調べる。",view:"feature-map"},
 {label:"5. 産業をくらべる",description:"農業・工業の資料を読み取り、違いを説明する。",view:"production"},
 {label:"6. 苦手を復習する",description:"総合地理テストで理解を確かめる。",view:"geography-test"},
 {label:"補助：地図を読み取る",description:"四方位・八方位と縮尺を練習する。",view:"map-skills"},
 {label:"発展：地図を重ねる",description:"地形の代表地点と統計地図を見比べ、2県の特色を考える。",view:"layered-atlas"}
];
export function LearningPackGuide({onNavigate}:{onNavigate:(view:AtlasView)=>void}){
 return <section className="learning-pack-guide" aria-labelledby="learning-pack-guide-title">
  <h3 id="learning-pack-guide-title">紙とアプリを組み合わせる学習</h3>
  <p>紙の地図帳・プリントに書いたあと、下の学習機能から確認できます。教材を購入しなくても利用できます。</p>
  <div className="learning-pack-steps">{steps.map(s=><button type="button" key={s.view} data-pack-view={s.view} onClick={()=>onNavigate(s.view)}><strong>{s.label}</strong><small>{s.description}</small></button>)}</div>
  <p className="atlas-caption">紙教材の制作版・販売原本はこのアプリに含めていません。下の無料見本は従来どおり印刷できます。</p>
 </section>;
}
