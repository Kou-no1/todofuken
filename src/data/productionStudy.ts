import {prefectures,prefectureById} from "./prefectures";
// Source values are the published rounded numbers, not an estimate of current production.
export const INDUSTRY_SOURCE={title:"総務省・経済産業省 2024年経済構造実態調査 製造業事業所調査 結果の概要 第5表",url:"https://www.meti.go.jp/statistics/tyo/kkj/pdf/seizo_gaikyo2024.pdf#page=16",corrections:"https://www.meti.go.jp/statistics/tyo/kkj/seizo_result.html",shipYear:2023,countYear:2024,checkedAt:"2026-12-08",nationalShipments:3732388,nationalWorkers:7734473,nationalSites:222200} as const;
export const GI_SOURCE={title:"農林水産省 地理的表示（GI）登録産品一覧（2026年7月10日現在）",url:"https://www.maff.go.jp/j/shokusan/gi_act/register/",checkedAt:"2026-12-08"} as const;
const localSources:Record<string,{title:string;url:string}> = {
 saitama:{title:"埼玉県 埼玉農産物ポータルサイト ねぎ",url:"https://www.pref.saitama.lg.jp/saitama-wassyoi/know/recommend/item/yasai01.html"},
 chiba:{title:"千葉県 旬鮮図鑑 落花生",url:"https://www.pref.chiba.lg.jp/ryuhan/pbmgm/zukan/kome/rakkase.html"},
 kanagawa:{title:"神奈川県 三浦半島観光情報 名産",url:"https://www.pref.kanagawa.jp/docs/d2t/kanko/specialproduct.html"}
};
export type ProductionRecord={id:string;name:string;reading:string;kind:string;gi:number;shipments:number;workers:number;sites:number};
export const productionStudy:readonly ProductionRecord[]=[
 {"id":"hokkaido","name":"夕張メロン","reading":"ゆうばりめろん","kind":"果実","gi":4,"shipments":67747,"workers":165503,"sites":6397},
 {"id":"aomori","name":"あおもりカシス","reading":"あおもりかしす","kind":"果実","gi":1,"shipments":17163,"workers":55565,"sites":1489},
 {"id":"iwate","name":"前沢牛","reading":"まえさわぎゅう","kind":"畜産","gi":28,"shipments":31247,"workers":86083,"sites":2114},
 {"id":"miyagi","name":"みやぎサーモン","reading":"みやぎさーもん","kind":"水産","gi":31,"shipments":54693,"workers":114979,"sites":3102},
 {"id":"akita","name":"いぶりがっこ","reading":"いぶりがっこ","kind":"加工食品","gi":79,"shipments":15636,"workers":61333,"sites":1766},
 {"id":"yamagata","name":"東根さくらんぼ","reading":"ひがしねさくらんぼ","kind":"果実","gi":30,"shipments":33555,"workers":97681,"sites":2700},
 {"id":"fukushima","name":"南郷トマト","reading":"なんごうとまと","kind":"野菜","gi":63,"shipments":56554,"workers":152760,"sites":3894},
 {"id":"ibaraki","name":"江戸崎かぼちゃ","reading":"えどさきかぼちゃ","kind":"野菜","gi":6,"shipments":150067,"workers":275558,"sites":5689},
 {"id":"tochigi","name":"新里ねぎ","reading":"にっさとねぎ","kind":"野菜","gi":35,"shipments":98895,"workers":197935,"sites":4857},
 {"id":"gunma","name":"高山きゅうり","reading":"たかやまきゅうり","kind":"野菜","gi":163,"shipments":101485,"workers":218386,"sites":5696},
 {"id":"saitama","name":"深谷ねぎ","reading":"ふかやねぎ","kind":"野菜","gi":0,"shipments":153297,"workers":385901,"sites":13159},
 {"id":"chiba","name":"落花生","reading":"らっかせい","kind":"豆・穀物","gi":0,"shipments":152932,"workers":211434,"sites":5921},
 {"id":"tokyo","name":"東京しゃも","reading":"とうきょうしゃも","kind":"畜産","gi":77,"shipments":85527,"workers":265946,"sites":15297},
 {"id":"kanagawa","name":"三浦のだいこん","reading":"みうらのだいこん","kind":"野菜","gi":0,"shipments":184795,"workers":361006,"sites":9856},
 {"id":"niigata","name":"くろさき茶豆","reading":"くろさきちゃまめ","kind":"野菜","gi":29,"shipments":54667,"workers":178649,"sites":5767},
 {"id":"toyama","name":"入善ジャンボ西瓜","reading":"にゅうぜんじゃんぼすいか","kind":"野菜","gi":53,"shipments":41338,"workers":122482,"sites":2931},
 {"id":"ishikawa","name":"加賀れんこん","reading":"かがれんこん","kind":"野菜","gi":178,"shipments":32064,"workers":98620,"sites":3187},
 {"id":"fukui","name":"越前がに","reading":"えちぜんがに","kind":"水産","gi":69,"shipments":26497,"workers":75549,"sites":2553},
 {"id":"yamanashi","name":"あけぼの大豆","reading":"あけぼのだいず","kind":"豆・穀物","gi":119,"shipments":27194,"workers":72692,"sites":2109},
 {"id":"nagano","name":"市田柿","reading":"いちだがき","kind":"加工食品","gi":13,"shipments":70088,"workers":205903,"sites":6128},
 {"id":"gifu","name":"飛騨牛","reading":"ひだぎゅう","kind":"畜産","gi":126,"shipments":67202,"workers":206982,"sites":6488},
 {"id":"shizuoka","name":"浜名湖うなぎ","reading":"はまなこうなぎ","kind":"水産","gi":177,"shipments":197732,"workers":408750,"sites":10530},
 {"id":"aichi","name":"八丁味噌","reading":"はっちょうみそ","kind":"加工食品","gi":49,"shipments":580218,"workers":845283,"sites":18414},
 {"id":"mie","name":"特産松阪牛","reading":"とくさんまつさかうし","kind":"畜産","gi":25,"shipments":123114,"workers":205046,"sites":3857},
 {"id":"shiga","name":"近江牛","reading":"おうみぎゅう","kind":"畜産","gi":56,"shipments":91794,"workers":172367,"sites":3107},
 {"id":"kyoto","name":"万願寺甘とう","reading":"まんがんじあまとう","kind":"野菜","gi":37,"shipments":64600,"workers":148062,"sites":5297},
 {"id":"osaka","name":"泉州水なす","reading":"せんしゅうみずなす","kind":"野菜","gi":161,"shipments":193430,"workers":446661,"sites":18481},
 {"id":"hyogo","name":"揖保乃糸","reading":"いぼのいと","kind":"加工食品","gi":154,"shipments":184617,"workers":364089,"sites":8572},
 {"id":"nara","name":"三輪素麺","reading":"みわそうめん","kind":"加工食品","gi":12,"shipments":20227,"workers":60748,"sites":1880},
 {"id":"wakayama","name":"あら川の桃","reading":"あらかわのもも","kind":"果実","gi":133,"shipments":28915,"workers":52520,"sites":1747},
 {"id":"tottori","name":"鳥取砂丘らっきょう","reading":"とっとりさきゅうらっきょう","kind":"野菜","gi":11,"shipments":8867,"workers":31098,"sites":854},
 {"id":"shimane","name":"宍道湖産ヤマトシジミ","reading":"しんじこさんやまとしじみ","kind":"水産","gi":171,"shipments":13838,"workers":42265,"sites":1206},
 {"id":"okayama","name":"連島ごぼう","reading":"つらじまごぼう","kind":"野菜","gi":24,"shipments":96040,"workers":149176,"sites":3921},
 {"id":"hiroshima","name":"福山のくわい","reading":"ふくやまのくわい","kind":"野菜","gi":97,"shipments":114765,"workers":214305,"sites":5871},
 {"id":"yamaguchi","name":"美東ごぼう","reading":"みとうごぼう","kind":"野菜","gi":40,"shipments":77818,"workers":97787,"sites":1983},
 {"id":"tokushima","name":"徳島すだち","reading":"とくしますだち","kind":"果実","gi":129,"shipments":23337,"workers":48337,"sites":1294},
 {"id":"kagawa","name":"香川小原紅早生みかん","reading":"かがわおばらべにわせみかん","kind":"果実","gi":54,"shipments":30808,"workers":72409,"sites":2354},
 {"id":"ehime","name":"伊予生糸","reading":"いよきいと","kind":"その他","gi":10,"shipments":55931,"workers":81639,"sites":2592},
 {"id":"kochi","name":"物部ゆず","reading":"ものべゆず","kind":"果実","gi":96,"shipments":6540,"workers":23543,"sites":1091},
 {"id":"fukuoka","name":"八女伝統本玉露","reading":"やめでんとうほんぎょくろ","kind":"茶","gi":5,"shipments":116167,"workers":229749,"sites":6022},
 {"id":"saga","name":"女山大根","reading":"おんなやまだいこん","kind":"野菜","gi":121,"shipments":23192,"workers":63554,"sites":1436},
 {"id":"nagasaki","name":"対州そば","reading":"たいしゅうそば","kind":"豆・穀物","gi":61,"shipments":18517,"workers":54902,"sites":1646},
 {"id":"kumamoto","name":"くまもと塩トマト","reading":"くまもとしおとまと","kind":"野菜","gi":111,"shipments":34863,"workers":93807,"sites":2235},
 {"id":"oita","name":"くにさき七島藺表","reading":"くにさきしちとういおもて","kind":"その他","gi":22,"shipments":56838,"workers":65749,"sites":1664},
 {"id":"miyazaki","name":"宮崎牛","reading":"みやざきぎゅう","kind":"畜産","gi":55,"shipments":18365,"workers":55059,"sites":1533},
 {"id":"kagoshima","name":"種子島安納いも","reading":"たねがしまあんのういも","kind":"野菜","gi":115,"shipments":24150,"workers":72938,"sites":2533},
 {"id":"okinawa","name":"沖縄黒糖","reading":"おきなわこくとう","kind":"加工食品","gi":172,"shipments":5067,"workers":23683,"sites":980}
];
export const productionById=new Map(productionStudy.map(r=>[r.id,r]));
export const industryExamples:readonly {id:string;name:string;reading:string;area:string;summary:string;url:string;title:string}[]=[
 {"id":"gunma","name":"自動車・部品（太田）","reading":"じどうしゃ・ぶひん","area":"太田市","summary":"自動車の組み立てや部品加工を担う会社がある。完成品と部品をつくる会社のつながりを調べよう。","url":"https://www.ota-iparks.jp/tour_info/tour.html","title":"ものづくりのまち太田市 企業一覧"},
 {"id":"aichi","name":"自動車（豊田）","reading":"じどうしゃ","area":"豊田市など","summary":"自動車メーカーとさまざまな部品メーカーが集まる。多くの企業の分業によって製造が支えられる。","url":"https://www.pref.aichi.jp/soshiki/kigyo-jisedai/jigyougaiyou.html","title":"愛知県 豊田貞宝次世代産業地区用地造成事業"},
 {"id":"shizuoka","name":"楽器（浜松）","reading":"がっき","area":"浜松市","summary":"ピアノや管楽器、電子楽器などがつくられている。音を生み出す仕組みや楽器の材料を調べよう。","url":"https://www.city.hamamatsu.shizuoka.jp/sangyoshinko/bike-furusato/index.html","title":"浜松市 浜松ものづくり産業の歴史"},
 {"id":"fukui","name":"眼鏡枠（鯖江）","reading":"めがねわく","area":"鯖江市など","summary":"眼鏡の枠をつくる産業がある。使いやすさや強さ、加工技術の工夫を調べよう。","url":"https://www.pref.fukui.lg.jp/doc/about/industry.html","title":"福井県 福井県の産業"},
 {"id":"hiroshima","name":"自動車関連製品（広島）","reading":"じどうしゃかんれんせいひん","area":"広島市など","summary":"自動車関連産業は広島市の主要な産業の一つ。部品をつくる会社と組み立て工場の関係を調べよう。","url":"https://www.city.hiroshima.lg.jp/business/sangyo/1021496/1039158/index.html","title":"広島市 地域産業振興課の取組"},
 {"id":"ehime","name":"タオル（今治）","reading":"たおる","area":"今治市","summary":"今治にはタオル工業の歴史がある。糸を織り、吸水性などを工夫した製品に仕上げる仕事を調べよう。","url":"https://www.city.imabari.ehime.jp/sangyou/jibasan/","title":"今治市 今治の地場産業"}
];
export const industryExampleById=new Map(industryExamples.map(r=>[r.id,r]));
export function specialtySource(id:string){return localSources[id]??GI_SOURCE;}
export type IndustryMetric="shipments"|"workers"|"sites";
export const industryMetrics=[
 {id:"shipments",label:"製造品出荷額等",year:2023,unit:"億円",national:INDUSTRY_SOURCE.nationalShipments},
 {id:"workers",label:"従業者数",year:2024,unit:"人",national:INDUSTRY_SOURCE.nationalWorkers},
 {id:"sites",label:"事業所数",year:2024,unit:"か所",national:INDUSTRY_SOURCE.nationalSites}
] as const;
export function formatIndustry(value:number,metric:IndustryMetric){
 return value.toLocaleString("ja-JP")+(industryMetrics.find(m=>m.id===metric)?.unit??"");
}
export function industryRanking(metric:IndustryMetric,region="all"){
 return [...productionStudy].filter(r=>region==="all"||prefectureById.get(r.id)?.regionId===region).sort((a,b)=>b[metric]-a[metric]||prefectures.findIndex(p=>p.id===a.id)-prefectures.findIndex(p=>p.id===b.id));
}
export function industryRank(id:string,metric:IndustryMetric){
 const record=productionById.get(id);return record?1+productionStudy.filter(r=>r[metric]>record[metric]).length:undefined;
}
export function industryBand(value:number,metric:IndustryMetric){
 const max=Math.max(...productionStudy.map(r=>r[metric]));
 return Math.min(4,Math.floor(value/max*5));
}
