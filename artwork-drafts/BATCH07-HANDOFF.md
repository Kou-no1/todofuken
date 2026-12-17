# Phase 6A-5 Batch 07（2026-12-13）
大内宿の独立原画1点を制作。文化庁国指定文化財等データベース（https://kunishitei.bunka.go.jp/heritage/detail/103/4）と下郷町（https://www.town.shimogo.fukushima.jp/organization/kyouiku/4/150.html）の記述を参照し、街道と茅葺屋根・水路の特徴を目視照合。屋根の形、妻の方向、実在の建物配置は専門監修前。
- 原画PNG 1536×1024px（300ppi時約13.0×8.7cm）。詳細960×640px / 235132 bytes、サムネイル320×213px / 27248 bytes。
- 単品ZIP: todofuken_landmark_art_batch07.zip / 3912741 bytes / SHA-256 20e53282a1ca3e2fc0c161a7f3a2de3e8936d901af90edea4ae8b79022cdc4ab
- 統合ZIP: todofuken_landmark_art_batch03_07.zip / 18900095 bytes / SHA-256 0024ec884627aef2159a95c764022c4f7e37fbff524fb17982733f7ab2871550
- 5題材のCRC、原画・派生のSHA-256・実寸・画像形式、個別JSONとmanifestの一致を制作環境で確認。前回4題材の個別ファイルはバイト単位で維持。原画・WebPはGitHub未転送。
- 筑波山は別題材・文字入り出力2点を不採用。未制作。資料候補を公式観光協会 https://ttca.jp/tourisminfo/mttsukuba/ と照合。次回は関東平野と男体山・女体山の二峰の関係に注目した独立原画を制作する。
## 管理と監査
npm run audit:art-coverage は公開台帳と外部候補インデックスのメタデータを照合し、同じ題材を重複計上しない。原画のSHAが異なる同一IDや異なる題材間の原画重複・不正な派生寸法等を拒否。47都道府県別の承認済み・ローカル候補・外部制作候補・未制作と残りの県を出力し、CI成果物にJSONを格納する。既存登録素材の実ファイル検証・Pages承認ゲートは別途維持。外部ZIPのバイナリ自体はCIに渡していないので、この監査は実ファイルの存在や専門監修を保証しない。
現在の開発台帳：名所8承認済み（4都道県）、外部候補5点（5県）、未制作128題材。最低1点の登録または制作候補があるのは9/47都道府県（北海道・東北7道県＋群馬・埼玉）。実登録は4/47都道県のみ。既存画像14題材28 WebP、公開版、保存記録、販売用原本は変更しない。Batch06 CI 49083647788 は合格。今回のCI結果は未確認。
