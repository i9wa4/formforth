# Workers Builds のリポジトリ管理

3 つの既存 Worker（`formforth`、`workbench`、`daikimawatari`）の
Cloudflare **Workers Builds** 設定候補を
[`config/workers-builds.json`](../config/workers-builds.json) に記録する。
GitHub Actions は検証専用であり、この手順にはデプロイ用 workflow を追加しない。
manifest が実際の Cloudflare 設定と一致することは、認証付きの `plan` で
読み返すまで確定しない。リポジトリをマージするだけでは Cloudflare 設定は変わらない。

## 設定対象と境界

manifest は各 Worker の既存 production trigger の app root、build/deploy
コマンド、`main`、watch path、`PNPM_VERSION` と
`SKIP_DEPENDENCY_INSTALL` の 2 つの build variable を宣言する。
manifest の `npx wrangler deploy` は、依頼時に示された既存 Builds の
deploy コマンドとして採用した**提案値**である。2026-10-04 の
手動 Wrangler 公開に使ったアプリの `pnpm run deploy` や、以前の
運用文書の提案コマンドとは別の設定であり、Cloudflare に現在保存された
値とは未照合である。保存済みの値が異なる場合は UI/API で理由と影響を
確認し、差分を承認するまで反映しない。
`PNPM_VERSION=11` は 11 系を選ぶ値であり、パッチ版までは固定しない。
`SKIP_DEPENDENCY_INSTALL=1` と明示的な `pnpm install --frozen-lockfile` は
組にしてある。宣言外の build variable は変更しない。preview trigger が
存在する場合、plan に件数を示し、apply は停止する。preview の root、
build/deploy コマンド、path filter、変数、token 権限は別途レビューが必要で、
この manifest はその実行範囲を承認しない。
root の `/apps/<name>` 形式は Cloudflare の資料にある表記に合わせた候補で、
実際の保存値との違いは変更前に読み返す。

スクリプトは、既存 Worker の tag とちょうど 1 つの `main` trigger、
GitHub の `i9wa4/formforth` 接続、build token を確認する。
未知の追加 trigger、秘密値と衝突する宣言済み variable、欠落した情報があれば停止する。
manifest の Cloudflare account ID、GitHub provider account ID、repo ID、
Worker ごとの connection UUID は未入力（`null`）で、現状の apply は必ず停止する。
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
現在の接続状態と他の 2 Worker の接続状態は未確認である。

## 読み取りと計画

ローカルの構造チェックには Cloudflare 認証情報が要らない。

```sh
node scripts/workers-builds-config.mjs validate
node --test scripts/workers-builds-config.test.mjs
```

Cloudflare 設定の読み取りには、対象アカウント ID と、Workers Builds
設定の読み取りおよび Workers Scripts の読み取りができる user-scoped API token
を環境変数で与える。必要な権限名は実際の Cloudflare UI/API に照らして確認する。
API token やその他の認証情報は、コマンド履歴、issue、ログ、リポジトリへ
記録しない。上記の識別子はレビュー後に manifest へ記録する。

```sh
node scripts/workers-builds-config.mjs plan
node scripts/workers-builds-config.mjs plan --worker formforth
```

既定の `plan` は 3 Worker を読み、GET だけを使う。各差分の現在値は
SHA-256 にして表示し、build variable の平文値は表示しない。
出力には trigger UUID、plan fingerprint、変更候補、存在する variable 名、
preview trigger 数、Cloudflare account ID と Git 接続の ID が含まれる。
これらの識別子は秘密の認証情報ではなく、ローカルの plan に表示され、
確認後に private manifest へ保存される。公開ログや公開 issue には貼らない。
`plan` の実行で認証情報や Cloudflare 設定は保存されない。
build variable 一覧は、API の `result_info` が 1 ページで件数が一致する場合だけ
完全とみなす。メタデータがない、矛盾する、または複数ページを示す場合は停止する。
Cloudflare の資料はページ取得方法を示しておらず、例の件数にも不整合があるため、
その場合は API/UI の実データを確認してから別途対応する。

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
変更があれば既存 production trigger と宣言した 2 variable だけを PATCH し、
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
