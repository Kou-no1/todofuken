import type {GeoCategory} from "./geographyQuestions";
import type {MapFeatureKind} from "./landIndustryMap";
import type {CapitalMapKind} from "../utils/capitalMapMission";
export const ROUTE_CURRICULUM={
 elementary:{title:"文部科学省 小学校学習指導要領（平成29年告示）解説 社会編",url:"https://www.mext.go.jp/content/20230308-mxt_kyoiku02-100002607_003.pdf",checkedAt:"2026-12-09"},
 junior:{title:"文部科学省 中学校学習指導要領（平成29年告示）解説 社会編",url:"https://www.mext.go.jp/content/20240919-mxt_kyoiku01-100002608.pdf",checkedAt:"2026-12-09"}
} as const;
export type AtlasLaunchOptions={geoCategory?:GeoCategory|"all";geoCount?:10|30|50;industryTab?:"specialty"|"industry"|"food";foodPrefectureId?:string;featureKind?:MapFeatureKind;capitalMode?:"study"|CapitalMapKind};
export type RouteAtlasView="atlas"|"capital-map"|"compare"|"production"|"feature-map"|"landmarks"|"food"|"gallery"|"geography-test"|"learning"|"song";
export type RouteTarget={kind:"atlas";view:RouteAtlasView;options?:AtlasLaunchOptions}|{kind:"region-learn"|"daily"|"handwriting"};
export const gradeBands=[
 {id:"intro",label:"小3まで",short:"地図に親しむ",description:"形・絵から知る入門",marker:"地"},
 {id:"g4",label:"小4",short:"47都道府県",description:"県の名前・位置・特色",marker:"4"},
 {id:"g5",label:"小5",short:"国土と産業",description:"山・川・農業・工業",marker:"5"},
 {id:"g6",label:"小6",short:"歴史と地域",description:"地理の復習・歴史の手がかり",marker:"6"},
 {id:"advanced",label:"中学・発展",short:"日本地理を深める",description:"比較・探究・受験の復習",marker:"探"}
] as const;
export type GradeBand=typeof gradeBands[number]["id"];
export type RouteUnit={id:string;grade:GradeBand;unitTitle:string;childTitle:string;goal:string;stage:"入門"|"基本"|"練習"|"探究"|"振り返り";alignment:"verified"|"recommended";curriculumRef:string;source:"elementary"|"junior";visual:"map"|"puzzle"|"capital"|"bars"|"quiz"|"writing"|"art-food"|"art-melon"|"art-landmark"|"terrain";target:RouteTarget;progress:"atlas"|"puzzle"|"capital"|"journey"|"feature"|"geo"|"none"};
// "verified" means alignment to the stated curricular topic, not completion of the full unit.
export const routeUnits:readonly RouteUnit[]=[
 {id:"intro-puzzle",grade:"intro",unitTitle:"地図に親しむ",childTitle:"形を見て、地図にはめよう",goal:"地方を選び、県の形と場所を見つける。",stage:"入門",alignment:"recommended",curriculumRef:"小3までの地図入門・任意の先取り",source:"elementary",visual:"puzzle",target:{kind:"region-learn"},progress:"puzzle"},
 {id:"intro-atlas",grade:"intro",unitTitle:"日本地図をひらく",childTitle:"知っている県をさがそう",goal:"地図と県名を結びつけ、自分の気になる県を調べる。",stage:"基本",alignment:"recommended",curriculumRef:"地図に親しむ発展的な活動",source:"elementary",visual:"map",target:{kind:"atlas",view:"atlas"},progress:"atlas"},
 {id:"intro-food",grade:"intro",unitTitle:"地域の食とくらし",childTitle:"日本のおいしいものを見つけよう",goal:"料理や工芸の絵と説明から、地域ごとの違いに気付く。",stage:"探究",alignment:"recommended",curriculumRef:"身近な地域・生産の学習に関連する入門",source:"elementary",visual:"art-food",target:{kind:"atlas",view:"gallery"},progress:"none"},
 {id:"g4-puzzle",grade:"g4",unitTitle:"47都道府県の名称と位置",childTitle:"地方ごとに47県をおぼえよう",goal:"ガイド付きパズルで県の形と位置を確認する。",stage:"基本",alignment:"verified",curriculumRef:"第4学年 内容(1) 県の様子・名称と位置",source:"elementary",visual:"puzzle",target:{kind:"region-learn"},progress:"puzzle"},
 {id:"g4-atlas",grade:"g4",unitTitle:"自分たちの県と都道府県",childTitle:"県の名前・場所・特色を調べよう",goal:"日本地図上の位置と、地形・産業・文化の例を結びつける。",stage:"基本",alignment:"verified",curriculumRef:"第4学年 内容(1) 自分たちの県の様子",source:"elementary",visual:"map",target:{kind:"atlas",view:"atlas"},progress:"atlas"},
 {id:"g4-capital",grade:"g4",unitTitle:"県庁所在地・主な都市",childTitle:"県庁のある場所を見つけよう",goal:"県名と主な都市の位置を地図で結びつける。47所在地の暗記は補助学習。",stage:"練習",alignment:"recommended",curriculumRef:"第4学年 内容(1) 主な都市の位置に関連",source:"elementary",visual:"capital",target:{kind:"atlas",view:"capital-map",options:{capitalMode:"study"}},progress:"capital"},
 {id:"g4-writing",grade:"g4",unitTitle:"都道府県名の漢字",childTitle:"県名の漢字をなぞろう",goal:"県名の表記に慣れる。紙の白地図にも書いてみよう。",stage:"練習",alignment:"recommended",curriculumRef:"第4学年 名称と位置・国語科との関連",source:"elementary",visual:"writing",target:{kind:"handwriting"},progress:"none"},
 {id:"g4-landmarks",grade:"g4",unitTitle:"特色ある地域の様子",childTitle:"名所から県のくらしを調べよう",goal:"自然・歴史・産業の題材を選んで、地域の特色を説明する。",stage:"探究",alignment:"verified",curriculumRef:"第4学年 内容(5) 県内の特色ある地域に関連",source:"elementary",visual:"art-landmark",target:{kind:"atlas",view:"landmarks"},progress:"none"},
 {id:"g4-check",grade:"g4",unitTitle:"名称と位置の振り返り",childTitle:"県の形を10問で確かめよう",goal:"県の形から名前を選び、間違えた問題を復習する。",stage:"振り返り",alignment:"verified",curriculumRef:"第4学年 内容(1) 名称・位置の補助練習",source:"elementary",visual:"quiz",target:{kind:"atlas",view:"geography-test",options:{geoCategory:"shape",geoCount:10}},progress:"geo"},
 {id:"g5-terrain",grade:"g5",unitTitle:"国土の地形とくらし",childTitle:"山・川・平野の位置を見よう",goal:"代表地点を地図で確かめ、地形とくらしの関係を考える。",stage:"基本",alignment:"verified",curriculumRef:"第5学年 内容(1) 国土の地形・自然環境",source:"elementary",visual:"terrain",target:{kind:"atlas",view:"feature-map",options:{featureKind:"mountain"}},progress:"feature"},
 {id:"g5-specialty",grade:"g5",unitTitle:"食料生産と地域の特色",childTitle:"特産品を絵と地図で調べよう",goal:"県の産品を調べ、自然条件や仕事との関係を考える。",stage:"基本",alignment:"verified",curriculumRef:"第5学年 内容(2) 農業・水産業の食料生産に関連",source:"elementary",visual:"art-melon",target:{kind:"atlas",view:"production",options:{industryTab:"specialty"}},progress:"none"},
 {id:"g5-agriculture",grade:"g5",unitTitle:"農業の地域差",childTitle:"2つの県の農業をくらべよう",goal:"農業産出額のグラフを読み、地域による違いの理由を考える。",stage:"練習",alignment:"verified",curriculumRef:"第5学年 内容(2) 食料生産・生産の分布",source:"elementary",visual:"bars",target:{kind:"atlas",view:"compare"},progress:"none"},
 {id:"g5-industry",grade:"g5",unitTitle:"日本の工業生産",childTitle:"工業がさかんな県を見つけよう",goal:"出荷額・従業者数・事業所数を比較し、工業の分布を読み取る。",stage:"練習",alignment:"verified",curriculumRef:"第5学年 内容(3) 工業生産・盛んな地域",source:"elementary",visual:"bars",target:{kind:"atlas",view:"production",options:{industryTab:"industry"}},progress:"none"},
 {id:"g5-industrial-map",grade:"g5",unitTitle:"工業の盛んな地域",childTitle:"工業地帯・工業地域を地図で覚えよう",goal:"工業集積の代表地点と港・交通・地形の関係を調べる。",stage:"探究",alignment:"verified",curriculumRef:"第5学年 内容(3) 工業の盛んな地域の分布",source:"elementary",visual:"terrain",target:{kind:"atlas",view:"feature-map",options:{featureKind:"industry"}},progress:"feature"},
 {id:"g5-check",grade:"g5",unitTitle:"産業学習の振り返り",childTitle:"工業の問題に10問挑戦しよう",goal:"統計の読み取りや工業製品の問題を確かめる。",stage:"振り返り",alignment:"verified",curriculumRef:"第5学年 内容(3) 工業生産の補助練習",source:"elementary",visual:"quiz",target:{kind:"atlas",view:"geography-test",options:{geoCategory:"industry",geoCount:10}},progress:"geo"},
 {id:"g6-history",grade:"g6",unitTitle:"歴史を学ぶ場所",childTitle:"歴史に出てくる名所を調べよう",goal:"城・寺社・産業遺産の所在地と文化の特色を地図で確認する。",stage:"探究",alignment:"recommended",curriculumRef:"第6学年 歴史学習と地図の活用に関連",source:"elementary",visual:"art-landmark",target:{kind:"atlas",view:"landmarks"},progress:"none"},
 {id:"g6-atlas",grade:"g6",unitTitle:"小学校地理の復習",childTitle:"47県の地図をもう一度見よう",goal:"各県の位置・名称・特色を地図で確認し直す。",stage:"練習",alignment:"recommended",curriculumRef:"小学校卒業までの名称・位置の定着に向けた復習",source:"elementary",visual:"map",target:{kind:"atlas",view:"atlas"},progress:"atlas"},
 {id:"g6-check",grade:"g6",unitTitle:"小学校地理の総復習",childTitle:"いろいろな地理問題に挑戦しよう",goal:"名称・産業・地形・文化の理解を確かめ、解説を読む。",stage:"振り返り",alignment:"recommended",curriculumRef:"学年横断の復習・発展（中学受験全範囲ではない）",source:"elementary",visual:"quiz",target:{kind:"atlas",view:"geography-test",options:{geoCategory:"all",geoCount:30}},progress:"geo"},
 {id:"advanced-terrain",grade:"advanced",unitTitle:"日本の地域的特色",childTitle:"地形と工業の位置を結びつけよう",goal:"地形・工業集積の代表地点を調べ、地域差を考える。",stage:"基本",alignment:"verified",curriculumRef:"中学校地理的分野 C(2) 日本の地域的特色と地域区分",source:"junior",visual:"terrain",target:{kind:"atlas",view:"feature-map"},progress:"feature"},
 {id:"advanced-industry",grade:"advanced",unitTitle:"資源・エネルギーと産業",childTitle:"地域の工業統計を読み取ろう",goal:"異なる指標の意味を区別し、2県の特色を説明する。",stage:"探究",alignment:"verified",curriculumRef:"中学校地理的分野 C(2) ③ 資源・エネルギーと産業に関連",source:"junior",visual:"bars",target:{kind:"atlas",view:"production",options:{industryTab:"industry"}},progress:"none"},
 {id:"advanced-landmarks",grade:"advanced",unitTitle:"日本の諸地域",childTitle:"地域文化と自然のつながりを考えよう",goal:"名所・文化の解説と問いから、地域の特色を自分の言葉で説明する。",stage:"探究",alignment:"recommended",curriculumRef:"中学校地理的分野 C(3) 日本の諸地域に関連する補助探究",source:"junior",visual:"art-landmark",target:{kind:"atlas",view:"landmarks"},progress:"none"},
 {id:"advanced-test",grade:"advanced",unitTitle:"総合地理・発展復習",childTitle:"地理の総合問題に50問挑戦",goal:"複数分野の問題を解き、間違えた分野を復習する。",stage:"振り返り",alignment:"recommended",curriculumRef:"日本地理の補助教材・受験に向けた復習（全範囲ではない）",source:"junior",visual:"quiz",target:{kind:"atlas",view:"geography-test",options:{geoCategory:"all",geoCount:50}},progress:"geo"},
 {id:"advanced-review",grade:"advanced",unitTitle:"自分の学習記録",childTitle:"苦手を見つけて学び直そう",goal:"未回答と誤答を区別し、前に学んだ分野を見直す。",stage:"振り返り",alignment:"recommended",curriculumRef:"自主学習・学び直し",source:"junior",visual:"quiz",target:{kind:"atlas",view:"learning"},progress:"none"}
];
export const routeUnitById=new Map(routeUnits.map(u=>[u.id,u]));
export const gradeById=new Map(gradeBands.map(g=>[g.id,g]));
export function unitsForGrade(grade:GradeBand){return routeUnits.filter(u=>u.grade===grade);}
