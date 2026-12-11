---
layout: ../../../layouts/ResumePage.astro
title: "職務経歴書"
description: "Resume of Daiki Mawatari."
pair: resume
---

馬渡 大樹

Databricks MVP 2026 | Data Science Team Manager | Data Engineer | MLOps Engineer

[Website](https://daikimawatari.formforth.com/ja/) | [LinkedIn](https://www.linkedin.com/in/daikimawatari/) | [GitHub](https://github.com/i9wa4)

## 1. 職務要約

2016年からソフトウェア開発に従事し、2022年からデータエンジニアリングとMLOpsを担当しています。現在はGENDAでデータサイエンスチームのマネージャーを務めています。

GENDAではグループ各社のデータ基盤を開発し、機械学習の開発・運用環境を改善してきました。データエンジニアリングチームのマネージャーを経て現職に就き、プロジェクト管理、採用、1on1と並行してデータ基盤や機械学習システムの設計・実装も担当しています。

2026年にDatabricks MVPに選出されました。技術記事の執筆、登壇、OSS開発にも取り組んでいます。業務委託ではPIVOTのデータ基盤を改善しています。

## 2. コアスキル

- マネジメント：チーム運営、プロジェクト管理、採用、1on1、コードレビュー、技術移譲
- データ基盤：Databricks、Snowflake、BigQuery、dbt Core、dbt platform、Airflow（MWAA）
- MLOps・AI：DataRobot、Snowpark ML、Databricks Notebooks、Jupyter Kernel、MCP、AIコーディングエージェント
- クラウド・IaC：AWS、Google Cloud、Azure、Terraform、HCP Terraform、CloudFormation
- 開発環境：Git、GitHub、CI/CD、Dependabot、Renovate、Docker、Nix、mise
- プログラミング言語：Python、Go、SQL、C、C++、Shell Script

## 3. 職務経歴

### 3.1. 株式会社GENDA | データマネジメント部 マネージャー（データサイエンスチーム担当） / データエンジニア / MLOpsエンジニア

2024/11 - 現在 | 正社員

[詳しい職務内容](05-genda/)

M&Aで事業を拡大するGENDAグループのデータ基盤と機械学習システムを開発・運用しています。

- 2026年4月から9月はデータエンジニアリングチーム、10月からはデータサイエンスチームをマネジメントしています。プロジェクトの進捗確認、タスクの割り当て、1on1、コードレビュー、採用を担当しています。
- カラオケ事業の売上レポートの日次生成・配信を自動化し、日次・月次のデータ欠損レポートを整備しました。dbtモデルの共通化とダッシュボードの集計ロジックのレビューも担当しました。
- チームで両替機事業のデータ基盤を構築し、専用のDatabricks環境を整備しました。現在は為替レートの算出・配信を自動化するパイプラインを開発しています。
- チームで機械学習の開発環境をAWS ECSからDatabricksへ移行しました。コードの修正ごとに必要だったコンテナのビルドを省き、Notebook上で学習・推論コードを検証できるようにしました。
- ローカルのエディタやAIツールからDatabricks上でNotebookを実行するOSS [jupyter-databricks-kernel](https://github.com/i9wa4/jupyter-databricks-kernel) を開発しました。チームの分析・開発環境にはコード検査、CI/CD、依存関係管理の仕組みを整えました。

### 3.2. PIVOT株式会社 | 業務委託データエンジニア

2025/06 - 現在 | 業務委託

[詳しい職務内容](07-pivot/)

- KPIレポート、リファラル分析、GA4・ULIZAのトラッキングに用いるBigQuery・dbtモデルを開発・改善しています。
- メモリ不足で失敗するウィンドウ関数中心の処理をJOIN中心の設計に変更し、主要モデルの実行時間を51〜90分から数分に短縮しました。
- GA4のユーザー識別とトラッキングを改善し、匿名訪問からログイン後まで全期間を追跡するincrementalモデルを実装しました。
- マージキー、パーティション、クラスタリングを見直し、BigQueryのMERGE処理を改善しました。

### 3.3. 株式会社hacomono | データエンジニア

2024/04 - 2024/10 | 正社員

[詳しい職務内容](04-hacomono/)

- 一人データエンジニアとして、BigQuery・Embulkを用いた顧客向け・社内向けDWHのデータ転送、AWS・Google Cloudのインフラ運用、Terraform・Terragruntによる構成変更、データ提供を担当しました。
- RDSのメトリクスや転送ログを調査し、Embulkの設定を調整してバッチ転送を安定させました。
- BigQueryのアクセス権限を手動付与からTerraformによるdataset単位の管理に移行しました。
- DatastreamによるRDS MySQLからBigQueryへのリアルタイム転送を検証し、障害時と復旧時の挙動を文書化しました。

### 3.4. 株式会社シイエヌエス北海道 | データエンジニア / MLOpsエンジニア

2022/04 - 2024/03 | 正社員

[詳しい職務内容](03-cnsh/)

- 顧客行動予測のワークフロー50本をオンプレミスからAWS、Snowflake、DataRobotへ移行しました。
- Snowflake Python APIとJupyter Notebookによる処理をdbt Coreへ移行し、モデル間の依存関係を可視化し、コードの可読性と保守性を改善しました。
- DataRobotからSnowpark MLへの移行を検証する小規模チームをリードし、コスト、性能、セキュリティを比較しました。
- 約200店舗を対象とするベイズ統計による来店客数予測の並列実行を改善し、4日以内という要件に対して約2日で処理を完了できるようにしました。

### 3.5. 株式会社新光商事LSIデザインセンター | 組込ソフトウェアエンジニア

2018/08 - 2022/03 | 正社員

[詳しい職務内容](02-sld/)

- 車載・産業機器向けファームウェアの要件整理、設計、実装、テストを担当しました。トラクション制御の更新機能、噴霧器のインバータ制御、操作コントローラーを開発しました。
- C、アセンブラ、Renesas・GHS系ツールチェーン、RH850、RL78、QAC、winAMSを使用しました。
- 5名が使用する30件以上のテスト仕様書の整形を自動化しました。Pythonによる顧客向け分析資料の作成とCAN通信講座も担当しました。

### 3.6. オークマ株式会社 | Windowsアプリケーションエンジニア

2016/04 - 2018/07 | 正社員

[詳しい職務内容](01-okuma/)

- CNC工作機械向けWindows CAD/CAMアプリケーションのUI要件整理、テスト、ユーザー問い合わせ対応、不具合修正、性能改善を担当しました。

## 4. 学歴

- 北海道大学 理学部 数学科 卒業

## 5. 資格

- 2023/04: 統計検定2級
- 2015/03: TOEIC スコア805

<span id="activities"></span>

## 6. 登壇・執筆

### 6.1. 登壇

- 2026/10/15: [AIとtmuxと私、2026年の現在地](https://daikimawatari.formforth.com/ja/slides/2026-10-15-terminal-night-3-tmux/)
- 2026/09/15: [アナリストのClaude Code x Databricks活用について](https://daikimawatari.formforth.com/ja/slides/2026-09-15-claude-code-databricks/)
  - [【第１回登壇者】uma-chan | データ界隈 LT祭](https://ltfes.datayokocho.info/todanvol1_uma-chan/)
- 2026/06/30: [コンテキスト設計から考えるハーネスエンジニアリング](https://daikimawatari.formforth.com/ja/slides/2026-06-30-context-design-harness/)
- 2026/03/06: [Databricksで堅牢なコードを書く上での課題とその解決](https://daikimawatari.formforth.com/ja/slides/2026-03-06-kenro-py/)
- 2026/01/27: [Mosaic AI Gatewayでコーディングエージェントを配るための運用Tips](https://speakerdeck.com/genda/jedai-2026-meetup-ai-coding-mawatari)
- 2025/12/22: [M&Aで拡大し続けるGENDAのデータ活用を促すためのDatabricks権限管理](https://speakerdeck.com/genda/aeon-tech-hub-22-mawatari)
- 2025/12/12: [Databricks向けJupyter Kernelでデータサイエンティストの開発環境をAI-Readyにする](https://speakerdeck.com/genda/data-ai-world-tour-tokyo-after-party-mawatari)
- 2025/11/07: [GENDA の機械学習環境を AWS から Databricks に移行してみた](https://daikimawatari.formforth.com/ja/slides/2025-11-07-tamesare-data-sapporo-uma-chan/)
- 2025/05/22: [Cursorのおすすめ設定 & Cursorにデータ分析を任せる方法](https://daikimawatari.formforth.com/ja/slides/2025-05-22-midas-cursor-tips/)

### 6.2. 執筆

- 2026/03/24: [GENDAデータ基盤へのDatabricks導入時の状況と現在](https://findy-tools.io/products/databricks/11/164)
- 2025/10/31: [データ分析を促進する dbt incremental モデル設計 ― 全期間追跡の低コスト化](https://zenn.dev/pivotmedia/articles/pivot-incremental-friendly-dbt-model)
- 2025/09/01: [GENDAのデータサイエンティスト開発体験向上の取り組み紹介―AWS ECSからDatabricksへの移行](https://zenn.dev/genda_jp/articles/724a597e8f18ff)
- 2025/06/25: [成長を支えるハブとなりたい。データドリブンな組織を加速させるデータ基盤とMLOps｜GENDA](https://note.com/genda_jp/n/n94def6811d47)
- 2024/10/08: [39社のデータ基盤アーキテクチャ特集 - ツールの技術選定のポイントと活用術 - Findy Tools](https://findy-tools.io/articles/data-review/28)
- 2024/08/21: [株式会社hacomonoのBigQuery導入事例](https://findy-tools.io/products/bigquery/49/231)
- 2024/07/02: [hacomonoデータ基盤におけるデータ転送の課題と今後の対応](https://techblog.hacomono.jp/entry/2024/07/02/1100)

### 6.3. 受賞

- 2026/08/12: Databricks MVP 2026
  - [Databricks MVP 2026 Credential](https://credentials.databricks.com/a6c07ff2-6101-474c-8d4a-941d78794199)
  - [GENDA公式発表](https://zenn.dev/genda_jp/articles/cca9cbba54d06f)
- 2026/03/24: JEDAI Order 2026 Knight
  - [JEDAI Order 2026 受賞者一覧](https://usergroups.databricks.com/v0/forum/databricks-japan-user-group-27/topic/jedai-order-2026-%E5%8F%97%E8%B3%9E%E8%80%85%E4%B8%80%E8%A6%A7-118/)
  - [GENDA公式発表](https://zenn.dev/genda_jp/articles/e3f6da7d2224c1)
