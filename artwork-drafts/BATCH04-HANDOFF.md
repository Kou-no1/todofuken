# Phase 6A-5 / Batch 04（2026-12-13）
松島の独立原画を再生成し、資料記述との特徴照合を実施。原画1536×1024px・300ppi時約13×8.7cm、詳細960×640px（205254 bytes）、サムネイル320×213px（26168 bytes）。候補であり実景の正確な再現・公開承認・商用印刷の確認ではない。
- Batch 04 単品ZIP: todofuken_landmark_art_batch04.zip / 3544497 bytes / SHA-256 8f0b172a57f5744863259da5d5962c843792b064d152d2ae47203195f238c849
- Batch 03+04 統合ZIP: todofuken_landmark_art_batch03_04.zip / 7216247 bytes / SHA-256 ce99cd36de327167f190e4df08e3704e9730c027384f55567a59b3a378dc2749
- 両ZIPはCRC、PNG/WebPの実寸・形式、全素材ハッシュ、各metadataとmanifestの一致を確認。原画・派生バイナリはGitHub未転送。全14登録素材（名所8題材）を維持。
- 角館・山寺・大内宿は未制作。文字入りの4分割画像2点は独立原画の要件外として不採用。誤った進捗画像は根拠・制作数に含めない。
- 個別資料の参照済み候補: 角館 https://www.city.semboku.akita.jp/sightseeing/spot/bukeyashiki_season.html ／ 山寺 https://yamagatakanko.com/attractions/detail_2352.html ／ 大内宿 https://www.town.shimogo.fukushima.jp/organization/kyouiku/4/150.html 。

## 開発環境だけで候補を確認する手順
ZIPと原画保管先は公開リポジトリの外に置く。先に作業ツリーを確認し、クリーンなローカル開発用コピーで行う。
1. `python scripts/import-journey-pack.py /path/to/todofuken_landmark_art_batch03_04.zip`（検証のみ）。
2. 個別に内容を確認し、候補だけをプレビューする場合は `--candidate-id landmark-iwate-jodogahama --candidate-id landmark-miyagi-matsushima --archive /private/art --checked-at YYYY-MM-DD --review-note "確認内容" --rights-note "未承認・ローカル確認のみ"` を付けて実行。候補の原画は外部の私的アーカイブ、派生画像とcandidate台帳はローカル作業コピーに保存する。候補ファイルは公開リポジトリへpushしない。
3. 既存の `npm run verify:art -- --require-approved` が候補を拒否することを確認。通常の開発ビルドと公開承認は別。実際の公開・商用利用は別途確認し、--approve-idを使う場合に限って承認として登録する。候補登録による既存approvedの置換は禁止。既存画像数の固定検査は実画像登録の際に更新する。試験コードはCIへ追加したが現時点で実行結果は未確認。
