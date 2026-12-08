// Geographic reference points, not precise boundaries, ridgelines, river courses or industrial zones.
// For 8 mountain and 3 plain records the reference point is the location in the GSI linked map.
// Other representative coordinates are approximate editorial learning markers.
export const mapFeatureKinds=[
 {id:"mountain",label:"山地・山脈",marker:"山"},
 {id:"river",label:"河川",marker:"川"},
 {id:"plain",label:"平野",marker:"平"},
 {id:"industry",label:"工業地帯・地域",marker:"工"}
] as const;
export type MapFeatureKind=typeof mapFeatureKinds[number]["id"];
const sources={
  "gsi": {
    "title": "国土地理院 日本の典型地形 大地形",
    "url": "https://svd1-web1.gsi.go.jp/kikaku/tenkei_daichikei.html"
  },
  "ou": {
    "title": "国土交通省 岩手河川国道事務所 北上川の自然",
    "url": "https://www.thr.mlit.go.jp/Bumon/J73101/homepage/siryou/kitakami_lib/nature/nature.html"
  },
  "river": {
    "title": "国土交通省 阿賀野川河川事務所 各河川との比較",
    "url": "https://www.hrr.mlit.go.jp/agano/aganogawa/hikaku/index.html"
  },
  "ishikari": {
    "title": "国土交通省 日本の川 石狩川",
    "url": "https://www.mlit.go.jp/river/toukei_chousa/kasen/jiten/nihon_kawa/0109_ishikari/0109_ishikari_00.html"
  },
  "tokachi": {
    "title": "国土交通省 日本の川 十勝川",
    "url": "https://www.mlit.go.jp/river/toukei_chousa/kasen/jiten/nihon_kawa/0106_tokachi/0106_tokachi_00.html"
  },
  "tone": {
    "title": "国土交通省 利根川上流河川事務所 利根川のあらまし",
    "url": "https://www.ktr.mlit.go.jp/tonejo/tonejo00182.html"
  },
  "echigo": {
    "title": "国土交通省 信濃川下流河川事務所 信濃川の成り立ち",
    "url": "https://www.hrr.mlit.go.jp/shinage/shinanogawa/shinanogawa_naritachi.html"
  },
  "industry": {
    "title": "帝国書院 小学校・中学校の方 よくある質問（工業地帯・工業地域の扱い）",
    "url": "https://www.teikokushoin.co.jp/junior/faq/"
  }
} as const;
export type MapFeature={id:string;kind:MapFeatureKind;name:string;reading:string;anchorPrefectureId:string;lat:number;lon:number;location:string;source:keyof typeof sources;summary:string};
export const mapFeatures:readonly MapFeature[]=[
 {"id":"mountain-hidaka","kind":"mountain","name":"日高山脈","reading":"ひだかさんみゃく","anchorPrefectureId":"hokkaido","lat":42.551057,"lon":142.866211,"location":"北海道中南部の山脈","source":"gsi","summary":"北海道の中央から南へ続く山並み。山の向こう側の地形や気候にも注目しよう。"},
 {"id":"mountain-ou","kind":"mountain","name":"奥羽山脈","reading":"おううさんみゃく","anchorPrefectureId":"iwate","lat":39.12,"lon":140.88,"location":"東北地方の中央部（栗駒山付近の例）","source":"ou","summary":"東北地方を南北にのびる山脈。日本海側と太平洋側の気候の違いを調べよう。"},
 {"id":"mountain-hida","kind":"mountain","name":"飛騨山脈","reading":"ひださんみゃく","anchorPrefectureId":"nagano","lat":36.43178,"lon":137.624359,"location":"北アルプスの代表地点","source":"gsi","summary":"北アルプスともよばれる。中部地方の高い山々と谷の景観を調べよう。"},
 {"id":"mountain-kiso","kind":"mountain","name":"木曽山脈","reading":"きそさんみゃく","anchorPrefectureId":"nagano","lat":35.740382,"lon":137.842712,"location":"中央アルプスの代表地点","source":"gsi","summary":"中央アルプスともよばれる。木曽谷と伊那谷の位置を地図帳で比べよう。"},
 {"id":"mountain-akaishi","kind":"mountain","name":"赤石山脈","reading":"あかいしさんみゃく","anchorPrefectureId":"shizuoka","lat":35.457873,"lon":138.210754,"location":"南アルプスの代表地点","source":"gsi","summary":"南アルプスともよばれる。高い山から水が流れ出す様子を考えよう。"},
 {"id":"mountain-kii","kind":"mountain","name":"紀伊山地","reading":"きいさんち","anchorPrefectureId":"nara","lat":33.990626,"lon":135.792389,"location":"紀伊半島の山地","source":"gsi","summary":"紀伊半島に広がる山地。山地のくらしや森林の働きを調べよう。"},
 {"id":"mountain-chugoku","kind":"mountain","name":"中国山地","reading":"ちゅうごくさんち","anchorPrefectureId":"okayama","lat":35.108675,"lon":133.357544,"location":"中国地方の山地","source":"gsi","summary":"中国地方を東西にのびる山地。山陰と山陽の地形の違いを見よう。"},
 {"id":"mountain-shikoku","kind":"mountain","name":"四国山地","reading":"しこくさんち","anchorPrefectureId":"kochi","lat":33.676354,"lon":133.395996,"location":"四国の中央部","source":"gsi","summary":"四国の中央部に広がる山地。川が海に向かって流れる方向を調べよう。"},
 {"id":"mountain-kyushu","kind":"mountain","name":"九州山地","reading":"きゅうしゅうさんち","anchorPrefectureId":"miyazaki","lat":32.535236,"lon":131.088867,"location":"九州中部の山地","source":"gsi","summary":"九州中部の山地。森林や山あいの集落について調べよう。"},
 {"id":"river-shinano","kind":"river","name":"信濃川","reading":"しなのがわ","anchorPrefectureId":"niigata","lat":37.95,"lon":139.06,"location":"新潟市の河口付近","source":"river","summary":"幹川流路延長367km。長野県では千曲川とよばれ、新潟県で日本海に注ぐ。"},
 {"id":"river-tone","kind":"river","name":"利根川","reading":"とねがわ","anchorPrefectureId":"chiba","lat":35.74,"lon":140.85,"location":"銚子市付近の河口","source":"tone","summary":"幹川流路延長322km。流域面積は日本最大。関東平野を流れ太平洋に注ぐ。"},
 {"id":"river-ishikari","kind":"river","name":"石狩川","reading":"いしかりがわ","anchorPrefectureId":"hokkaido","lat":43.24,"lon":141.36,"location":"石狩湾の河口付近","source":"ishikari","summary":"幹川流路延長268km。石狩平野を流れ日本海に注ぐ。"},
 {"id":"river-teshio","kind":"river","name":"天塩川","reading":"てしおがわ","anchorPrefectureId":"hokkaido","lat":44.88,"lon":141.76,"location":"天塩町付近の河口","source":"river","summary":"幹川流路延長256km。北海道北部を流れ日本海に注ぐ。"},
 {"id":"river-kitakami","kind":"river","name":"北上川","reading":"きたかみがわ","anchorPrefectureId":"miyagi","lat":38.56,"lon":141.46,"location":"宮城県の河口付近","source":"river","summary":"幹川流路延長249km。岩手県から宮城県へ流れる。"},
 {"id":"river-abukuma","kind":"river","name":"阿武隈川","reading":"あぶくまがわ","anchorPrefectureId":"miyagi","lat":38.04,"lon":140.92,"location":"宮城県の河口付近","source":"river","summary":"幹川流路延長239km。福島県から宮城県へ流れる。"},
 {"id":"river-mogami","kind":"river","name":"最上川","reading":"もがみがわ","anchorPrefectureId":"yamagata","lat":38.92,"lon":139.81,"location":"酒田市付近の河口","source":"river","summary":"幹川流路延長229km。山形県を流れ日本海に注ぐ。"},
 {"id":"river-kiso","kind":"river","name":"木曽川","reading":"きそがわ","anchorPrefectureId":"mie","lat":35.05,"lon":136.73,"location":"伊勢湾に注ぐ河口付近","source":"river","summary":"濃尾平野を流れる木曽三川の一つ。河川と低地のくらしの関係を考えよう。"},
 {"id":"river-tenryu","kind":"river","name":"天竜川","reading":"てんりゅうがわ","anchorPrefectureId":"shizuoka","lat":34.65,"lon":137.79,"location":"遠州灘の河口付近","source":"river","summary":"幹川流路延長213km。長野県から静岡県へ流れる。"},
 {"id":"river-agano","kind":"river","name":"阿賀野川","reading":"あがのがわ","anchorPrefectureId":"niigata","lat":37.95,"lon":139.15,"location":"新潟市の河口付近","source":"river","summary":"幹川流路延長210km。福島県と新潟県を流れ日本海に注ぐ。"},
 {"id":"plain-ishikari","kind":"plain","name":"石狩平野","reading":"いしかりへいや","anchorPrefectureId":"hokkaido","lat":43.17,"lon":141.64,"location":"石狩川中下流域の例","source":"ishikari","summary":"石狩川の流域に広がる平野。農地と川の関係を調べよう。"},
 {"id":"plain-tokachi","kind":"plain","name":"十勝平野","reading":"とかちへいや","anchorPrefectureId":"hokkaido","lat":42.9,"lon":143.2,"location":"帯広市周辺の例","source":"tokachi","summary":"十勝川が流れる広い平野。畑作や酪農と土地の使い方を考えよう。"},
 {"id":"plain-kanto","kind":"plain","name":"関東平野","reading":"かんとうへいや","anchorPrefectureId":"saitama","lat":36.060756,"lon":139.732361,"location":"関東平野の代表地点","source":"gsi","summary":"関東地方に広がる大きな平野。都市や農地、川の位置を見よう。"},
 {"id":"plain-echigo","kind":"plain","name":"越後平野","reading":"えちごへいや","anchorPrefectureId":"niigata","lat":37.814666,"lon":139.020996,"location":"新潟県の平野の代表地点","source":"echigo","summary":"信濃川や阿賀野川が運んだ土砂の堆積で形成された平野。米づくりと結びつけよう。"},
 {"id":"plain-nobi","kind":"plain","name":"濃尾平野","reading":"のうびへいや","anchorPrefectureId":"aichi","lat":35.260759,"lon":136.753693,"location":"木曽三川周辺の代表地点","source":"gsi","summary":"木曽三川が流れる平野。低い土地の治水や農業を調べよう。"},
 {"id":"industrial-keihin","kind":"industry","name":"京浜工業地帯","reading":"けいひんこうぎょうちたい","anchorPrefectureId":"kanagawa","lat":35.53,"lon":139.75,"location":"川崎市臨海部の例","source":"industry","summary":"東京・横浜方面を中心に発展した工業集積。東京湾沿岸と内陸の工業の違いを調べよう。"},
 {"id":"industrial-chukyo","kind":"industry","name":"中京工業地帯","reading":"ちゅうきょうこうぎょうちたい","anchorPrefectureId":"aichi","lat":35.08,"lon":137.15,"location":"豊田市の例","source":"industry","summary":"愛知・三重方面の工業集積。自動車と関連工場のつながりを考えよう。"},
 {"id":"industrial-hanshin","kind":"industry","name":"阪神工業地帯","reading":"はんしんこうぎょうちたい","anchorPrefectureId":"osaka","lat":34.66,"lon":135.42,"location":"大阪湾沿岸の例","source":"industry","summary":"大阪・神戸方面の工業集積。港と工業の関係を考えよう。"},
 {"id":"industrial-kitakyushu","kind":"industry","name":"北九州工業地帯","reading":"きたきゅうしゅうこうぎょうちたい","anchorPrefectureId":"fukuoka","lat":33.88,"lon":130.81,"location":"北九州市の例","source":"industry","summary":"福岡県北部の工業集積。製鉄業の歴史から産業の変化を調べよう。"},
 {"id":"industrial-setouchi","kind":"industry","name":"瀬戸内工業地域","reading":"せとうちこうぎょうちいき","anchorPrefectureId":"okayama","lat":34.5,"lon":133.75,"location":"倉敷市水島地区の例","source":"industry","summary":"瀬戸内海沿岸の工業集積。港や船による原料・製品の輸送を考えよう。"},
 {"id":"industrial-tokai","kind":"industry","name":"東海工業地域","reading":"とうかいこうぎょうちいき","anchorPrefectureId":"shizuoka","lat":34.71,"lon":137.73,"location":"浜松市の例","source":"industry","summary":"静岡県の工業集積。楽器や機械など身近な製品と結びつけよう。"},
 {"id":"industrial-hokuriku","kind":"industry","name":"北陸工業地域","reading":"ほくりくこうぎょうちいき","anchorPrefectureId":"toyama","lat":36.7,"lon":137.21,"location":"富山市の例","source":"industry","summary":"日本海側の新潟・富山・石川・福井方面の工業集積。地域の産業の特色を比べよう。"},
 {"id":"industrial-keiyo","kind":"industry","name":"京葉工業地域","reading":"けいようこうぎょうちいき","anchorPrefectureId":"chiba","lat":35.55,"lon":140.06,"location":"市原市臨海部の例","source":"industry","summary":"千葉県の東京湾沿岸に発展した工業集積。臨海部の土地利用を調べよう。"},
 {"id":"industrial-kitakanto","kind":"industry","name":"北関東工業地域","reading":"きたかんとうこうぎょうちいき","anchorPrefectureId":"gunma","lat":36.29,"lon":139.39,"location":"太田市の例","source":"industry","summary":"茨城・栃木・群馬方面の工業集積。内陸の工場と道路輸送の関係を考えよう。"}
];
export const mapFeatureById=new Map(mapFeatures.map(r=>[r.id,r]));
export function mapFeatureSource(r:MapFeature){return sources[r.source];}
export const MAP_FEATURE_CHECKED="2026-12-08";

// Distant choices are essential: a national-map marker cannot distinguish very close
// river mouths or neighbouring coastal industrial clusters.
export function featureDistractors(target:MapFeature){
 const pool=mapFeatures.filter(r=>r.kind===target.kind&&r.id!==target.id);
 const far=pool.filter(r=>Math.hypot(r.lat-target.lat,r.lon-target.lon)>=1.4);
 if(far.length<2)throw Error("Insufficient separated map choices for "+target.id);
 return far;
}
