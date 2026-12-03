# 3 サイトの本番公開手順

Workers Builds のトークン発行・切り替え・退役は [トークン運用手順](cloudflare-builds-token-runbook.md) を参照する。

観測日時: 2026-12-02 23:07 JST。対象は `formforth`、`workbench`、`daikimawatari` の独立した 3 Worker と、対応する 3 ホストである。この文書は次の公開で使う作業順と現在の阻害要因を記録する。過去の公開証跡は [Workers Builds 運用記録](workers-builds-operations.md)、設定候補と CLI の制約は [#72 のリポジトリ管理手順](workers-builds-repo-config.md) を参照する。

## 2026-12-02 の実測

| ホスト | HTTPS `/` | 表示内容と未公開の変更 |
| --- | --- | --- |
| `formforth.com` | 200、リダイレクトなし | `FormForth` とテーマ切替、日本語・英語の文言を表示。ローカルの英語 1 行だけの変更 `f6d4294` は未反映。 |
| `workbench.formforth.com` | 200、リダイレクトなし | 記事・ポッドキャストへのリンクを表示。ローカルの landing-only 変更 `9edf9e6` は未反映。 |
| `daikimawatari.formforth.com` | 200、リダイレクトなし | 独立したプロフィールを表示。最新のローカル変更と同一かは未照合。 |

この pane の `wrangler whoami` は「You are not authenticated」を返した。環境変数 `CLOUDFLARE_API_TOKEN`、`CF_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`、`CF_ACCOUNT_ID` も未設定だった。したがって Cloudflare に保存済みの Workers Builds 設定、現在の Worker バージョン、最後の build SHA は今回取得できていない。公開応答が 200 でも設定の成功や新しい変更のデプロイは証明できない。

## 1. 公開するソースを固定する

1. 3 サイトの採用する変更を統合した単一のコミットを決め、完全な SHA と `git status --short` の結果を記録する。元の `f6d4294`、`9edf9e6`、#72 の `3a269b6` は個別ブランチで準備された変更であり、採用コミットに統合されたことを差分で確認する。必要な変更が入る前に公開しない。
2. そのコミットで `git diff --check` を実行し、各アプリの `pnpm --dir apps/<app> build` を実行する。Workbench は `dist/index.html` だけが生成され、タイトルと英語の文言が期待どおりか確認する。
3. #72 の設定案では `node scripts/workers-builds-config.mjs validate`、`node --test scripts/workers-builds-config.test.mjs` を実行する。候補値は `config/workers-builds.json` にあり、保存済みの Cloudflare 設定ではない。

## 2. Cloudflare の保存済み設定を読み取る

承認済みの認証経路で対象アカウントに接続し、`wrangler whoami` でログイン状態を確かめる。認証情報、レスポンス全文、秘密変数の値はログや文書へ写さない。認証できない場合はここで停止し、権限のある実行環境へ引き継ぐ。

`node scripts/workers-builds-config.mjs plan --worker <name>` を 3 Worker それぞれで実行する。Worker 名と immutable tag、Git 接続、production/preview の設定、root directory、build/deploy command、branch と watch path、変数名と値のハッシュを Cloudflare の読み取り結果と照合する。`result_info` が欠けた一覧を全件と見なさない。旧 trigger UUID と Worker 単位の設定の対応が独立に確認できない限り、#72 CLI の `apply` は使わない。3 Worker の現在値、設定候補、変更差分、Preview 保持の結果を記録してから書き込み判断へ進む。

## 3. 設定変更と公開

変更する Worker、対象コミットの完全な SHA、設定差分、発火する build、公開先、ロールバック先を先に確定する。Cloudflare への設定保存、build の開始、手動デプロイは、差分を確認したうえで実行時の承認・権限制御に従う。Git 接続や Preview を推測で変更しない。

Workers Builds を使う場合は、各 Worker の production build log に対象 SHA、成功した build/deploy、生成バージョンを確認する。手動公開を選ぶ場合は、同じクリーンな対象コミットからアプリごとに `pnpm --dir apps/<app> run deploy` を実行し、Cloudflare の結果に記載されたバージョンを記録する。3 Worker を同時に変更せず、1 Worker ごとに次節を検証してから次へ進む。二重の本番書き込み元が生じないよう、選んだ公開経路と手動公開を止める時点を記録する。

## 4. 公開後の受け入れ

各 Worker の active deployment が意図したバージョンで 100% になったことを Cloudflare 側で確認する。Custom Domain の割当と公開 HTTPS の `/` を照合し、HTTP 状態、リダイレクト先、タイトル、主要文言を記録する。`formforth.com` は `Formforth` と `Shape what matters. Move it forward.`、`workbench.formforth.com` は `Workbench` と `A place to tinker. Room to wander.` を期待する。`daikimawatari.formforth.com` は採用したプロフィール実装の期待値と照合する。公開 HTML と対象コミットの production build も比較する。

Workers Builds の成功は、各 Worker の build log に対象 SHA があり、その生成バージョンが active deployment と一致したときだけ記録する。公開応答だけでは判断しない。DNS、Domains & Routes、TLS 証明書を再確認し、結果を日付付きで [運用記録](workers-builds-operations.md) に追記する。失敗時は次の Worker へ進まず、事前に記録した正常バージョンへ戻して同じ検査を繰り返す。
