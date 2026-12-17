# Phase 6A-5 Batch 08（2026-12-13）
筑波山の独立原画1点を制作。つくば観光コンベンション協会 https://ttca.jp/tourisminfo/mttsukuba/ の二峰と関東平野の記述を参照。峰の高さ・配置や実景の厳密な再現は保証しない。
- 原画PNG 1536×1024px、詳細960×640px / 190026 bytes、サムネイル320×213px / 21800 bytes。
- 単品ZIP: todofuken_landmark_art_batch08.zip / 3472197 bytes / SHA-256 47f045974c8671462c30e8b79cff998948b6119085618a3c56c342c41c39a59d
- 統合ZIP: todofuken_landmark_art_batch03_08.zip / 22371506 bytes / SHA-256 36540960f6f09f48a603f6483947104cf6be746c1eb6bd462c93f2cca5907152
- 原画6点・WebP12点。以前の5題材の個別ファイルはバイト単位で維持。個別JSON・manifest・実寸・画像形式・SHA-256を検証済み。公開台帳へのバイナリ登録は未実施。
- 追加の読み取り専用検証: `python scripts/verify-landmark-batch.py /path/to/todofuken_landmark_art_batch03_08.zip`（Pillowが必要）。統合ZIPのサイズ・SHA-256と個別台帳、ファイル一覧・寸法・画像形式・ハッシュを照合。原画の抽出・公開登録・承認はしない。ローカルの実ZIPと同じメタデータを配置した隔離ディレクトリで検証に成功し、改変ZIPを拒否することを確認。CIでは合成画像を用いた試験を追加し、外部原画のZIP自体はCIに渡さない。
- 名所登録済み8/141、外部制作候補6/141、未制作127/141。最低1点の原画（登録済みまたは候補）がある都道府県は10/47。前回CI 49085855562 合格。今回CI未確認。専門監修・商用印刷・公開登録・本番反映は未実施。
- 次の優先題材：華厳滝、犬吠埼灯台、東京タワー、芦ノ湖。
