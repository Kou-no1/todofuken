export const predictionChoices=["高いところ","北のほう","海の上"] as const;
export const reasonChoices=["高いところ","北のほう","海の上"] as const;
export const layerLabels={height:"標高",temperature:"8月の気温",terrain:"地形",land:"土地利用"} as const;
export type Layer=keyof typeof layerLabels;
export type TaskId="cabbage"|"apply"|"dairy";
export type Fact={id:string;point:string;layer:Layer;text:string};
type Point={id:string;name:string;pref:string;facts:Partial<Record<Layer,string>>};
type Task={points:Point[];layers:Layer[];cards:Fact[];places:{id:string;name:string}[];correct:string;pairs:string[][]};
const tsumagoi:Point={id:"tsumagoi",name:"嬬恋",pref:"gunma",facts:{height:"1,229m",temperature:"19.6℃",terrain:"山々に囲まれた高原",land:"野菜畑が広がる"}};
const maebashi:Point={id:"maebashi",name:"前橋",pref:"gunma",facts:{height:"112m",temperature:"26.8℃",terrain:"平らな土地がある",land:"市街地が広がる"}};
const obihiro:Point={id:"obihiro",name:"帯広",pref:"hokkaido",facts:{height:"38m",temperature:"20.3℃",terrain:"十勝平野",land:"畑作・酪農が盛ん"}};
const nobeyama:Point={id:"nobeyama",name:"野辺山",pref:"nagano",facts:{height:"1,351m",temperature:"19.5℃",terrain:"山のふもとの高原",land:"野菜畑が広がる"}};
const forest:Point={id:"forest",name:"赤城山",pref:"gunma",facts:{terrain:"山",land:"森"}};
const central:Point={id:"central",name:"十勝の平野の真ん中",pref:"hokkaido",facts:{terrain:"広い平地",land:"畑作の割合が高い"}};
const foothill:Point={id:"foothill",name:"十勝の山のふもと",pref:"hokkaido",facts:{terrain:"山のふもと",land:"牧草を育てる畑がある"}};
export const tasks:Record<TaskId,Task>={
 cabbage:{points:[tsumagoi,maebashi,forest,obihiro],layers:["height","temperature","terrain","land"],cards:[
  {id:"cabbage-height",point:"tsumagoi",layer:"height",text:"標高が高い"},
  {id:"cabbage-temp",point:"tsumagoi",layer:"temperature",text:"8月がすずしい"},
  {id:"cabbage-field",point:"tsumagoi",layer:"land",text:"畑が広がる"},
  {id:"cabbage-mountain",point:"tsumagoi",layer:"terrain",text:"山々に囲まれている"},
  {id:"cabbage-flat",point:"maebashi",layer:"terrain",text:"平らな土地がある"},
  {id:"cabbage-compare",point:"obihiro",layer:"temperature",text:"8月は20.3℃"}
 ],places:[{id:"highland",name:"嬬恋の高原"},{id:"plain",name:"前橋の平野"},{id:"forest",name:"急な山の森"}],correct:"highland",pairs:[["cabbage-height","cabbage-field"],["cabbage-temp","cabbage-field"]]},
 apply:{points:[nobeyama,maebashi],layers:["height","temperature","terrain","land"],cards:[
  {id:"apply-height",point:"nobeyama",layer:"height",text:"標高が高い"},
  {id:"apply-temp",point:"nobeyama",layer:"temperature",text:"8月がすずしい"},
  {id:"apply-field",point:"nobeyama",layer:"land",text:"畑が広がる"},
  {id:"apply-city",point:"maebashi",layer:"land",text:"市街地が広がる"}
 ],places:[{id:"nobeyama",name:"野辺山"},{id:"maebashi",name:"前橋"}],correct:"nobeyama",pairs:[["apply-height","apply-field"],["apply-temp","apply-field"]]},
 dairy:{points:[central,foothill],layers:["terrain","land"],cards:[
  {id:"dairy-grass",point:"foothill",layer:"land",text:"牧草を育てる畑がある"},
  {id:"dairy-terrain",point:"foothill",layer:"terrain",text:"山のふもと"},
  {id:"dairy-flat",point:"central",layer:"terrain",text:"広い平地"},
  {id:"dairy-crop",point:"central",layer:"land",text:"畑作の割合が高い"}
 ],places:[{id:"central",name:"十勝の平野の真ん中"},{id:"foothill",name:"十勝の山のふもと"}],correct:"foothill",pairs:[["dairy-grass","dairy-terrain"]]}
};
// JMA temperature stations serve as regional anchors, not farm boundaries.
export const sites:Record<string,{lat:number;lon:number}>={
 tsumagoi:{lat:36+27.8/60,lon:138+27.8/60},
 maebashi:{lat:36+24.3/60,lon:139+3.6/60},
 obihiro:{lat:42+55.3/60,lon:143+12.7/60},
 nobeyama:{lat:35+56.9/60,lon:138+28.3/60},
 foothill:{lat:43+4.6/60,lon:142+50.4/60},
 forest:{lat:36.52667,lon:139.15166}
};
export const candidateSites:Record<string,string>={highland:"tsumagoi",plain:"maebashi",central:"obihiro"};
export const inquirySources=[
 ["県境・海岸線（既存の県パス） open-data-jp-prefectures-geojson","https://github.com/piuccio/open-data-jp-prefectures-geojson/tree/513fb852832c99470e16b95a30ddd68bf3469dc0"],
 ["気象庁 地域気象観測所一覧（田代・前橋・帯広・野辺山・新得の位置と標高。帯広は気温観測点38m）","https://www.jma.go.jp/jma/kishou/know/amedas/ame_master.pdf"],
 ["新得町・北広牧場の経営面積（牧草150ha、個別の経営例）","https://hokkoh-farm.co.jp/about"],
 ["群馬県 赤城森林公園","https://www.pref.gunma.jp/page/782164.html"],
 ["赤城山・荒山高原の位置（MapFan）","https://mapfan.com/spots/SCCWY%2CJ%2CF"],
 ["気象庁 田代（嬬恋村）8月19.6℃","https://www.data.jma.go.jp/stats/etrn/view/nml_amd_ym.php?block_no=0348&prec_no=42"],
 ["気象庁 前橋 8月26.8℃","https://www.data.jma.go.jp/stats/etrn/view/nml_sfc_ym.php?block_no=47624&prec_no=42"],
 ["気象庁 帯広 8月20.3℃","https://www.data.jma.go.jp/stats/etrn/view/nml_sfc_ym.php?block_no=47417&prec_no=20"],
 ["気象庁 野辺山 8月19.5℃","https://www.data.jma.go.jp/stats/etrn/view/nml_amd_ym.php?block_no=0415&prec_no=48"],
 ["農林水産省 嬬恋村の農地と夏秋キャベツ","https://www.maff.go.jp/j/nousin/sekkei/museum/m_siki/20_tumago/index.html"],
 ["JA嬬恋村 高原の標高と気候","https://jatsumagoi.jp/agriinfo_about.html"],
 ["前橋市の位置・地勢","https://www.city.maebashi.gunma.jp/soshiki/seisaku/kohobrand/gyomu/3/2/3781.html"],
 ["南牧村の概要（高原野菜畑）","https://www.minamimakimura.jp/main/about/overview.html"],
 ["十勝農協連 中央部と山麓部の農業の傾向","https://www.nokyoren.or.jp/agriculture/"],
 ["JA新得町 山麓での酪農","https://www.ja-shintoku.or.jp/products/dairy/"],
 ["帯広市 農業（畑作・酪農の両方）","https://www.city.obihiro.hokkaido.jp/sangyo/nougyou/gijutsu/1005662.html"]
] as const;
