# FormForth の本番公開と Workers Builds

本番の公開経路の最終確認: 2026-12-01 09:43 JST

この文書は、リポジトリの設定と、2026-10-04 に実測した本番状態を記録する。
直近の切替前の確認結果は「2026-12-01 の切替前確認」に追記する。
公開済みの状態と、Workers Builds への移行で残っている設定を分ける。
本番先は利用者が確認した Cloudflare アカウントだが、アカウント識別子や
認証情報はここに記載しない。

PR #77 のリポジトリ変更では、個人プロフィールをルートサイトの
`/daikimawatari` に移し、専用アプリを廃止する。この文書の
`daikimawatari.formforth.com` と3つの Worker に関する値は
2026-10-04 に観測した**履歴**であり、新URLでの本番公開を示さない。
旧サブドメインと Worker の Cloudflare 側の停止・削除、DNS の整理、
新URLの公開確認は対象と影響を確認しながら実施する。リダイレクトは作成しない。

## 2026-10-04 に確認した公開経路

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
2026-10-04 時点の GitHub Actions は、Root の build と preview-consumer、
Workbench の WebKit、Daiki の build とページ契約を検証する。
当時の各 workflow に本番デプロイ手順はない。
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

## 2026-10-04 時点の自動公開の設定状況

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
では、初回の GitHub App 認可を Dashboard で行い、API 設定には
Workers Builds Configuration Edit と Workers Scripts Read を持つ
user-scoped token が必要とされる。
[Builds の設定資料](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
にある自動生成 build token の権限は Workers Scripts、KV、R2、
全ゾーンの Workers Routes などに及ぶ。これを無条件には採用しない。
当時の作業環境には認証済み Dashboard を操作する手段がなく、
以前の GitHub installation API の読み取りは HTTP 401 だった。
Wrangler の OAuth 資格情報を取り出して API 呼び出しに転用していない。

## 2026-12-01 の切替前確認

09:43 JST に Cloudflare の稼働バージョンと公開応答、GitHub の
[PR #77](https://github.com/i9wa4/formforth/pull/77) のチェックを確認した。
この確認は本番切替の完了を示さない。

| Worker | 本番で 100% 稼働するバージョン | 公開応答 |
| --- | --- | --- |
| `formforth` | `7948995c-2c52-47f7-a80f-f898c2955530` | `formforth.com/` は HTTP 200 |
| `workbench` | `cdf51a90-7f8d-44cd-9ce4-a108f1bcb0e9` | `workbench.formforth.com/` は HTTP 200 |
| `daikimawatari` | `a7e7e355-76ac-4421-9805-93a8b5ed7395` | `daikimawatari.formforth.com/` は HTTP 200。リダイレクトなし |

PR #77 の head は `17240963e6dc63c48639281bb385cb2497a13754`。
GitHub Actions と `formforth` の Cloudflare チェックは成功、
`workbench` と `daikimawatari` の Cloudflare チェックは失敗している。
同じ SHA の `formforth` Preview は Build API の commit hash と一致し、
`/` と `/daikimawatari/` の HTTP 200、後者の canonical URL と
`og:url` の末尾スラッシュを確認した。本番の新 URL は未確認。

`formforth` と `workbench` の production Builds 設定には新しい build token と
`PNPM_VERSION=12.9.0` を保存済み。`workbench` の別 SHA の手動 Preview は
build と deploy に成功したが、Build API の commit hash が空で、PR #77 の
同一 SHA の成功証跡にはならない。旧 `daikimawatari` Worker の production
trigger と自動 build は有効なまま。3 Worker は同じ Git 接続を共有するため、
接続全体の削除は対象にしない。旧 token は Preview 設定にも残っており、
参照を解消するまで廃止しない。

切替後の本番書き込み元は Workers Builds の production trigger に一本化する方針。
GitHub Actions は検証を担当する。ほかの書き込み経路の有無を確認し、
手動 Wrangler 公開は切替時の操作として明示的に記録する。
旧 Worker の稼働バージョンを切替前の復旧先として保持し、
新 URL の本番応答と稼働バージョンを確認してから旧経路を整理する。
ロールバック操作と担当者の実地確認は未完了。

**未完了の運用チェックリスト:** PR #77 の失敗チェックの解消、
Guardian の P1 指摘への再受け入れ、2 Worker の同一 SHA の本番公開確認、
旧 Worker と Custom Domain・DNS の影響確認、token 参照の整理と廃止、
Dashboard の DNS・Domains & Routes・証明書状態とロールバック手順の確認。
PR #77 の新経路と PR #83 の2 Worker 設定について、同一 SHA の本番稼働を
受け入れた後、旧 `daikimawatari` 専用 Builds の production・Preview
trigger UUID と build token の参照先を読み取る。対象を特定して旧 Daiki 専用
Builds trigger だけを接続解除し、trigger の不在と新旧の公開経路を再確認する。
この段階では稼働中の旧 Worker・ホスト名と共有 Git 接続を保持する。
旧 token は依存先を再読して参照解消を確認してから廃止する。
公開 DNS と TLS の直近の詳細証跡は上記 2026-10-04 の履歴であり、
12 月 1 日に再検証していない。**切替の受け入れ: FAIL**。

## 移設後の公開目標と残る操作

2026-10-04 に記録した「3 Worker を設定・検証する」手順は、
個人プロフィールの移設によって**失効**した。現行リポジトリの公開目標は
次の 2 Worker である。これはコード上の目標であり、本番に反映済みという
意味ではない。

| Worker | アプリと公開先 | 担当するページ |
| --- | --- | --- |
| `formforth` | `apps/formforth` → `formforth.com` | ルートと `/daikimawatari` |
| `workbench` | `apps/workbench` → `workbench.formforth.com` | Workbench |

1. 2 Worker の保存済み Builds 設定、選択 trigger、失敗中の Build の
   最初のエラーを読み取り専用で確認する。#72 / PR #73 の3 Worker 前提の
   設定案は、この2 Worker 構成と整合させるまで反映・マージしない。
   GitHub App の権限、API token と build token の用途も確認する。
2. 対象の完全な commit SHA について、`formforth` の build と
   deployment、active version、`formforth.com/` と
   `formforth.com/daikimawatari/` の HTTPS・内容を照合する。
   `workbench` は別の Worker として設定・公開状態を確認する。
3. 旧 `daikimawatari` Worker、Custom Domain、DNS レコードの現状と
   影響を読み取り、停止・削除の対象を確認してから整理する。
   旧 URL からのリダイレクトは作成しない。
4. 本番の書き込み元、手動公開を止める時点、担当者、ロールバック先と手順を
   定めて検証し、Guardian/critic のレビュー指摘を解消する。

Cloudflare の設定保存、Build 再実行、デプロイ、旧 Worker・ドメイン・DNS の
停止や削除は、それぞれ対象、完全な SHA、差分と本番影響を確認し、
結果を記録する。2026-10-04 に3ホストの公開を確認した事実は上記のとおりだが、
新 URL の本番公開、旧サブドメインの廃止、2 Worker 構成の受け入れは未確認。
**移設後の運用チェックリスト: FAIL**。

## 2026-10-04 時点のリポジトリ内の根拠

以下の `daikimawatari` 専用 workflow と Worker 設定は今回の移設で
現行ツリーから削除した。履歴の確認には
[`076257b` 時点のツリー](https://github.com/i9wa4/formforth/tree/076257b00fe8ed70db0b1cfce1adf3a6db2140e6)
を使う。

- `.github/workflows/deploy.yml`、`.github/workflows/workbench-webkit.yml`、
  `.github/workflows/daikimawatari-build.yml`
- `apps/formforth/wrangler.jsonc`、`apps/workbench/wrangler.jsonc`、
  `apps/daikimawatari/wrangler.jsonc`
- 各アプリの `package.json` と lockfile
- [アプリ境界](decisions/0001-namespace-and-app-boundaries.md)
