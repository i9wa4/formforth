# FormForth の本番公開と Workers Builds

記録した観測日: 2026-10-04 16:08 JST、2026-12-01 09:43 JST

この文書は、リポジトリの設定と、2026-10-04 および 2026-12-01 に確認した本番状態を日付別に記録する。
公開済みの状態と、Workers Builds への移行で残っている設定を分ける。
本番先は利用者が確認した Cloudflare アカウントだが、アカウント識別子や
認証情報はここに記載しない。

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
当時リポジトリにあった GitHub Actions は、Root の build と preview-consumer、
Workbench の WebKit、Daiki の build とページ契約を検証した。
2026-10-04 時点の各 workflow に本番デプロイ手順はなかった。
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

| 項目 | 2026-10-04 時点で確認できたこと | 当時の未確認・未完了 |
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

## 2026-12-01 09:43 JST の切替前確認

この時点で Cloudflare の稼働バージョンと公開応答、
[PR #77](https://github.com/i9wa4/formforth/pull/77) のチェックを確認した。
以下はその日の観測であり、現在の Cloudflare 設定や新しい変更の公開状態を示さない。

| Worker | 本番で 100% 稼働していたバージョン | 公開応答 |
| --- | --- | --- |
| `formforth` | `7948995c-2c52-47f7-a80f-f898c2955530` | `formforth.com/` は HTTP 200 |
| `workbench` | `cdf51a90-7f8d-44cd-9ce4-a108f1bcb0e9` | `workbench.formforth.com/` は HTTP 200 |
| `daikimawatari` | `a7e7e355-76ac-4421-9805-93a8b5ed7395` | `daikimawatari.formforth.com/` は HTTP 200。リダイレクトなし |

当時の PR #77 head は `17240963e6dc63c48639281bb385cb2497a13754`。
GitHub Actions と `formforth` の Cloudflare チェックは成功し、
`workbench` と `daikimawatari` の Cloudflare チェックは失敗していた。
同じ SHA の `formforth` Preview は Build API の commit hash と一致し、
`/` と `/daikimawatari/` の HTTP 200、後者の canonical URL と
`og:url` の末尾スラッシュを確認した。これは現在採用していない
プロフィール移設案の Preview 証跡であり、現在の3サイト構成の受け入れには使わない。

`formforth` と `workbench` の production Builds 設定には、新しい build token と
`PNPM_VERSION=12.9.0` が保存されていた。`workbench` の別 SHA の手動 Preview は
build と deploy に成功したが、Build API の commit hash は空だった。
`daikimawatari` の production trigger と自動 build は有効だった。
3 Worker は同じ Git 接続を共有していた。旧 token は Preview 設定にも残り、
参照先の確認が必要だった。これらの設定と token の現在値は再確認していない。

12 月 1 日には公開 DNS・TLS と Dashboard の DNS、Domains & Routes、
Edge Certificates の詳細を再確認していない。上の 2026-10-04 の結果を
12 月 1 日の検証結果として扱わない。単一の本番書き込み元、
担当者、ロールバック先と手順の実地確認も未完了だった。

## 3 Worker の目標と残る確認

現在の対象は、`main` から公開する次の3つの独立したアプリ、Worker、ホスト名である。
プロフィールを Formforth の `/daikimawatari/` に移す PR #77 と、
その上に積まれた2 Worker 設定の PR #83 は、現在の目標に使わない。
両 PR のチェック結果は上記の日付付き履歴としてのみ残す。

| アプリ | Worker | 公開ホスト名 |
| --- | --- | --- |
| `apps/formforth` | `formforth` | `formforth.com` |
| `apps/workbench` | `workbench` | `workbench.formforth.com` |
| `apps/daikimawatari` | `daikimawatari` | `daikimawatari.formforth.com` |

この変更では Worker、ホスト名、Builds trigger、token の退役を計画しない。

2026-12-02 時点の #72 は、3 Worker の設定をリポジトリで管理するための
**ローカル提案**であり、Cloudflare の保存済み設定には反映していない。
後継案では共有ルートファイルの依存関係を未確認のまま狭い watch path を
採用せず、3 Worker とも `*` を候補にした。旧 trigger と build variable の
一覧 API は完全性を示す `result_info` を省略し得るため、取得した行だけで
全件と判断しない。Worker 単位の設定 API と旧 trigger の対応、Preview の
扱い、secret 値を読み戻せない範囲を確認するまで、設定反映の受け入れには
進まない。認証付きの追加 GET と設定変更は、それぞれ安全な認証経路と
実行時の権限確認を経てから行う。

1. 各 Worker の保存済み Git 接続、production と Preview の trigger、
   branch、root directory、watch path、build・deploy 設定、変数と token の
   用途を読み取る。リポジトリの #72 設定案との差分を比較し、
   trigger 一覧の完全性と対象の識別子を確認する。
2. 対象の完全な commit SHA ごとに、意図した Worker の build log、
   生成バージョン、active deployment、Custom Domain、公開 HTTPS と内容を
   照合する。3 Worker それぞれで同じ SHA の証跡を記録する。
3. 公開 DNS・TLS と Dashboard の DNS、Domains & Routes、
   Edge Certificates を新たに確認する。10 月の証跡だけで現在の状態を
   確定しない。
4. 本番書き込み元を一つに保つ運用、手動 Wrangler 公開の扱い、
   担当者、ロールバック先と手順を決めて検証する。
   Guardian/critic の現行変更に対するレビュー指摘を解消する。

Cloudflare 設定の保存、build の再実行、デプロイには、対象 Worker、
完全な commit SHA、設定差分、本番への影響を実行前に確認し、
実行時の承認・権限制御に従って結果を記録する。
この文書の観測履歴は実行の承認を意味しない。3 Worker の現在の設定、
同じ SHA の本番公開、アカウント内設定、ロールバックの受け入れは未完了。
**3 Worker の運用チェックリスト: FAIL**。

## リポジトリ内の根拠

- `.github/workflows/deploy.yml`、`.github/workflows/daikimawatari-build.yml`
- `apps/formforth/wrangler.jsonc`、`apps/workbench/wrangler.jsonc`、
  `apps/daikimawatari/wrangler.jsonc`
- 各アプリの `package.json` と lockfile
- [アプリ境界](decisions/0001-namespace-and-app-boundaries.md)
