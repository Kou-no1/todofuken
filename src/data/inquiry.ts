export const predictionChoices=["高いところ","北のほう","海の上"] as const;
export const reasonChoices=["高いところ","北のほう","海の上"] as const;
export const layerLabels={height:"標高",temperature:"8月の気温",terrain:"地形",land:"土地利用"} as const;
export type Layer=keyof typeof layerLabels;
export type TaskId="cabbage"|"apply"|"dairy";
export type Fact={id:string;point:string;layer:Layer;text:string};
type Point={id:string;name:string;pref:string;facts:Partial<Record<Layer,string>>};
type Task={points:Point[];layers:Layer[];cards:Fact[];places:{id:string;name:string}[];correct:string;pairs:string[][]};
const tsumagoi:Point={id:"tsumagoi",name:"嬬恋",pref:"gunma",facts:{height:"高いところ（700〜1400mの高原）",temperature:"19.6℃",terrain:"山々に囲まれた高原",land:"野菜畑が広がる"}};
const maebashi:Point={id:"maebashi",name:"前橋",pref:"gunma",facts:{height:"低いところ（平野は約100m）",temperature:"26.8℃",terrain:"平らな土地がある",land:"市街地が広がる"}};
const obihiro:Point={id:"obihiro",name:"帯広",pref:"hokkaido",facts:{temperature:"20.3℃",terrain:"十勝平野",land:"畑作・酪農が盛ん"}};
const nobeyama:Point={id:"nobeyama",name:"野辺山",pref:"nagano",facts:{height:"高いところ（高原）",temperature:"19.5℃",terrain:"山のふもとの高原",land:"野菜畑が広がる"}};
const central:Point={id:"central",name:"十勝の平野の真ん中",pref:"hokkaido",facts:{terrain:"広い平地",land:"畑作の割合が高い"}};
const foothill:Point={id:"foothill",name:"十勝の山のふもと",pref:"hokkaido",facts:{terrain:"山のふもと",land:"牧草を食べる牛がいる"}};
export const tasks:Record<TaskId,Task>={
 cabbage:{points:[tsumagoi,maebashi,obihiro],layers:["height","temperature","terrain","land"],cards:[
  {id:"cabbage-height",point:"tsumagoi",layer:"height",text:"標高が高い"},
  {id:"cabbage-temp",point:"tsumagoi",layer:"temperature",text:"8月がすずしい"},
  {id:"cabbage-field",point:"tsumagoi",layer:"land",text:"畑が広がる"},
  {id:"cabbage-mountain",point:"tsumagoi",layer:"terrain",text:"山々に囲まれている"},
  {id:"cabbage-flat",point:"maebashi",layer:"terrain",text:"前橋には平らな土地がある"},
  {id:"cabbage-compare",point:"obihiro",layer:"temperature",text:"帯広の8月は20.3℃"}
 ],places:[{id:"highland",name:"嬬恋の高原"},{id:"plain",name:"前橋の平野"},{id:"forest",name:"急な山の森"}],correct:"highland",pairs:[["cabbage-height","cabbage-field"],["cabbage-temp","cabbage-field"]]},
 apply:{points:[nobeyama,maebashi],layers:["height","temperature","terrain","land"],cards:[
  {id:"apply-height",point:"nobeyama",layer:"height",text:"野辺山は標高が高い"},
  {id:"apply-temp",point:"nobeyama",layer:"temperature",text:"野辺山の8月はすずしい"},
  {id:"apply-field",point:"nobeyama",layer:"land",text:"野辺山は畑が広がる"},
  {id:"apply-city",point:"maebashi",layer:"land",text:"前橋には市街地がある"}
 ],places:[{id:"nobeyama",name:"野辺山"},{id:"maebashi",name:"前橋"}],correct:"nobeyama",pairs:[["apply-height","apply-field"],["apply-temp","apply-field"]]},
 dairy:{points:[central,foothill],layers:["terrain","land"],cards:[
  {id:"dairy-grass",point:"foothill",layer:"land",text:"牧草を食べる牛がいる"},
  {id:"dairy-terrain",point:"foothill",layer:"terrain",text:"山のふもと"},
  {id:"dairy-flat",point:"central",layer:"terrain",text:"広い平地"},
  {id:"dairy-crop",point:"central",layer:"land",text:"畑作の割合が高い"}
 ],places:[{id:"central",name:"十勝の平野の真ん中"},{id:"foothill",name:"十勝の山のふもと"}],correct:"foothill",pairs:[["dairy-grass","dairy-terrain"]]}
};
export const inquirySources=[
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
