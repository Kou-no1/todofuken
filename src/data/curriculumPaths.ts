import type {AtlasView} from "../components/Modes/AtlasMode";
export const CURRICULUM_SOURCE={title:"文部科学省 現行学習指導要領関連資料（社会科等）2025年9月26日 資料7 p.8",url:"https://www.mext.go.jp/content/20250926-mxt_kyoiku01-000044902_10.pdf#page=8",checkedAt:"2026-12-13"} as const;
export type LearningRoute=AtlasView|"puzzle";
export type PathPreview="map"|"capital"|"landmark"|"food"|"industry"|"compare"|"test"|"paper"|"compass";
export type LearningUnit={id:string;label:string;goal:string;action:string;view:LearningRoute;preview:PathPreview;scope:"core"|"extension";reference:string};
export type LearningStage={id:string;label:string;description:string;units:readonly LearningUnit[]};
export const curriculumPaths:readonly LearningStage[]=[
 {id:"grade3",label:"小3・地域",description:"身近な地域の地図を読む練習と関連発展です。市区町村の詳しい地図は学校の地図や地図帳と組み合わせよう。",units:[
  {id:"g3-direction",label:"四方位・地図の読み方",goal:"北を手がかりに、出発点から見た場所の方位を答える。",action:"方位を練習する",view:"map-skills",preview:"compass",scope:"core",reference:"第3学年 身近な地域の地図活用／国土地理院 小学3・4年 方位"},
  {id:"g3-local",label:"自分の住む県を見つける",goal:"市や町がある県と、周りの県を地図で見つける。",action:"県の地図をしらべる",view:"atlas",preview:"map",scope:"extension",reference:"第3学年(1) 身近な地域や市区町村の様子の関連活動"},
  {id:"g3-work",label:"地域の仕事をしらべる",goal:"住んでいる県の特産品から、地域の仕事に目を向ける。",action:"産品を見てみる",view:"production",preview:"food",scope:"extension",reference:"第3学年(2) 地域に見られる生産や販売の仕事の関連活動"}]},
 {id:"grade4",label:"小4・都道府県",description:"47都道府県の名前と位置から、県の特色・文化へ。県庁所在地は関連する発展練習です。",units:[
  {id:"g4-position",label:"47都道府県の名前と位置",goal:"県の形と場所を地図上で結び付ける。",action:"パズルで覚える",view:"puzzle",preview:"map",scope:"core",reference:"第4学年(1) 都道府県の様子"},
  {id:"g4-map-skills",label:"八方位・縮尺",goal:"八方位や地図の長さを手がかりに、場所の関係を説明する。",action:"地図探検ラボへ",view:"map-skills",preview:"compass",scope:"extension",reference:"国土地理院 小学3・4年 方位・距離と縮尺（関連練習）"},
  {id:"g4-capital",label:"県庁所在地",goal:"県名と県庁所在地の名前・位置を結び付ける。",action:"県庁所在地を練習",view:"capital-map",preview:"capital",scope:"extension",reference:"第4学年(1) の関連発展"},
  {id:"g4-culture",label:"県の伝統や文化",goal:"名所を調べ、地域の文化とくらしのつながりを説明する。",action:"名所を探究する",view:"landmarks",preview:"landmark",scope:"core",reference:"第4学年(4) 県内の伝統や文化、先人の働き・(5) 県内の特色ある地域の様子"}]},
 {id:"grade5",label:"小5・国土と産業",description:"山や川、農業や工業の資料を比べ、日本の国土とくらしの関係を考えよう。水産業など未収録の内容は教科書を使って補ってください。",units:[
  {id:"g5-land",label:"日本の国土・地形",goal:"代表的な山地・河川・平野の位置を地図で確かめる。",action:"地形マップを開く",view:"feature-map",preview:"map",scope:"core",reference:"第5学年(1) 国土の様子と国民生活"},
  {id:"g5-agriculture",label:"食料生産・農業",goal:"農業の統計を2県で比べて、地域の特色を考える。",action:"農業をくらべる",view:"compare",preview:"compare",scope:"core",reference:"第5学年(2) 農業や水産業における食料生産のうち農業"},
  {id:"g5-layers",label:"地形と産業の関係",goal:"地形の代表地点を統計地図に重ね、2県を比較する。",action:"地図を重ねてみる",view:"layered-atlas",preview:"compare",scope:"extension",reference:"第5学年(1)・(2)・(3)をつなぐ関連活動"},
  {id:"g5-industry",label:"工業生産",goal:"工業統計・製品の例から地域ごとの特色を調べる。",action:"工業をしらべる",view:"production",preview:"industry",scope:"core",reference:"第5学年(3) 工業生産"}]},
 {id:"junior",label:"中学・地理",description:"日本の諸地域の関連学習です。統計資料の年度と単位、地域による特色の違いを考えよう。",units:[
  {id:"j-region",label:"日本の地域構成",goal:"地方区分と都道府県の位置を復習する。",action:"日本地図を確認",view:"atlas",preview:"map",scope:"core",reference:"地理的分野 A(1) 地域構成"},
  {id:"j-compare",label:"地域的特色と比較",goal:"地形や産業の資料から地域の特色を説明する。",action:"地域をくらべる",view:"layered-atlas",preview:"industry",scope:"core",reference:"地理的分野 C(2) 日本の地域的特色と地域区分・C(3) 日本の諸地域"},
  {id:"j-review",label:"日本地理を振り返る",goal:"総合地理テストで苦手な分野を見つける。",action:"地理テストに挑戦",view:"geography-test",preview:"test",scope:"extension",reference:"地理的分野 A・C の一部に関連した復習"}]},
 {id:"unsure",label:"単元がわからない",description:"学年を決めなくても大丈夫。目的に合う学び方から始めよう。",units:[
  {id:"u-map",label:"まず名前と場所を覚えたい",goal:"地図を見て名前や形を知る。",action:"パズルで覚える",view:"puzzle",preview:"map",scope:"extension",reference:"自由選択"},
  {id:"u-explore",label:"地域のひみつを知りたい",goal:"気になる場所を見つけ、探究する。",action:"名所図鑑を開く",view:"landmarks",preview:"landmark",scope:"extension",reference:"自由選択"},
  {id:"u-paper",label:"紙に書いて学びたい",goal:"地図の見本を使って、考えたことを自分で書く。",action:"印刷教材を確認",view:"guide",preview:"paper",scope:"extension",reference:"保護者・先生向けの補助教材"}]}
];
