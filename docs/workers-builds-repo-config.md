# Workers Builds のリポジトリ管理

移設後の目標である 2 つの Worker（`formforth`、`workbench`）の
Cloudflare **Workers Builds** 設定候補を
[`config/workers-builds.json`](../config/workers-builds.json) に記録する。
GitHub Actions は検証専用であり、この手順にはデプロイ用 workflow を追加しない。
manifest が実際の Cloudflare 設定と一致することは、認証付きの `plan` で
読み返すまで確定しない。リポジトリをマージするだけでは Cloudflare 設定は変わらない。

## 設定対象と境界

manifest は各 Worker の既存 production trigger の app root、build/deploy
コマンド、`main`、watch path、`PNPM_VERSION` を宣言する。
manifest の `npx wrangler deploy` は、依頼時に示された既存 Builds の
deploy コマンドとして採用した**提案値**である。2026-10-04 の
手動 Wrangler 公開に使ったアプリの `pnpm run deploy` や、以前の
運用文書の提案コマンドとは別の設定であり、Cloudflare に現在保存された
値とは未照合である。保存済みの値が異なる場合は UI/API で理由と影響を
確認し、差分を承認するまで反映しない。
`PNPM_VERSION=12.9.0` と `pnpm run build` は、2026-12-01 に Workbench の
Preview build で成功した設定に合わせる。依存関係の導入は Builds の標準処理に
任せる。`SKIP_DEPENDENCY_INSTALL` が既存設定にある場合は apply 前に停止する。
宣言外の build variable は変更しない。既存の legacy preview trigger がある場合は、
branch が production の `main` を除外し、deploy command が
`npx wrangler preview` であることを確認する。適用前後の読み戻しでは、その
trigger 全体が変化していないことを検証する。Preview trigger への書き込みは
行わず、その root、path filter、変数、token 権限の変更もこの manifest には含めない。
root の `/apps/<name>` 形式は Cloudflare の資料にある表記に合わせた候補で、
実際の保存値との違いは変更前に読み返す。

スクリプトは、既存 Worker の tag とちょうど 1 つの `main` trigger、
GitHub の `i9wa4/formforth` 接続、build token を確認する。
未知の追加 trigger、秘密値と衝突する宣言済み variable、欠落した情報があれば停止する。
manifest の Cloudflare account ID、GitHub provider account ID、repo ID、
Worker ごとの connection UUID と Dashboard で確認する trigger UUID 一覧は
未入力（`null`）で、現状の apply は必ず停止する。
これらは認証情報ではない固定の識別子で、Cloudflare Dashboard/API と
認証済み GitHub API で独立に確認した後、この private repository の
manifest に意図的に記録し、plan を取り直す。
接続の `deleted_on` が設定されている場合、または固定 ID が異なる場合も停止する。
Worker、Git 接続、trigger、token の作成・削除、build の起動、retry は行わない。
各 Worker の既存 trigger と Git 接続を読み取りで確認し、対象 repository と
利用可否を確かめる。利用可能な接続は再利用する。GitHub App の追加認可は、
その Worker に利用可能な接続がない場合だけ必要性と権限を確認する。
build token の権限と保管は Dashboard 側で別途確認する。
2026-10-13 の `daikimawatari` の build は repository の clone 後に
`pnpm install` で失敗したため、その時点では Git 接続が機能していた。
現在の接続状態と、目標構成の 2 Worker の接続状態は未確認である。

## 確認済みの自動インストール失敗

利用者が示した過去の build log では、`daikimawatari` は 2026-10-13
14:04:21 に初期化され、clone 後に pnpm 10.11.1 と Node 24.18.0 が
検出された。Cloudflare の自動 `pnpm install --frozen-lockfile` は
`ERROR packages field missing or empty` で停止し、build/deploy
コマンドには到達していない。検出された pnpm の版だけでは、そのエラーを
出した実行バイナリの版までは確定しない。

別途示された `formforth` の Build #60939250（commit `10748e8`）も
clone 後の自動インストールで同じエラーになった。この履歴に
示された保存値は root `/apps/formforth`、build command なし、deploy
command `npx wrangler preview`、build variable なしである。
`npx wrangler preview` は自動インストール失敗の原因ではない。ただし、
production trigger の deploy command として適切かは、保存済み trigger
を読み取り、後続の設定差分として別に確認する。これらは**過去の build
時点の値**であり、現在の保存値を証明しない。

移設前の各アプリには独立した `package.json` と `pnpm-lock.yaml` があり、
lockfile の importer は `.`。従来の `pnpm-workspace.yaml` は `allowBuilds` だけで
`packages` を省略していた。[pnpm の既知事例](https://github.com/pnpm/pnpm/issues/9361)では
古い実行バイナリでこの形から上記のエラーが報告されている。現行の
`formforth` と `workbench` の `pnpm-workspace.yaml` は `allowBuilds` のみで、
`packages` は指定していない。この PR は両ファイルを変更しない。
2026-12-01 の Workbench Preview build では pnpm 12.9.0 による導入と
build/deploy が成功した。退役対象の `daikimawatari` の失敗は履歴として残す。
[現在の pnpm](https://pnpm.io/settings)は `packages` の省略時も
root package を選ぶ。
manifest の build 設定は現在の production trigger と照合し、差分があれば
個別に確認する。watch path には各アプリの配下に加え、共有の設定 manifest と
適用スクリプトを含める。

PR #73 の commit `3cb2f229ed989c7c9f280b54f602af12e4c10646` に
紐付く 3 Worker の failed Build 通知はあるが、それぞれの詳細 log と
保存済み設定は未取得である。過去の 2 件から、この 3 件や `workbench`
の失敗原因まで断定しない。

## PR head の Workbench Build と preview 設定

PR #73 の head `042d88a681e71e42c68a5fd0da0e43d3a9747c88` に対する
2026-10-15 の Workbench Build `db34fd62-fef1-43ac-b93c-7fae221aa431` は、
build command が `None`、deploy command が `npx wrangler preview` の状態で
実行され、`apps/workbench/dist` がないため失敗した。この build では
Workbench の `pnpm run build` が実行されていない。

別途示された Settings > Builds > Previews Base の画面では、preview branches の
build command が `pnpm run build` と表示された。画面の表示値と上記 build が
使用した設定が食い違う理由は未確認である。build 詳細で選択された trigger と
branch の対象範囲、設定画面を再読み込みした後の保存値を照合する。
`npx wrangler preview` や PR の Preview 通知だけを根拠に、次の PR branch push が
production deployment に影響しないとは判断しない。
選択された trigger、branch の対象範囲、設定画面を再読み込みした後の保存値、
および Preview/PR 実行が production deployment に影響しないことの4点を
すべて確認できるまでは、次の PR branch push を承認・実行しない。

## 読み取りと計画

ローカルの構造チェックには Cloudflare 認証情報が要らない。

```sh
node scripts/workers-builds-config.mjs validate
node --test scripts/workers-builds-config.test.mjs
```

`plan` の読み取りには、対象アカウント ID と、`Workers CI Read` および
Worker tag の取得に必要な `Workers Scripts Read` を持つ **user-scoped**
API token を環境変数で与える。Cloudflare の Builds API は account-scoped
token を受け付けない。既存 Wrangler OAuth token による
Workers Scripts 一覧は成功したが、3 Worker の Builds trigger 一覧は
いずれも HTTP 403 で読み取れなかった。新しい token で GET だけを行い、
対象アカウントと Worker tag の対応を確認してから先へ進む。
API token やその他の認証情報は、コマンド履歴、issue、ログ、リポジトリへ
記録しない。上記の識別子はレビュー後に manifest へ記録する。

```sh
node scripts/workers-builds-config.mjs plan
node scripts/workers-builds-config.mjs plan --worker formforth
```

既定の `plan` は目標構成の 2 Worker を読み、GET だけを使う。各差分の現在値は
SHA-256 にして表示し、build variable の平文値は表示しない。
出力には trigger UUID、plan fingerprint、変更候補、存在する variable 名、
preview trigger 数、Cloudflare account ID と Git 接続の ID が含まれる。
これらの識別子は秘密の認証情報ではなく、ローカルの plan に表示され、
確認後に private manifest へ保存される。公開ログや公開 issue には貼らない。
`plan` の実行で認証情報や Cloudflare 設定は保存されない。
`apply` には上記の読み取り用 token だけでは足りない。このスクリプトが使う
[production trigger の PATCH](https://developers.cloudflare.com/api/resources/workers_builds/subresources/triggers/methods/update/) と
[build variable の PATCH](https://developers.cloudflare.com/api/resources/workers_builds/subresources/triggers/subresources/environment_variables/methods/upsert/) の
API reference は、いずれも `Workers CI Write` を要求する。Worker tag の GET
には引き続き `Workers Scripts Read` が必要である。
[Builds API guide](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/) の
token 作成手順では UI 上の権限名を `Workers Builds Configuration` の `Edit` と
`Workers Scripts` の `Read` と表記する。UI の表示名と上記 endpoint 権限の
対応、対象アカウントへの scope を token 作成画面で確認し、承認された
書き込み可能な user-scoped token を `apply` 時に環境変数へ与える。
読み取り用 token のまま `apply` しない。必要な権限を推測して広く付与せず、
build/deploy 用 token とも混同しない。権限の確認は PATCH の試行を意味しない。
build variable 一覧は、API の `result_info` が 1 ページで件数が一致する場合だけ
完全とみなす。メタデータがない、矛盾する、または複数ページを示す場合は停止する。
Cloudflare の資料はページ取得方法を示しておらず、例の件数にも不整合があるため、
その場合は API/UI の実データを確認してから別途対応する。

まず GET で各 Worker の tag、production/preview trigger、全 build
variable、対象 commit の build record/log を読み、現在の保存値と
過去の build 時点の値を分ける。固定 ID を独立確認して manifest に
記録した後、上記の CLI `plan` を実行する。`formforth` の過去の
build/deploy command と manifest の提案値との差も、ここで原因・影響を
確認する。`plan` の差分を見ずに apply しない。対象 SHA の 3 件の失敗は
正確な full commit hash で build record を照合し、別 commit の履歴を
同じ原因として扱わない。

trigger 一覧 API は現在の読み取りで `result_info` を返さず、API 資料にも
ページ指定の方法がない。応答にページ情報がある場合、複数ページや件数の
不一致を検出するとスクリプトは停止する。ページ情報がない場合も、対象
Worker の trigger UUID 一覧を Dashboard で別途確認して manifest の
`verified_trigger_uuids` に記録するまで apply は停止する。
スクリプトは返された一覧から対象 Worker の tag、
ちょうど 1 つの `main` production trigger、最大 1 つの legacy preview
trigger を検証する。preview がある場合は `main` を除外し、Preview 用の
deploy command と同じ Git 接続を持つことを確認する。一覧の欠落を独立に
証明することはできないため、適用前に Dashboard の Builds 設定と Preview
一覧も照合し、件数や識別子が食い違う場合は適用しない。適用時は読み取りを
繰り返して状態の変化を拒否し、書き込み後は Preview を含む保存状態を照合する。
API に ETag などの条件付き更新はなく、読み取りと PATCH の間の競合は完全には
防げない。

## 反映前の確認

本番設定の変更は Worker ごとに別途承認する。まず Dashboard と `plan` で
現在の root の表記、Git 接続、branch と path filter、preview、build token、
既存 variable を読み返し、差分と影響を確認する。watch path は Cloudflare
側の制限条件（変更ファイルが 0 件、3,000 件以上、または 20 commit 以上など）で
build を抑止できない場合があるため、完全な隔離手段とは扱わない。
対象の commit SHA を GitHub と Cloudflare の build 対象表示で別に確認し、
その SHA の production build を開始してよいか、担当者が明示的に判断する。
このスクリプトは commit を選択せず、その一致も検証しない。

承認後に限り、1 Worker ずつ次の形式で `apply` を実行する。`<hash>` は
直前の同一 Worker の `plan` に出た fingerprint を使う。
root 変更が必要で、その表記を確認済みの場合だけ
`--allow-root-change` を追加する。

```sh
node scripts/workers-builds-config.mjs apply \
  --worker formforth \
  --plan-hash <hash> \
  --approve apply:formforth:<hash>
```

`apply` は承認文字列と現在状態・希望設定を照合し、書き込む直前に再取得する。
承認文字列は保持対象の状態にも結び付く。再取得後に状態が変わっていれば
PATCH 前に停止する。ただし API に ETag/CAS がないため、再取得後から
PATCH までの同時変更は完全には防げない。
変更があれば既存 production trigger と宣言した variable だけを PATCH し、
再取得して、保持される trigger/変数を含む承認済みの期待状態と照合する。
書き込み後に API エラーや照合失敗が起きた場合は、GET だけの再取得を
最善努力で行い、状態を部分的または不明として報告する。再試行せず、
Dashboard と plan で全設定を確認してから新たに承認する。
Cloudflare API に公開された条件付き更新機構が
見当たらないため、再取得後から PATCH までの競合は完全には排除できない。
2 回の PATCH の間で失敗すると一部だけ保存され得る。
このスクリプトは Cloudflare 上の build 対象 commit との一致を検証したり、
build を開始したりはしない。

設定を反映した後は、別途承認された手順で対象 commit の build と公開状態を
確認する。build log、生成バージョン、active deployment、各 Custom Domain、
公開 HTTPS の内容を照合する。履歴と残る受け入れ条件は
[本番公開と Workers Builds](workers-builds-operations.md) に記録する。

API 仕様: [Workers Builds API guide](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/)、
[trigger update](https://developers.cloudflare.com/api/resources/workers_builds/subresources/triggers/methods/update/)、
[environment variable upsert](https://developers.cloudflare.com/api/resources/workers_builds/subresources/triggers/subresources/environment_variables/methods/upsert/)。
preview コマンドは [Build branches](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/)
と [Builds API guide](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/) を参照。
