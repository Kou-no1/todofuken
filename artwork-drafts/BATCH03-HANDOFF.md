# Phase 6A-5 名所原画 Batch 03 / 2026-12-13

## 制作済み
- 対象ID: landmark-iwate-jodogahama
- 原画: 1536×1024 px、PNG。300ppi時の目安は約13.0×8.7 cm。A4全面300ppi・4Kとは扱わない。
- サムネイル: 320×213 px / 22,742 bytes。
- 詳細: 960×640 px / 200,154 bytes。
- 独自生成の候補画。宮古市公式資料の記述との特徴照合済み。実景との厳密な一致、商用印刷の権利、公開採用、試し刷りは未確認。
- 原画と派生WebP、metadata.json、manifest.jsonは会話内で作成した非公開保管向けの制作ZIP `todofuken_landmark_art_batch03.zip`。GitHubへ原画・WebPは未転送。
- ZIPの実サイズ3,672,860 bytes、SHA-256 `342e50926c9886d50234964c62e7b0a21949bffcf29a80d2eb891597b8bb1b85`。
- ZIPのCRC、各原画・派生のSHA-256・バイト数・実寸・形式、manifestと個別メタデータの一致は制作環境で検証済み。既存リポジトリのインポータ実行は未確認。
- 公開台帳14件/28 WebP（うち名所8件）を維持。候補1件を公開数に含めない。

## 再制作対象
- landmark-miyagi-matsushima：生成結果が風景原画の指示と異なったため完全に不採用。ファイルを本パックに含めない。参考資料は松島観光協会 https://www.matsushima-kanko.com/miryoku/index.php と宮城県 https://www.pref.miyagi.jp/soshiki/bunkazai/01matusima.html 。
- 松島の再生成指示：単独の横長図鑑原画。高台から穏やかな松島湾を望み、大小の低い島、松林、侵食された岩の海岸、青い海を写実的な教材イラストとして描写する。地名・文字・画面UI・進捗・枠・数字・実在しない建築物を入れない。島の正確な数と配置を再現した測量図ではない。実寸の生成原画を保存し、拡大による高精細化とは区別。

## 登録手順
1. ZIPをリポジトリ外に保管。
2. 開発ブランチ上で既存の検証専用（既定dry run）を実行：`python scripts/import-journey-pack.py /path/to/todofuken_landmark_art_batch03.zip`。
3. 個別の内容・利用範囲を確認した後にのみ、既存インポータの --approve-id と必要な原画保管先・監修・権利メモ・確認日を明示して登録する。
4. 名所画像掲載数、素材台帳の期待数、ブラウザテストを実ファイルに合わせて更新し、npm test / npm run build / npm run verify:art -- --require-approved を検証する。承認が済むまでmainと公開ビルドは変更しない。
