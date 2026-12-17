# Phase 6A-5 Batch 05（2026-12-13）

## 制作候補・実ファイル
角館の武家屋敷通り（landmark-akita-kakunodate）を独立原画として生成。1536×1024 px、詳細960×640 px、サムネイル320×213 px。300ppi時の印刷目安13.0×8.7cm。仙北市の公式資料に記載された枝垂れ桜・黒板塀の特徴を目視確認。屋敷の実景の厳密な再現や専門監修・商用承認ではない。
- 単品ZIP: todofuken_landmark_art_batch05.zip / 3813888 bytes / SHA-256 cc57669a853ad7db434969a0fd1d850850c77851cf87a2facf53d9d4b9efffe2
- Batch 03～05統合ZIP: todofuken_landmark_art_batch03_05.zip / 11029083 bytes / SHA-256 8c0715171db93cff35a014b683718eb2bb1480e5d3458ad5ccb9638ff6cad286
- 統合ZIPの3点（浄土ヶ浜・松島・角館）はCRC、画像形式、寸法、全原画と派生のSHA-256、metadataとmanifest一致をローカルで検証済み。原画・派生バイナリのGitHub転送なし。登録済み名所8/141、全14素材28 WebPを維持する。

## 再制作
- 山寺・立石寺：角館の別案が出力されたため不採用。未制作。資料：宝珠山立石寺公式 https://rissyakuji.jp/ および山寺観光協会 https://yamaderakankou.com/origin/index.html 。岩上の赤い小規模な納経堂、開山堂、山地の景観を単独原画で描く。各建築の位置と形態を資料で確認。
- 大内宿：角館の文字入り別案が出力されたため不採用。未制作。文化庁国指定文化財等データベース https://kunishitei.bunka.go.jp/heritage/detail/103/4 。旧街道の両側に茅葺の寄棟民家が妻側を向けて並ぶ宿場町を単独原画で描く。看板・UI・コラージュなし。
- 不一致の2出力は素材パックに含めない。

## 公開ゲート
開発用の --candidate-id は従来どおりクリーンなローカル作業コピーでのみ使用。今回は npm run build:pages 自体を承認済み素材必須に変更し、candidate素材を含むPagesビルドを初期の素材検証で停止させる。通常の npm run build はローカル確認用途を維持する。隔離した合成画像の試験で実際のPagesコマンドがコンパイラの起動前に停止し、docsが作成されないことを確認するコードを追加。CIの実行結果は未確認。既存インポータを使った実制作ZIPの取り込みはまだ行わない。販売用原本と公開版の更新は別途承認。
