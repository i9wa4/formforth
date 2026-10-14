# FormForth の本番公開と Workers Builds

最終確認: 2026-10-04 16:08 JST

この文書は、リポジトリの設定と、2026-10-04 に実測した本番状態を記録する。
公開済みの状態と、Workers Builds への移行で残っている設定を分ける。
本番先は利用者が確認した Cloudflare アカウントだが、アカウント識別子や
認証情報はここに記載しない。

2026-10-14 に追加した既存 Workers Builds 設定の manifest と、読み取り中心の
照合手順は [Workers Builds のリポジトリ管理](workers-builds-repo-config.md) を参照。
以下の 2026-10-04 時点の実測記録は、その後の Cloudflare 設定を証明しない。

2026-10-13 の `daikimawatari` と、別途示された `formforth` の過去の
Workers Build は、clone 後の自動 pnpm install 中に
`ERROR packages field missing or empty` で失敗した。各アプリの
`pnpm-workspace.yaml` に root package を明示する修正候補、個々の
build の証拠、PR #73 の failed 通知との区別は上記の文書に記録した。
これらの失敗を成功した自動公開として扱わない。

## 現在の公開経路

3 つのアプリは、コミット
`0bcd0a22f61181601f94b7698cf6fa2786ebdf39` のクリーンな `main`
から、各アプリの `pnpm --dir apps/<app> run deploy` を使って
Wrangler で手動公開した。各 `wrangler.jsonc` に Worker 名と
Custom Domain の宣言がある。2026-10-04 の `wrangler deployments status`
では、次の新しいバージョンがそれぞれ 100% active だった。

| アプリ | Worker | 公開ホスト名 | 稼働バージョン |
| --- | --- | --- | --- |
| `apps/formforth` | `formforth` | `formforth.com` | `7948995c-2c52-47f7-a80f-f898c2955530` |
| `apps/workbench` | `workbench` | `workbench.formforth.com` | `cdf51a90-7f8d-44cd-9ce4-a108f1bcb0e9` |
| `apps/daikimawatari` | `daikimawatari` | `daikimawatari.formforth.com` | `a7e7e355-76ac-4421-9805-93a8b5ed7395` |

```mermaid
flowchart LR
  main["GitHub main"]
  apps["apps/formforth<br/>apps/workbench<br/>apps/daikimawatari"]
  checks["GitHub Actions<br/>検証のみ"]
  manual["2026-10-04<br/>手動 Wrangler deploy"]
  workers["formforth / workbench / daikimawatari<br/>各 Worker の新バージョンが 100% active"]
  hosts["formforth.com<br/>workbench.formforth.com<br/>daikimawatari.formforth.com"]
  builds["Workers Builds<br/>接続・自動公開は未検証"]

  main --> apps
  main --> checks
  apps --> manual --> workers --> hosts
  main -. "将来の設定候補" .-> builds
```

上の手動操作は今回の公開方法を示す。継続的な自動デプロイ設定を示すものではない。
リポジトリにある GitHub Actions は、Root の build と preview-consumer、
Workbench の WebKit、Daiki の build とページ契約を検証する。
現在の各 workflow に本番デプロイ手順はない。
Cloudflare 側に別の書き込み経路がないことまでは、この確認では証明していない。

## 公開後の検証

2026-10-04 に各ホストを公開 HTTPS で取得した。TLS のホスト名検証を含む
`curl -f` がすべて成功し、HTTP 200、証明書検証結果 `0` を返した。
ページの `<title>` は順に `FormForth`、`Workbench`、
`Daiki Mawatari`。取得したトップページ HTML は、対応する
ローカル production build の `dist/index.html` と SHA-256 が一致した。

| ホスト名 | ローカルと公開 HTML の SHA-256 |
| --- | --- |
| `formforth.com` | `76df6704950a84f1a3a6884baf1f72aed4d6fef543f7cedf804c71817f4347cb` |
| `workbench.formforth.com` | `6105977cc2f04e5575038cbba698f5b07a0a53249782fd757187e3f9314c268e` |
| `daikimawatari.formforth.com` | `19586ffb1199d6f7d854d5b8821815106ea0bc75660eee8a040fa6f374b77cc1` |

同日の公開 DNS の A 応答では、3 ホストとも Cloudflare の edge IP
`104.21.30.94` と `172.67.172.181` に解決した。
実際に配信された証明書の発行者は Google Trust Services `WE1`。
証明書の有効期間は UTC で次のとおり。

| ホスト名 | 有効期間（UTC） |
| --- | --- |
| `formforth.com` | 2026-10-04 05:59:08 ～ 2027-01-02 06:58:47 |
| `workbench.formforth.com` | 2026-10-04 05:56:46 ～ 2027-01-02 06:56:43 |
| `daikimawatari.formforth.com` | 2026-10-04 05:59:08 ～ 2027-01-02 06:58:47 |

これで公開側の DNS・HTTPS・内容の検証は通過した。
Cloudflare Dashboard の DNS レコード種別と値、Domains & Routes の
Worker 所有関係、Edge Certificates の管理画面上の状態は未確認。
公開側の検証だけで、これらのアカウント内設定を確定したとは扱わない。

ローカル検証では Workbench の記事 ID・目次チェックと build、
Daiki の build とページ契約チェック、Root の build が通過した。
Root の `check:preview-consumer` は macOS 上の終了処理で
Linux の `/proc/<pid>/cmdline` を参照して失敗した。
そのチェックを通過したとは記録せず、Root の production build、
稼働バージョン、公開 HTML の一致を別に確認した。

## 自動公開の設定状況

| 項目 | 2026-10-04 時点で確認できたこと | 未確認・未完了 |
| --- | --- | --- |
| GitHub Actions | Root、Workbench、Daiki の workflow はリポジトリ上で検証専用。Root から `wrangler deploy` と Cloudflare デプロイ secret の参照を除去済み。 | リポジトリ外に存在する本番書き込み経路の有無。 |
| Workers Builds | 今回の 3 公開は手動 Wrangler。Builds による commit SHA、build log、生成バージョンの受け入れ実績はない。 | 3 Worker の Git 接続、production branch、build/deploy 設定、preview、watch path、初回 build。既存の Cloudflare 側設定の読み返し。 |
| GitHub App | 今回は新たな App 権限を付与していない。 | 実際に要求される権限、`i9wa4/formforth` だけへのアクセス制限、セキュリティ受け入れ。 |
| API・build token | 手元の shell に `CLOUDFLARE_API_TOKEN` と `CF_API_TOKEN` はない。Wrangler の既存 OAuth 認証で手動公開した。 | Builds 設定 API 用の user-scoped token と、用途を絞った deploy 用 build token の選定・権限・保管・更新・廃止。 |
| DNS・証明書 | 公開 DNS と配信中の TLS 証明書は上記のとおり正常。 | Dashboard 内の正確な DNS レコード、Custom Domain の割当、Edge Certificates の状態。 |
| 単一書き込み元 | リポジトリ内の Actions に自動本番デプロイ手順はない。 | Builds を有効化した後の本番書き込み元の一意性と、手動 Wrangler 操作を止める運用。 |
| ロールバック | 今回公開した 3 つの新バージョン ID を記録した。 | 以前の正常バージョンの選定、担当者、発動条件、手順、復旧確認の実地検証。 |
| レビュー | この文書と公開証跡は作業者が記録した。 | Guardian/critic のレビューと指摘の解消。 |

[Cloudflare の Builds API 手順](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/)
では、GitHub App の初回認可を Dashboard で行い、API 設定には
Workers Builds Configuration Edit と Workers Scripts Read を持つ
user-scoped token が必要とされる。
既存接続を利用できる Worker に新たな初回認可は不要。
2026-10-13 の `daikimawatari` の build は repository の clone 後に
`pnpm install` で失敗しており、その時点では Git 接続が機能していた。
現在の接続状態と `formforth`、`workbench` の接続状態は未確認。
[Builds の設定資料](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
にある自動生成 build token の権限は Workers Scripts、KV、R2、
全ゾーンの Workers Routes などに及ぶ。これを無条件には採用しない。
2026-10-04 の作業では認証済み Dashboard を操作する手段がなく、
以前の GitHub installation API の読み取りは HTTP 401 だった。
2026-10-14 には既存 Wrangler OAuth 認証を使った GET で Workers Scripts
一覧を確認したが、3 Worker の Builds trigger 一覧はすべて HTTP 403
だった。Cloudflare 設定への書き込み、build の再実行、deploy はしていない。

## 残る設定と完了条件

1. 各既存 Worker の Builds trigger と Git 接続を読み取りで確認し、
   `i9wa4/formforth` への利用可能な接続は再利用する。接続がない、または
   利用できない Worker に限り Cloudflare Workers and Pages GitHub App の
   実際の権限を確認し、必要な認可を対象 repository に限定して行う。
   権限が受け入れられない場合は、別の公開方式を選ぶ。
2. 3 つの既存 Worker ごとに、[現在の manifest](../config/workers-builds.json)
   に記載した `main`、アプリの root directory、build/deploy コマンド、
   build variable、watch path を実際の Workers Builds 設定と照合する。
   preview と token も別途読み返す。manifest は**提案値**であり、
   現在 Cloudflare に保存済みと確認した値ではない。
3. 各 Worker で意図した commit の controlled build を 1 回実行し、
   build log、生成バージョン、active deployment、Custom Domain、
   公開 DNS・証明書・HTTPS・内容を照合する。Dashboard 内の
   DNS・Domains & Routes・Edge Certificates も読み返す。
4. 切替中と切替後の本番書き込み元を一つに保つため、手動公開を止める時点、
   担当者、ロールバックするバージョンと手順を記録して検証する。
   Guardian/critic のレビューで残る指摘を解消する。

この手順は未完了の設定を示すもので、Connect や Save and Deploy の
実行承認を意味しない。現時点で 3 ホストの公開は確認済みだが、
Workers Builds・アカウント内設定・単一書き込み元・ロールバック・レビューの
受け入れは未完了。**元のチェックリスト: FAIL**。

## リポジトリ内の根拠

- `.github/workflows/deploy.yml`、`.github/workflows/workbench-webkit.yml`、
  `.github/workflows/daikimawatari-build.yml`
- `apps/formforth/wrangler.jsonc`、`apps/workbench/wrangler.jsonc`、
  `apps/daikimawatari/wrangler.jsonc`
- 各アプリの `package.json` と lockfile
- [アプリ境界](decisions/0001-namespace-and-app-boundaries.md)
