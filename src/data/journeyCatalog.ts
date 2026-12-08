import { regionalStudy } from "./regionalStudy";
import { atlasTopics } from "./atlasTopics";

export type JourneyKind = "food" | "craft" | "place";
export type JourneyRecord = { id: string; prefectureId: string; kind: JourneyKind; name: string; reading: string; category: string; summary: string; sourceUrl: string; sourceTitle: string; checkedAt: string };
export const CRAFT_SOURCE = {
  title: "経済産業省 伝統的工芸品指定品目一覧（令和7年10月27日現在）",
  url: "https://www.meti.go.jp/press/2025/10/20251027001/20251027001-b.pdf",
  additionalUrl: "https://www.meti.go.jp/press/2023/10/20231026003/20231026003-2.pdf",
  detailsUrl: "https://kougeihin.jp/craft/",
  checkedAt: "2026-12-07"
} as const;
export const PLACE_SOURCE = {
  title: "日本政府観光局（JNTO） Travel Japan 地域別・名所別ガイド",
  url: "https://www.japan.travel/en/destinations/",
  checkedAt: "2026-12-07"
} as const;
export const journeyKinds = [
  {id:"food", label:"食の旅", reading:"しょくのたび", description:"地域の郷土食", marker:"食"},
  {id:"craft", label:"ものづくりの旅", reading:"ものづくりのたび", description:"国指定の伝統的工芸品", marker:"技"},
  {id:"place", label:"名所・文化の旅", reading:"めいしょ・ぶんかのたび", description:"自然・歴史・地域の行事", marker:"旅"}
] as const;
const craftRows = [
  {"id":"hokkaido","name":"二風谷イタ","reading":"にぶたにいた","category":"木工"},
  {"id":"aomori","name":"津軽塗","reading":"つがるぬり","category":"漆器"},
  {"id":"iwate","name":"南部鉄器","reading":"なんぶてっき","category":"金工"},
  {"id":"miyagi","name":"宮城伝統こけし","reading":"みやぎでんとうこけし","category":"木工"},
  {"id":"akita","name":"大館曲げわっぱ","reading":"おおだてまげわっぱ","category":"木工"},
  {"id":"yamagata","name":"天童将棋駒","reading":"てんどうしょうぎこま","category":"木工"},
  {"id":"fukushima","name":"会津塗","reading":"あいづぬり","category":"漆器"},
  {"id":"ibaraki","name":"笠間焼","reading":"かさまやき","category":"陶磁器"},
  {"id":"tochigi","name":"益子焼","reading":"ましこやき","category":"陶磁器"},
  {"id":"gunma","name":"伊勢崎絣","reading":"いせさきがすり","category":"染織"},
  {"id":"saitama","name":"岩槻人形","reading":"いわつきにんぎょう","category":"人形"},
  {"id":"chiba","name":"房州うちわ","reading":"ぼうしゅううちわ","category":"竹・紙"},
  {"id":"tokyo","name":"江戸切子","reading":"えどきりこ","category":"ガラス"},
  {"id":"kanagawa","name":"箱根寄木細工","reading":"はこねよせぎざいく","category":"木工"},
  {"id":"niigata","name":"燕鎚起銅器","reading":"つばめついきどうき","category":"金工"},
  {"id":"toyama","name":"高岡銅器","reading":"たかおかどうき","category":"金工"},
  {"id":"ishikawa","name":"九谷焼","reading":"くたにやき","category":"陶磁器"},
  {"id":"fukui","name":"越前和紙","reading":"えちぜんわし","category":"和紙"},
  {"id":"yamanashi","name":"甲州印伝","reading":"こうしゅういんでん","category":"革工芸"},
  {"id":"nagano","name":"木曽漆器","reading":"きそしっき","category":"漆器"},
  {"id":"gifu","name":"美濃和紙","reading":"みのわし","category":"和紙"},
  {"id":"shizuoka","name":"駿河竹千筋細工","reading":"するがたけせんすじざいく","category":"竹・紙"},
  {"id":"aichi","name":"常滑焼","reading":"とこなめやき","category":"陶磁器"},
  {"id":"mie","name":"伊賀くみひも","reading":"いがくみひも","category":"染織"},
  {"id":"shiga","name":"信楽焼","reading":"しがらきやき","category":"陶磁器"},
  {"id":"kyoto","name":"西陣織","reading":"にしじんおり","category":"染織"},
  {"id":"osaka","name":"大阪浪華錫器","reading":"おおさかなにわすずき","category":"金工"},
  {"id":"hyogo","name":"播州そろばん","reading":"ばんしゅうそろばん","category":"木工"},
  {"id":"nara","name":"高山茶筌","reading":"たかやまちゃせん","category":"竹・紙"},
  {"id":"wakayama","name":"紀州漆器","reading":"きしゅうしっき","category":"漆器"},
  {"id":"tottori","name":"因州和紙","reading":"いんしゅうわし","category":"和紙"},
  {"id":"shimane","name":"石州和紙","reading":"せきしゅうわし","category":"和紙"},
  {"id":"okayama","name":"備前焼","reading":"びぜんやき","category":"陶磁器"},
  {"id":"hiroshima","name":"熊野筆","reading":"くまのふで","category":"筆"},
  {"id":"yamaguchi","name":"萩焼","reading":"はぎやき","category":"陶磁器"},
  {"id":"tokushima","name":"阿波和紙","reading":"あわわし","category":"和紙"},
  {"id":"kagawa","name":"丸亀うちわ","reading":"まるがめうちわ","category":"竹・紙"},
  {"id":"ehime","name":"砥部焼","reading":"とべやき","category":"陶磁器"},
  {"id":"kochi","name":"土佐和紙","reading":"とさわし","category":"和紙"},
  {"id":"fukuoka","name":"博多人形","reading":"はかたにんぎょう","category":"人形"},
  {"id":"saga","name":"伊万里・有田焼","reading":"いまり・ありたやき","category":"陶磁器"},
  {"id":"nagasaki","name":"波佐見焼","reading":"はさみやき","category":"陶磁器"},
  {"id":"kumamoto","name":"山鹿灯籠","reading":"やまがとうろう","category":"和紙"},
  {"id":"oita","name":"別府竹細工","reading":"べっぷたけざいく","category":"竹・紙"},
  {"id":"miyazaki","name":"都城大弓","reading":"みやこのじょうだいきゅう","category":"竹・木"},
  {"id":"kagoshima","name":"薩摩焼","reading":"さつまやき","category":"陶磁器"},
  {"id":"okinawa","name":"琉球びんがた","reading":"りゅうきゅうびんがた","category":"染織"}
] as const;
const placeRows = [
  {"id":"hokkaido","name":"知床","reading":"しれとこ","category":"自然","summary":"海と森がつながる半島。自然環境と動物のくらしを考えよう。","sourcePath":"spot/2143/"},
  {"id":"aomori","name":"青森ねぶた祭","reading":"あおもりねぶたまつり","category":"祭り","summary":"地域に伝わる祭り。どんな人たちが準備に関わるか調べよう。","sourcePath":"destinations/tohoku/"},
  {"id":"iwate","name":"中尊寺","reading":"ちゅうそんじ","category":"歴史","summary":"平泉の寺院。金色堂から昔の建築や工芸の技術を調べよう。","sourcePath":"spot/1803/"},
  {"id":"miyagi","name":"仙台七夕まつり","reading":"せんだいたなばたまつり","category":"祭り","summary":"仙台で行われる七夕の祭り。飾りや地域の行事を調べよう。","sourcePath":"destinations/tohoku/"},
  {"id":"akita","name":"秋田竿燈まつり","reading":"あきたかんとうまつり","category":"祭り","summary":"秋田に伝わる竿燈の祭り。地域の伝統の受け継がれ方を考えよう。","sourcePath":"destinations/tohoku/"},
  {"id":"yamagata","name":"山形花笠まつり","reading":"やまがたはながさまつり","category":"祭り","summary":"花笠を使う祭り。踊りと地域の文化を調べよう。","sourcePath":"destinations/tohoku/"},
  {"id":"fukushima","name":"相馬野馬追","reading":"そうまのまおい","category":"祭り","summary":"相馬地方に伝わる行事。馬と地域の歴史のつながりを調べよう。","sourcePath":"destinations/tohoku/"},
  {"id":"ibaraki","name":"偕楽園","reading":"かいらくえん","category":"歴史","summary":"水戸にある庭園。梅の木と庭園の歴史を調べよう。","sourcePath":"spot/1469/"},
  {"id":"tochigi","name":"日光東照宮","reading":"にっこうとうしょうぐう","category":"歴史","summary":"日光にある神社。建物の装飾と歴史に注目しよう。","sourcePath":"destinations/kanto/"},
  {"id":"gunma","name":"桐生八木節まつり","reading":"きりゅうやぎぶしまつり","category":"祭り","summary":"桐生の地域行事。八木節の音や踊りについて調べよう。","sourcePath":"destinations/kanto/"},
  {"id":"saitama","name":"秩父夜祭","reading":"ちちぶよまつり","category":"祭り","summary":"秩父の祭り。どんな道具や技が伝わっているか調べよう。","sourcePath":"destinations/kanto/"},
  {"id":"chiba","name":"成田山新勝寺","reading":"なりたさんしんしょうじ","category":"歴史","summary":"成田の寺院。参道と町のつながりを考えよう。","sourcePath":"spot/1549/"},
  {"id":"tokyo","name":"浅草","reading":"あさくさ","category":"まち","summary":"東京の地域。歴史ある町並みと今のくらしを比べよう。","sourcePath":"destinations/kanto/"},
  {"id":"kanagawa","name":"鎌倉","reading":"かまくら","category":"歴史","summary":"神奈川県の歴史ある町。武家の時代と寺社を調べよう。","sourcePath":"destinations/kanto/"},
  {"id":"niigata","name":"佐渡島","reading":"さどがしま","category":"自然","summary":"日本海にある島。金山やトキの保護、島のくらしを調べよう。","sourcePath":"destinations/hokuriku-shinetsu/niigata/sado-island/"},
  {"id":"toyama","name":"砺波チューリップ公園","reading":"となみちゅーりっぷこうえん","category":"自然","summary":"砺波にある公園。花と地域の産業のつながりを調べよう。","sourcePath":"destinations/hokuriku-shinetsu/"},
  {"id":"ishikawa","name":"兼六園","reading":"けんろくえん","category":"歴史","summary":"金沢の庭園。庭園の工夫や季節ごとの景色を調べよう。","sourcePath":"spot/1399/"},
  {"id":"fukui","name":"東尋坊","reading":"とうじんぼう","category":"自然","summary":"日本海に面する岩の崖。火山活動や波の力に注目しよう。","sourcePath":"spot/1380/"},
  {"id":"yamanashi","name":"富士五湖","reading":"ふじごこ","category":"自然","summary":"富士山の北側にある5つの湖。火山と湖のつながりを考えよう。","sourcePath":"destinations/tokai/yamanashi/fuji-five-lakes/"},
  {"id":"nagano","name":"白馬","reading":"はくば","category":"自然","summary":"山の景色を楽しめる地域。積雪や高い山とくらしの関係を調べよう。","sourcePath":"destinations/hokuriku-shinetsu/"},
  {"id":"gifu","name":"白川郷","reading":"しらかわごう","category":"歴史","summary":"山あいの集落。家の形と雪の多い地域のくらしに注目しよう。","sourcePath":"destinations/tokai/"},
  {"id":"shizuoka","name":"三保松原","reading":"みほのまつばら","category":"自然","summary":"松林が広がる海岸。海と富士山の位置関係を地図で見よう。","sourcePath":"spot/1303/"},
  {"id":"aichi","name":"犬山城","reading":"いぬやまじょう","category":"歴史","summary":"木曽川の近くに建つ城。城を建てた場所の地形を考えよう。","sourcePath":"spot/1246/"},
  {"id":"mie","name":"伊勢神宮","reading":"いせじんぐう","category":"歴史","summary":"伊勢にある神社。地域の歴史や参道の町を調べよう。","sourcePath":"destinations/tokai/"},
  {"id":"shiga","name":"琵琶湖","reading":"びわこ","category":"自然","summary":"日本最大の湖。湖と周りの地域のくらしを結びつけよう。","sourcePath":"local:land-biwa"},
  {"id":"kyoto","name":"祇園祭","reading":"ぎおんまつり","category":"祭り","summary":"京都の祭り。地域の人たちが伝統を守る工夫を調べよう。","sourcePath":"destinations/kansai/"},
  {"id":"osaka","name":"岸和田だんじり祭","reading":"きしわだだんじりまつり","category":"祭り","summary":"岸和田の祭り。だんじりと地域の文化について調べよう。","sourcePath":"destinations/kansai/"},
  {"id":"hyogo","name":"姫路城","reading":"ひめじじょう","category":"歴史","summary":"姫路にある城。城の建築や町との関係を調べよう。","sourcePath":"destinations/kansai/"},
  {"id":"nara","name":"興福寺","reading":"こうふくじ","category":"歴史","summary":"奈良にある寺院。古い都の歴史を調べよう。","sourcePath":"destinations/kansai/"},
  {"id":"wakayama","name":"那智の滝","reading":"なちのたき","category":"自然","summary":"森の中を流れ落ちる滝。地形と自然を大切にする文化を考えよう。","sourcePath":"spot/972/"},
  {"id":"tottori","name":"鳥取砂丘","reading":"とっとりさきゅう","category":"自然","summary":"風や波が運んだ砂がつくる地形。砂の動きに注目しよう。","sourcePath":"spot/949/"},
  {"id":"shimane","name":"出雲大社","reading":"いずもたいしゃ","category":"歴史","summary":"出雲の神社。建物やしめ縄の形と地域の歴史を調べよう。","sourcePath":"spot/937/"},
  {"id":"okayama","name":"後楽園","reading":"こうらくえん","category":"歴史","summary":"岡山の庭園。池や草木がどのように配置されているか調べよう。","sourcePath":"spot/916/"},
  {"id":"hiroshima","name":"広島平和記念式典","reading":"ひろしまへいわきねんしきてん","category":"平和学習","summary":"平和について考える大切な式典。戦争の歴史や平和への願いを学ぼう。","sourcePath":"destinations/chugoku/"},
  {"id":"yamaguchi","name":"秋吉台","reading":"あきよしだい","category":"自然","summary":"石灰岩が見られる台地。雨水と岩石が地形を変える仕組みを調べよう。","sourcePath":"spot/1979/"},
  {"id":"tokushima","name":"阿波おどり","reading":"あわおどり","category":"祭り","summary":"徳島に伝わる踊り。音楽や踊りでつながる地域の文化を考えよう。","sourcePath":"destinations/shikoku/"},
  {"id":"kagawa","name":"栗林公園","reading":"りつりんこうえん","category":"歴史","summary":"高松の庭園。池や築山の工夫を観察しよう。","sourcePath":"spot/833/"},
  {"id":"ehime","name":"道後温泉","reading":"どうごおんせん","category":"まち","summary":"松山にある温泉地。温泉と町の歴史のつながりを調べよう。","sourcePath":"destinations/shikoku/"},
  {"id":"kochi","name":"高知城","reading":"こうちじょう","category":"歴史","summary":"高知にある城。城を中心とした町の歴史を調べよう。","sourcePath":"destinations/shikoku/"},
  {"id":"fukuoka","name":"博多祇園山笠","reading":"はかたぎおんやまかさ","category":"祭り","summary":"博多に伝わる祭り。地域の人々が受け継ぐ行事を調べよう。","sourcePath":"destinations/kyushu/"},
  {"id":"saga","name":"有田・伊万里","reading":"ありた・いまり","category":"産業","summary":"陶磁器の産地。焼き物づくりと地域の歴史を調べよう。","sourcePath":"destinations/kyushu/saga/arita-and-imari-area/"},
  {"id":"nagasaki","name":"長崎くんち","reading":"ながさきくんち","category":"祭り","summary":"長崎の祭り。港町の文化や地域の行事を調べよう。","sourcePath":"destinations/kyushu/"},
  {"id":"kumamoto","name":"熊本城","reading":"くまもとじょう","category":"歴史","summary":"熊本にある城。石垣や城と町のつながりを調べよう。","sourcePath":"destinations/kyushu/"},
  {"id":"oita","name":"別府温泉","reading":"べっぷおんせん","category":"自然","summary":"温泉がある地域。地下の熱と温泉、町のくらしを考えよう。","sourcePath":"destinations/kyushu/"},
  {"id":"miyazaki","name":"高千穂峡","reading":"たかちほきょう","category":"自然","summary":"溶岩が冷えてできた柱状の岩が見られる峡谷。火山と川の働きを考えよう。","sourcePath":"spot/615/"},
  {"id":"kagoshima","name":"屋久島","reading":"やくしま","category":"自然","summary":"鹿児島県の島。山と森林、雨の多い環境を調べよう。","sourcePath":"destinations/kyushu/"},
  {"id":"okinawa","name":"首里城","reading":"しゅりじょう","category":"歴史","summary":"琉球王国の歴史を伝える城跡と建物。建築や地域の文化を調べよう。","sourcePath":"spot/574/"}
] as const;
// Craft labels are original learning categories, not an official industry classification.
// Each item is one example of its prefecture, never a claim of exclusive production.
const GUNMA_FOOD_URL = "https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/32_1_gunma.html";
const GUNMA_CRAFT_URL = "https://www.city.isesaki.lg.jp/soshiki/keizai/shoko/syoukousinkou/8043.html";
const GUNMA_PLACE_URL = "https://www.city.kiryu.lg.jp/kankou/event/1025571.html";
export const craftRecords: readonly JourneyRecord[] = craftRows.map(r=>({
  id:"craft-"+r.id, prefectureId:r.id, kind:"craft", name:r.name, reading:r.reading, category:r.category,
  summary:r.id==="gunma"?"先に色をつけた絹糸を織り、かすり模様を表す織物。糸を染める工夫や多くの工程を調べよう。":"国指定の伝統的工芸品の例。材料・使い方・作る人の工夫を調べよう。",
  sourceUrl:r.id==="gunma"?GUNMA_CRAFT_URL:CRAFT_SOURCE.url, sourceTitle:r.id==="gunma"?"伊勢崎市 伊勢崎市の伝統産業・伝統工芸":CRAFT_SOURCE.title, checkedAt:CRAFT_SOURCE.checkedAt
}));
export const placeRecords: readonly JourneyRecord[] = placeRows.map(r=>{
  const existing=r.sourcePath==="local:land-biwa"?atlasTopics.find(t=>t.id==="land-biwa")?.source:undefined;
  return {id:"place-"+r.id,prefectureId:r.id,kind:"place",name:r.name,reading:r.reading,category:r.category,summary:r.summary,
    sourceUrl:r.id==="gunma"?GUNMA_PLACE_URL:existing?.url??("https://www.japan.travel/en/"+r.sourcePath), sourceTitle:r.id==="gunma"?"桐生市 第63回桐生八木節まつり（2026年開催記録）":existing?.title??PLACE_SOURCE.title, checkedAt:existing?.checkedAt??PLACE_SOURCE.checkedAt};
});
const FOOD_EDITORIAL: Record<string,{summary:string;sourceUrl:string;sourceTitle:string}> = {
  hokkaido:{summary:"石狩地方で伝えられてきた鍋料理。サケとキャベツ、大根などを味噌仕立てで煮込みます。川や海の漁業と食文化の関係を調べよう。",sourceUrl:"https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/ishikarinabe_hokkaido.html",sourceTitle:"農林水産省 うちの郷土料理 石狩鍋"},
  gunma:{summary:"幅広の小麦麺を季節の野菜やきのこと煮込む料理。地域の小麦づくりと粉食文化のつながりを考えよう。家庭によって具材や味付けは異なります。",sourceUrl:GUNMA_FOOD_URL,sourceTitle:"農林水産省 うちの郷土料理 おきりこみ／おっきりこみ"},
  tokyo:{summary:"江東区の深川に伝わる、アサリと米を使う料理。味噌仕立ての汁をご飯にかけるものと、具を米と合わせる炊き込みのものがあります。昔の漁師のくらしと東京湾の関係を調べよう。",sourceUrl:"https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/34_1_tokyo.html",sourceTitle:"農林水産省 うちの郷土料理 深川めし／深川丼"},
  chiba:{summary:"房総に伝わる太巻き祭りずしは、すし飯や海苔、卵などを組み合わせ、切り口に花などの絵柄を表す料理。祝いごとや地域の行事で親しまれてきました。",sourceUrl:"https://www.maff.go.jp/j/syokuiku/kodomo_navi/cuisine/cuisine2_5.html",sourceTitle:"農林水産省 子どもの食育 太巻き祭りずし"}
};
export const foodRecords: readonly JourneyRecord[] = regionalStudy.map(r=>({
  id:"food-"+r.id,prefectureId:r.id,kind:"food",name:r.food,reading:r.reading,category:"郷土食",
  summary:FOOD_EDITORIAL[r.id]?.summary??"地域の食文化の例。ほかの地域にも同じ料理があることがあります。",
  sourceUrl:FOOD_EDITORIAL[r.id]?.sourceUrl??"https://www.maff.go.jp/j/shokusan/gaisyoku/attach/pdf/inbound30-16.pdf",sourceTitle:FOOD_EDITORIAL[r.id]?.sourceTitle??"農林水産省補助事業 インバウンド対応ガイドブック（2018）日本の郷土食",checkedAt:"2026-12-07"
}));
export const journeyRecords: readonly JourneyRecord[] = [...foodRecords,...craftRecords,...placeRecords];
export const journeyById = new Map(journeyRecords.map(r=>[r.id,r]));
export function journeyRecord(kind:JourneyKind,prefectureId:string){return journeyById.get(kind+"-"+prefectureId);}
