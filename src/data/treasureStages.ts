export const script = {
  "2": {
    "question": "地図のマークは、何のため？",
    "choices": [
      "かざり",
      "そこにある物を知らせる",
      "まちがいさがし"
    ],
    "correct": 1,
    "badge": "マークだけで けしきが分かる！",
    "meaning": "地図記号が分かると、行ったことのない場所のようすも分かる。",
    "why": [
      "地図には、建物や畑などを小さく表す『地図記号』がある。",
      "形は、その物のとくちょうをもとに作られている。",
      "記号をたどると、まちや自然のようすが浮かんでくる。"
    ],
    "outside": "学校のまわりの地図を見て、地図記号の場所を実際に歩いて確かめよう。"
  },
  "3": {
    "question": "地図の上のほうは、ふつう どの方位？",
    "choices": [
      "北",
      "南",
      "東"
    ],
    "correct": 0,
    "badge": "北と東のあいだは『北東』！",
    "meaning": "北をきめると、8つの向きで場所をぴったり伝えられる。",
    "why": [
      "北・南・東・西の4つで、大まかな向きが分かる。",
      "そのあいだの『北東』などを使うと、ななめの向きも表せる。",
      "方位じしんのマークがない地図は、上が北になっている。"
    ],
    "outside": "教室のまどが、東西南北のどちらを向いているか確かめよう。"
  },
  "4": {
    "question": "2万5千分の1 と 5万分の1、同じ1cmで じっさいに長いのは？",
    "choices": [
      "2万5千分の1",
      "5万分の1",
      "どちらも同じ"
    ],
    "correct": 1,
    "badge": "同じ1cmなのに 250mと500m！",
    "meaning": "実際の距離を地図の上で縮めた割合が『縮尺』。",
    "why": [
      "2万5千分の1の地図では、1cmが じっさいの250m。",
      "5万分の1の地図では、1cmが じっさいの500mになる。",
      "数字が大きいほど、せまい紙に もっと広い場所を縮めてかいている。"
    ],
    "outside": "地図ちょうの1cmが、じっさいに何mか、下の目もりで調べてみよう。"
  }
} as const;

export type Stage = 2 | 3 | 4;
export const stops = [
  {name:"郵便局", x:1,y:4},
  {name:"学校", x:1,y:2},
  {name:"果樹園", x:3,y:2},
  {name:"神社", x:3,y:0},
] as const;
export const station = {2:{x:0,y:4},3:{x:1,y:3},4:{x:0,y:2}};
export const route = ["東","北西"] as const;
export const scales = [25000,50000] as const;
export type Scale = typeof scales[number];
export const lengths = [1,2,4] as const;
export const scaleNames = {25000:"2万5千分の1（くわしい地図）",50000:"5万分の1（ひろい地図）"};
export const memo = {2:"宝のメモ",3:"駅から 東へ → つぎに 北西へ",4:"駅から 東へ 500m"};
export const twice = "2倍ちがう！";

// 教材台帳 E。各座標は県SVG上の地域を表す模式図で、個別の農場ではない。
export const industries = [
  {id:"hokkaido", area:"十勝平野", terrain:"川と広い平野", work:"酪農", product:"十勝のチーズ", x:884, y:140, radius:19},
  {id:"gunma", area:"嬬恋村", terrain:"山とすずしい高原", work:"高原の畑", product:"夏秋キャベツ", x:689, y:408, radius:4.5}
] as const;
export type IndustryId = typeof industries[number]["id"];
export const layerScript = {
  correct:1,
  question:"お米作りがさかんなのは、どんな地形？",
  choices:["高い山のてっぺん","大きな川と広い平野","岩だらけの海岸"],
  badge:"地形と仕事が ピタッと重なった！",
  meaning:"山や川、海などの地形と、その土地の産業は深くつながっている。",
  why:["大きな川と広い平野があると、水を使いやすくお米作りがさかん。","山の斜面や高地では、日当たりやすずしさを生かした果物や野菜が育つ。","海の近くの港は、物を運びやすく工場や漁業が集まりやすい。"],
  outside:"スーパーで野菜や魚の産地を見て、どんな地形の県か地図で調べよう。"
};
