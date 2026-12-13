# 名所図鑑の生成イラスト制作計画 / Phase 5B

現行の画像は名所8/141、郷土食4、特産品2（計14題材28 WebP）。本ファイルは制作順の候補であり画像生成・承認・公開を表さない。まず既存画像がない43県に各1題材の参考画を加える方針。平和学習の代表例 place-hiroshima はゲーム用イラスト化しない。名所の追加題材の地理・文化は制作前に個別資料を確認し、景観を捏造しない。資料URLは既存台帳から転記した参照候補で、今回の到達・本文の再照合は未実施。

## 生成・登録の共通基準
1題材1原画。文字・ラベル・透かし・他の題材・架空の建物を入れない。図鑑用の写実的な教材イラスト、実景写真とは区別し、対象の全体形状と地域の特徴を主役にする。制作時に個別資料を参照し、生成後に建物・地形・道具・衣装などの誤りを確認。実寸とSHA-256を記録し原画は非公開保管。サムネイルと詳細のWebPだけを既存登録スクリプトで登録。候補・無料教育参考画・商用印刷の承認を区別する。未制作はテキストのまま。既存地図は地理データ描画を維持。

## 優先候補（43県）
|順|ID|題材|確認する資料候補|
|---:|---|---|---|
|1|landmark-iwate-jodogahama|浄土ヶ浜|[宮古市 浄土ヶ浜](https://www.city.miyako.iwate.jp/gyosei/soshiki/kanko/4/8/2/1/1154.html)|
|2|landmark-miyagi-matsushima|松島|[松島観光協会 日本三景 松島の魅力](https://www.matsushima-kanko.com/miryoku/index.php)|
|3|landmark-akita-kakunodate|角館の武家屋敷通り|[仙北市 角館の町並み](https://www.city.semboku.akita.jp/sightseeing/spot/07_matinami.html)|
|4|landmark-yamagata-yamadera|山寺・立石寺|[山形県公式観光情報サイト 山寺・宝珠山立石寺](https://yamagatakanko.com/attractions/detail_2352.html)|
|5|landmark-fukushima-ouchijuku|大内宿|[文化庁 日本遺産ポータル 下郷町大内宿](https://japan-heritage.bunka.go.jp/ja/culturalproperties/result/1715/)|
|6|landmark-ibaraki-tsukuba|筑波山|[観光いばらき 筑波山](https://www.ibarakiguide.jp/special/page001864.html)|
|7|landmark-tochigi-kegon|華厳滝|[日光市観光協会 華厳滝](https://www.nikko-kankou.org/spot/5)|
|8|landmark-chiba-inubosaki|犬吠埼灯台|[国土交通省 犬吠埼灯台](https://www.mlit.go.jp/sogoseisaku/region/infratourism/infralist/chiba/index03.html)|
|9|landmark-tokyo-tower|東京タワー|[東京タワー 施設案内](https://www.tokyotower.co.jp/guidance/)|
|10|landmark-kanagawa-ashinoko|芦ノ湖|[箱根町観光協会 芦ノ湖](https://www.hakone.or.jp/6317)|
|11|landmark-niigata-yahiko|彌彦神社|[彌彦神社 御由緒](https://yahiko-jinjya.or.jp/history/yuisyo/index.html)|
|12|landmark-toyama-kurobe|黒部ダム（富山）|[黒部ダム公式サイト 観光放水の案内](https://www.kurobe-dam.com/story/10056605_21753.html)|
|13|landmark-ishikawa-higashi|ひがし茶屋街|[石川県観光公式サイト ひがし茶屋街](https://www.hot-ishikawa.jp/spot/detail_6320.html)|
|14|landmark-fukui-dinosaur|福井県立恐竜博物館|[福井県立恐竜博物館 常設展示](https://www.dinosaur.pref.fukui.jp/exhibitions/)|
|15|landmark-yamanashi-shosenkyo|昇仙峡|[甲府市 御岳昇仙峡](https://www.city.kofu.lg.jp/k096/p005555.html)|
|16|landmark-nagano-matsumoto|松本城|[国宝松本城 公式観覧案内](https://www.matsumoto-castle.jp/info)|
|17|landmark-gifu-takayama|飛騨高山の古い町並|[岐阜県観光公式サイト 飛騨高山 古い町並](https://www.kankou-gifu.jp/spot/detail_1209.html)|
|18|landmark-shizuoka-hamamatsu|浜松城|[浜松市 浜松城跡](https://www.city.hamamatsu.shizuoka.jp/bunkazai/shitei/hamatsu/hamatsu/hamamatsujyo.html)|
|19|landmark-aichi-nagoya|名古屋城|[名古屋城公式 天守](https://www.nagoyajo.city.nagoya.jp/learn/construction/tenshu/)|
|20|landmark-mie-toba-shima|鳥羽・志摩の真珠養殖|[農林水産省 三重県 鳥羽・志摩地域](https://www.maff.go.jp/j/nousin/kantai/giahs_3_141.html)|
|21|landmark-shiga-hikone|彦根城|[彦根市 彦根城の観覧案内](https://www.city.hikone.lg.jp/kanko/rekishi/9/3_1/7607.html)|
|22|landmark-kyoto-kiyomizu|清水寺|[京都府観光連盟 清水寺](https://www.kyoto-kankou.or.jp/info_search/3469)|
|23|landmark-osaka-osakacastle|大阪城天守閣|[大阪城天守閣 公式](https://www.osakacastle.net/?lang=ja)|
|24|landmark-hyogo-akashi-bridge|明石海峡大橋|[JB本四高速 明石海峡大橋](https://www.jb-honshi.co.jp/corp_index/technology/introduction/introduction_akashi.html)|
|25|landmark-nara-todaiji|東大寺・大仏殿|[東大寺 大仏殿](https://www.todaiji.or.jp/information/daibutsuden/)|
|26|landmark-wakayama-koyasan|高野山|[高野山真言宗 総本山金剛峯寺 年表](https://www.koyasan.or.jp/shingonshu/history.html)|
|27|landmark-tottori-daisen|大山|[日本政府観光局 鳥取県ガイド（地域資料）](https://www.japan.travel/en/destinations/chugoku/tottori/)|
|28|landmark-shimane-iwami-ginzan|石見銀山|[日本政府観光局 島根県ガイド（地域資料）](https://www.japan.travel/en/destinations/chugoku/shimane/)|
|29|landmark-okayama-kurashiki|倉敷美観地区|[岡山県観光公式 倉敷美観地区](https://www.okayama-kanko.jp/fc/location/detail_12911.html)|
|30|landmark-hiroshima-itsukushima|厳島神社|[日本政府観光局 広島県ガイド（地域資料）](https://www.japan.travel/en/destinations/chugoku/hiroshima/)|
|31|landmark-yamaguchi-kintai|錦帯橋|[山口県観光公式 文化と町並み特集](https://yamaguchi-tourism.jp/feature/about)|
|32|landmark-tokushima-uzu-no-michi|渦の道|[大鳴門橋遊歩道 渦の道 公式](https://www.uzunomichi.jp/)|
|33|landmark-kagawa-naoshima|直島|[日本政府観光局 香川県ガイド（地域資料）](https://www.japan.travel/en/destinations/shikoku/kagawa/)|
|34|landmark-ehime-uchikoza|内子座|[日本政府観光局 愛媛県ガイド（地域資料）](https://www.japan.travel/en/destinations/shikoku/ehime/)|
|35|landmark-kochi-shimanto|四万十川|[日本政府観光局 高知県ガイド（地域資料）](https://www.japan.travel/en/destinations/shikoku/kochi/)|
|36|landmark-fukuoka-dazaifu|太宰府天満宮|[日本政府観光局 福岡県ガイド](https://www.japan.travel/en/destinations/kyushu/fukuoka/?language=en)|
|37|landmark-saga-yoshinogari|吉野ヶ里歴史公園|[日本政府観光局 佐賀県ガイド（地域資料）](https://www.japan.travel/en/destinations/kyushu/saga/)|
|38|landmark-nagasaki-dejima|出島|[日本政府観光局 長崎県ガイド（地域資料）](https://www.japan.travel/en/destinations/kyushu/nagasaki/)|
|39|landmark-kumamoto-aso|阿蘇のカルデラ|[日本政府観光局 熊本県ガイド（地域資料）](https://www.japan.travel/en/destinations/kyushu/kumamoto/)|
|40|landmark-oita-takasakiyama|高崎山自然動物園|[日本政府観光局 大分県ガイド（地域資料）](https://www.japan.travel/en/destinations/kyushu/oita/)|
|41|landmark-miyazaki-aoshima|青島|[日本政府観光局 宮崎県ガイド（地域資料）](https://www.japan.travel/en/destinations/kyushu/miyazaki/)|
|42|landmark-kagoshima-sakurajima|桜島|[日本政府観光局 鹿児島県ガイド（地域資料）](https://www.japan.travel/en/destinations/kyushu/kagoshima/)|
|43|landmark-okinawa-churaumi|沖縄美ら海水族館|[日本政府観光局 沖縄県ガイド（地域資料）](https://www.japan.travel/en/destinations/okinawa/okinawa/)|

残る名所は個別監修の後に追加。画像数が変わった際には実ファイル・journeyMedia.jsonを検証し、テストの件数も更新する。

## Batch 03（2026-12-13）
浄土ヶ浜を独立原画1点として生成し、1536×1024pxの原画と320/960px WebPを制作ZIPに収録。公式資料の主要特徴と照合したdraft。松島は題材不一致のため不採用。公開登録済み名所は8/141のまま、別途新規制作候補1点。原画・派生バイナリは未転送。詳細は artwork-drafts/BATCH03-HANDOFF.md と個別JSON。

## Batch 04（2026-12-13）
松島の独立原画を再生成。原画1536×1024px・詳細960×640・サムネイル320×213。前回浄土ヶ浜と合わせて制作候補2題材（公開登録8/141のまま）。角館・山寺・大内宿の文字入り分割出力は不採用。公式資料3件の確認と再生成対象の整理済み。原画・派生バイナリ未登録。候補の安全なローカル確認手順は artwork-drafts/BATCH04-HANDOFF.md。

## Batch 05（2026-12-13）
角館の独立原画1点・派生WebP2点を制作。前回までの浄土ヶ浜・松島と合わせ3題材の候補パックを作成・全ハッシュと寸法を検証。山寺・大内宿は不一致出力を除外して未制作。公開画像数8/141は変更なし。Pages用ビルドに承認必須チェックを追加。詳しくは artwork-drafts/BATCH05-HANDOFF.md。

## Batch 06（2026-12-13）
山寺の独立原画1点と派生WebP2点を追加候補として制作。4題材統合ZIPの全素材を検証。大内宿の不一致出力は除外。名所画像掲載8/141のまま。画像絞り込みテストは登録台帳に基づく検証へ改修。詳細は artwork-drafts/BATCH06-HANDOFF.md。

## Batch 07（2026-12-13）
大内宿の独立原画1点を制作。5題材の統合ZIPを検証し、前回4題材を変更せず追加。筑波山の不一致出力は除外。北海道・東北7道県すべてで最低1原画の登録または制作候補がそろった（登録済みのみではない）。名所8承認済み・5外部候補・128未制作。47県別の制作状況を自動集計するメタデータ監査とCI試験を追加。実ファイル未登録。詳細は artwork-drafts/BATCH07-HANDOFF.md。

## Batch 08（2026-12-13）
筑波山の独立原画1点を制作。6題材統合ZIPを作成し、読み取り専用の台帳・ZIP照合スクリプトで実ファイルを検証。前回5題材を維持。名所8登録済み・6外部候補・127未制作。詳細は artwork-drafts/BATCH08-HANDOFF.md。

## Batch 09（2026-12-13）
華厳滝の独立原画1点を制作。7題材統合ZIPの実寸・形式・ハッシュ・個別メタデータ一致・前回6題材のバイト維持を制作環境で検証。犬吠埼灯台の不一致出力は除外。名所8登録済み・7外部候補・126未制作。詳細は artwork-drafts/BATCH09-HANDOFF.md。

## Batch 10（2026-12-13）
犬吠埼灯台の独立原画1点を制作。8題材統合ZIPの実寸・形式・ハッシュ・メタデータと旧7題材のバイト維持を検証。名所8登録済み・8外部候補・125未制作。詳細は artwork-drafts/BATCH10-HANDOFF.md。

## Batch 11（2026-12-13）
東京タワーの独立原画1点を制作候補に追加。9題材統合ZIPの実寸・形式・ハッシュ・メタデータと旧8題材のバイト維持を制作環境で検証。芦ノ湖の不一致出力は芦ノ湖として不採用。名所8登録済み・9外部候補・124未制作。詳細は artwork-drafts/BATCH11-HANDOFF.md。
