# Phase 6A-5 Batch 06（2026-12-13）
## 制作・保管
山寺（立石寺）独立原画1点。立石寺公式 https://rissyakuji.jp/ と山寺観光協会 https://yamaderakankou.com/origin/index.html の記述を確認。岩の上の赤い納経堂と木造の堂という観察対象に沿った制作候補。厳密な実景再現・建築監修・公開承認・商用印刷の確認ではない。
- 原画PNG 1536×1024 px（300ppi時 約13.0×8.7cm）。
- サムネイル320×213 px / 27,580 bytes、詳細960×640 px / 236,074 bytes。
- 単品ZIP: todofuken_landmark_art_batch06.zip / 3,960,369 bytes / SHA-256 74bc654a5d5a2c3d518888e47beb705d6d59941dde611077161e50cdf7121cc7
- 統合ZIP: todofuken_landmark_art_batch03_06.zip / 14,988,453 bytes / SHA-256 6efd973bd0418e39d63b526332a2519ab12a1a36b2266d8dd5772c9752cc2d9e
- 統合ZIP内の4題材（浄土ヶ浜・松島・角館・山寺）についてCRC、全PNG/WebPの実寸・形式・SHA-256、個別JSONとmanifestの一致を確認。前回3題材の原画・派生・metadataはそのままコピー。原画と派生バイナリのGitHub登録は未実施。
## 不採用
大内宿は文字入り4分割および別題材の出力が続いたため未制作。追加の山寺別案も文字混入のため除外。制作数に加えない。次回参照：下郷町 https://www.town.shimogo.fukushima.jp/organization/kyouiku/4/150.html 、文化庁 https://kunishitei.bunka.go.jp/heritage/detail/103/4 。茅葺寄棟の主屋が旧街道の両側に並ぶ山間の宿場町を独立原画として生成。
## 検証の改善
図鑑の画像絞り込みの単体・ブラウザテストは実登録台帳から件数と対象IDを取得する形へ変更し、既存8点以上を維持する条件も残す。奥入瀬・富岡の個別画像寸法検証は台帳の実寸を使う。実ファイルの存在・ハッシュ・承認を検証するPagesビルドゲートは維持。別の固定数の監査条件は画像登録の際に個別確認する。前回CI 49079306422 は合格。最新CI結果未確認。実制作ZIPの既存インポータへの投入は未実施。公開台帳14素材28WebP、名所8/141は維持。
