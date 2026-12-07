// Original learning text; no third-party photographs or artwork are bundled.
// Each topic describes an example, not an exhaustive distribution or statistical ranking.
export type AtlasCategory = "land" | "farming" | "industry";
export type AtlasTopic = {
  id: string;
  category: AtlasCategory;
  title: string;
  reading: string;
  prefectureIds: readonly string[];
  summary: string;
  question: string;
  choices: readonly string[];
  answerIndex: number;
  source: { title: string; url: string; checkedAt: string };
};

export const atlasCategories = [
  { id: "land", label: "地形", reading: "ちけい" },
  { id: "farming", label: "農業", reading: "のうぎょう" },
  { id: "industry", label: "工業", reading: "こうぎょう" }
] as const;

export const atlasTopics: readonly AtlasTopic[] = [
  {
    id: "land-fuji", category: "land", title: "富士山", reading: "ふじさん",
    prefectureIds: ["yamanashi", "shizuoka"],
    summary: "富士山は山梨県と静岡県にまたがる山です。標高は3,776m。県の境をこえて地形を見てみよう。",
    question: "富士山がまたがっている2つの県の組み合わせは？",
    choices: ["山梨県・静岡県", "青森県・岩手県", "群馬県・栃木県"], answerIndex: 0,
    source: { title: "静岡県公式ホームページ「富士山」", url: "https://www.pref.shizuoka.jp/kensei/information/myshizuoka/1040975/1011196.html", checkedAt: "2026-12-07" }
  },
  {
    id: "land-biwa", category: "land", title: "琵琶湖", reading: "びわこ",
    prefectureIds: ["shiga"],
    summary: "琵琶湖は滋賀県にある日本最大の湖です。近畿のくらしや産業にとって大切な水資源です。",
    question: "琵琶湖がある県はどこ？",
    choices: ["長野県", "滋賀県", "千葉県"], answerIndex: 1,
    source: { title: "滋賀県「琵琶湖の概要」", url: "https://www.pref.shiga.lg.jp/de51/2878.html", checkedAt: "2026-12-07" }
  },
  {
    id: "farm-apple", category: "farming", title: "りんごづくり", reading: "りんごづくり",
    prefectureIds: ["aomori"],
    summary: "青森県の津軽地方ではりんごが多く育てられています。平野のまわりのなだらかな斜面などにりんご園が広がります。",
    question: "津軽地方のりんごづくりを紹介した県は？",
    choices: ["高知県", "滋賀県", "青森県"], answerIndex: 2,
    source: { title: "青森県「農林水産業」子どもページ", url: "https://www.pref.aomori.lg.jp/kids/05_agriculture.html", checkedAt: "2026-12-07" }
  },
  {
    id: "farm-rice", category: "farming", title: "米づくり", reading: "こめづくり",
    prefectureIds: ["niigata"],
    summary: "新潟県では信濃川や阿賀野川の下流の農業地域などで米がつくられています。コシヒカリなど、いろいろな品種があります。",
    question: "信濃川や阿賀野川の下流に広がる米づくりの地域を、この図鑑ではどの県で紹介した？",
    choices: ["新潟県", "沖縄県", "香川県"], answerIndex: 0,
    source: { title: "新潟県「農産物集（米）」", url: "https://www.pref.niigata.lg.jp/sec/niigata_norin/1340830887741.html", checkedAt: "2026-12-07" }
  },
  {
    id: "industry-car", category: "industry", title: "自動車づくり", reading: "じどうしゃづくり",
    prefectureIds: ["aichi"],
    summary: "愛知県には自動車や部品をつくる企業が集まっています。たくさんの会社が関わり合ってものづくりを支えています。",
    question: "自動車とその部品をつくる企業の集まりを例にした県は？",
    choices: ["青森県", "愛知県", "滋賀県"], answerIndex: 1,
    source: { title: "愛知県「豊田貞宝次世代産業地区用地造成事業について」", url: "https://www.pref.aichi.jp/soshiki/kigyo-jisedai/jigyougaiyou.html", checkedAt: "2026-12-07" }
  }
];
