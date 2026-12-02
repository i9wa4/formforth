# Workers Builds のリポジトリ管理

`config/workers-builds.json` に、独立した 3 Worker（`formforth`、`workbench`、
`daikimawatari`）の production Builds 設定候補を記録する。各 Worker は
`apps/<name>` をビルドし、既存の Workers Builds から公開する。
`formforth.com` と `workbench.formforth.com` は相互リンクのない最小限の
ランディングページ、`daikimawatari.formforth.com` は独立したプロフィールサイトである。
この manifest は Cloudflare の保存済み設定を証明せず、マージだけでは設定を変更しない。
GitHub Actions は既存の検証用 workflow を使い、デプロイ用 workflow は追加しない。

## 宣言する値と未確認の値

各 Worker には `main`、`/apps/<name>`、`pnpm run build`、
`npx wrangler deploy`、全変更を監視する watch path `*`、`PNPM_VERSION=12.9.0` を
宣言する。2026-12-03 には Daiki の production と Preview 基本設定の
`PNPM_VERSION=12.9.0` を保存・読み戻し、同じ main の SHA からの成功 build と
active version を確認した。他の設定項目すべての一致や、旧 trigger 一覧の
完全性まで、この事実からは推定しない。
watch path は共有ルートファイルの依存関係が未確認のため `*` とし、全変更で build が起こり得る。Cloudflare 側の条件によって build を完全には隔離しない。
この manifest と CLI は Preview 設定を宣言・変更せず、適用前後に保持を検査する。上記の運用修正は別経路で行った。

Cloudflare account ID、GitHub provider account ID と repo ID、各 Worker の
Git connection UUID と Dashboard で独立に確認する trigger UUID 一覧は `null` のままにする。
値を確認して private repository の manifest に記録するまでは `apply` が停止する。
ID は認証情報ではないが、公開 issue やログには貼らない。API token、build token の値、
secret はリポジトリに保存しない。既存の Git connection は再利用し、
3 Worker の trigger や共有接続を削除しない。

## 検証と読み取り専用の比較

```sh
node scripts/workers-builds-config.mjs validate
node --test scripts/workers-builds-config.test.mjs
node scripts/workers-builds-config.mjs plan
node scripts/workers-builds-config.mjs plan --worker daikimawatari
```

`validate` とテストに認証情報は不要。`plan` は `CLOUDFLARE_ACCOUNT_ID` と
読み取り可能な user-scoped `CLOUDFLARE_API_TOKEN` を環境から取得し、GET だけを使う。
2026-12-03 の限定的な Cloudflare 設定読み戻しと本番ビルド結果は
[本番公開と Workers Builds](workers-builds-operations.md) に記録した。
この CLI の `plan` では引き続き 3 Worker それぞれの Worker tag、production/preview
trigger、Git 接続、build token の参照、build variables、現在値と候補値の差を確認する。
現在値の平文は出さず SHA-256 で示す。表示される ID と差分はローカルで扱い、
公開 issue にそのまま貼らない。trigger 一覧の `result_info` は API 仕様上省略され得る。
trigger 一覧の `result_info` だけが省略され、build variable 一覧の完全性を確認できる場合、
`plan` は `trigger_list_complete: false` の暫定情報を表示するが、`apply` は停止する。
build variable 一覧の `result_info` が省略または不完全な場合は、該当 Worker の
`plan` を表示する前にエラーで停止する。
`apply` の最初の取得、PATCH 直前の再取得、書き込み後の読み戻しでは、
1 ページ目が全件であると件数・総件数から確認できなければ進まない。
未知の trigger、`SKIP_DEPENDENCY_INSTALL`、宣言対象と衝突する secret、
別の Git 接続があれば適用しない。

読み取り用 token と build/deploy 用 token は別の用途である。`apply` には
Workers Builds の設定変更に必要な user-scoped 権限が要る。権限を推測して
拡大せず、Cloudflare 側で実際の scope と保存済み token 参照を確認する。

## 現時点の適用ゲート

この CLI は旧 trigger API と変数一覧 API を使う。両方の `result_info` は仕様上省略可能で、保護された実環境の読み取りでも省略された。そのため、現在は一覧の完全性を証明できず、`apply` は実行可能と見なさない。Worker 単位の設定 API は production 設定と Preview の既定値を返すが、旧 trigger UUID や接続 UUID との完全な対応はそこから推定しない。対応表と移行条件は [後継設計](workers-builds-successor-plan.md) に記録する。実環境への GET、PATCH、公開は別の承認が必要である。

## 1 Worker 限定の反映

対象 Worker、**完全な対象コミット SHA**、直前の `plan` の差分と fingerprint、
production/preview trigger の保存済み設定、build token と Git 接続を
実行前に記録する。対象 SHA は GitHub の対象 commit と Cloudflare の build
対象表示で照合する。このスクリプトは commit を選択せず、build を開始せず、
SHA の一致を自動検証しない。Cloudflare の設定変更が build を誘発する可能性も
実行前に確認する。

固定 ID と trigger UUID 一覧を確認して manifest に記録し、対象 Worker の
`plan` を取り直してから、指定した 1 Worker にだけ適用する。以下の
`--approve` は直前の plan fingerprint を入力させる **CLI の取り違え防止**で、
追加の人間承認フローを作るものではない。実行時の権限・承認制御には従う。

```sh
node scripts/workers-builds-config.mjs apply \
  --worker daikimawatari \
  --plan-hash <直前のplanのfingerprint> \
  --approve apply:daikimawatari:<直前のplanのfingerprint>
```

root の表記を確認して意図的に変える場合だけ `--allow-root-change` を付ける。
`apply` は同じ Worker の状態を PATCH 直前に再取得し、差分や保持対象が変われば停止する。
変更するのは既存 production trigger と宣言した変数だけで、Preview、
未知の変数・secret、token の選択は維持する。書き込み後は保持対象を含む
保存状態を読み返す。途中で失敗した場合は PATCH を自動再試行せず、GET の
再確認と Dashboard で部分的な保存状態を調べる。Cloudflare API に条件付き
更新がないため、再取得と PATCH の間の競合は完全には防げない。

反映後は対象 SHA の build log、生成バージョン、active deployment と公開 HTTPS を
Worker ごとに確認し、結果を [本番公開と Workers Builds](workers-builds-operations.md)
に記録する。既存の Daiki Worker、Custom Domain、DNS、Builds trigger を維持する。
