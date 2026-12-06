# FormForth の本番公開と Workers Builds

トークンの発行・切り替え・退役は [Workers Builds のトークン運用手順](cloudflare-builds-token-runbook.md) を参照する。2026-12-03 JST の再調査では、旧 token を参照する auto-build 有効の個別 Preview が 4 件残っていた。旧 token は削除していない。

記録した観測日: 2026-10-04 16:08 JST、2026-12-01 09:43 JST、2026-12-03 00:55・01:31～01:38 JST

この文書は、リポジトリの設定と、2026-10-04、2026-12-01、2026-12-03 に確認した本番状態を日付別に記録する。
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

## 2026-12-03 00:55 JST の公開状況

[PR #85](https://github.com/i9wa4/formforth/pull/85) は `main` のコミット
`58d53e6760c485094dba94bffb2d8f42b6f99c9d` にマージされた。
[同コミットのチェック](https://github.com/i9wa4/formforth/commit/58d53e6760c485094dba94bffb2d8f42b6f99c9d/checks)を読み返すと、
GitHub Actions の `Build` と `Build and validate` は成功、Workers Builds は
`formforth` と `workbench` が成功、`daikimawatari` が失敗だった。

2026-12-02 15:55 UTC に公開 HTTPS の `/` を取得した。3 ホストとも HTTP 200 で
リダイレクトはなかった。公開内容を同コミットのソースと比べた結果は次のとおり。

| ホスト | 公開内容 | この確認で言えること |
| --- | --- | --- |
| `formforth.com` | タイトルと見出しは `Formforth`、本文は `Shape what matters. Move it forward.`。 | 最小ページの内容と一致。active version と build SHA の一致は未確認。 |
| `workbench.formforth.com` | タイトルと見出しは `Workbench`、本文は `A place to tinker. Room to wander.`。 | 最小ページの内容と一致。active version と build SHA の一致は未確認。 |
| `daikimawatari.formforth.com` | プロフィールは表示されるが、Zenn リンクは旧 `https://zenn.dev/uma002`。 | 同コミットの `https://zenn.dev/i9wa4` は未反映。 |

`daikimawatari` の Workers Builds 失敗理由は、チェックの結論だけでは確定できない。
PR #85 での Daiki Preview 作成にも `Authentication error` があったが、
これを今回の production build 失敗の原因とは断定しない。
この worker pane の Wrangler 4.123.0 は未認証。一方、保存済み運用トークンの
公式 verification GET は 2026-12-02 15:54 UTC に active を返し、
権限を絞ったアカウント読み取りが進行中である。トークンの値は記録しない。
この時点で Cloudflare Dashboard の保存済み Builds 設定、active version、
Custom Domain の割当、DNS・証明書の現在値は照合が完了していない。
HTTPS の応答だけでこれらを確認済みとは扱わない。
単一の本番書き込み元、ロールバック先と手順の実地確認も未完了。
3 Worker が同じ対象 SHA から公開された証跡が揃うまで、**#66 の運用チェックリストは FAIL**。
公開と設定確認の作業順は [本番公開手順](production-release-procedure.md) を参照する。

## 2026-12-03 01:31～01:38 JST の本番切替確認

2026-12-02 16:31 UTC に Cloudflare の active deployment、100% 稼働中の
version、version から引いた build のコミット SHA を照合した。
3 Worker とも [PR #85](https://github.com/i9wa4/formforth/pull/85) の
マージコミット `58d53e6760c485094dba94bffb2d8f42b6f99c9d` の
成功ビルドに結び付いた。

| Worker | active deployment | 100% active version | 対応する成功 build |
| --- | --- | --- | --- |
| `formforth` | `71dfeaac-b326-4dc2-9fee-9c3608d0b88b` | `2f7b7af4-2b67-4d6c-b8ec-78f7385a60ad` | `0dd20fb0-f915-4716-8d1d-add117bbba37` |
| `workbench` | `20a736c7-8915-4ea2-a88d-0e083b7833cb` | `45882171-6150-44d1-8c68-a675a8549096` | `10df05ed-058c-45ee-baf2-e397650d0401` |
| `daikimawatari` | `5c0065a2-e090-4f8c-88af-fd1aa0fde082` | `d2a82818-c6f7-47e0-a37d-8a45cd92ad39` | `682e3274-3b6f-417a-853b-5b362cc8d25d` |

公開 HTTPS の各 `/` は HTTP 200。`formforth.com` はタイトルと
見出しが `Formforth`、`workbench.formforth.com` は `Workbench` で、
両ページのリンクは 0 件。`daikimawatari.formforth.com` はタイトルと
見出しが `Daiki Mawatari`、Zenn リンクが新しい
`https://zenn.dev/i9wa4` で、旧 `uma002` は含まれていない。

2026-12-02 16:38 UTC の独立した読み取り確認では、公開 DNS の
authoritative NS は `jessica.ns.cloudflare.com` と
`viddy.ns.cloudflare.com`。3 ホストとも A/AAAA 応答は Cloudflare edge を指し、
Cloudflare の zone GET は active/full、DNS records GET では apex、
Workbench、Daiki の各 proxied AAAA `100::` と TTL 自動を確認した。
3 ホストとも TLS 1.3 のホスト名検証に成功し、Google Trust Services
WE1 の証明書は SAN が一致して 2027-03-02 まで有効だった。
各 `/` は HTTPS 200、`text/html` を返した。

Daiki の先行ビルドは自動依存インストール時に pnpm 9.10.0 で
`packages field missing or empty` と失敗した。他の 2 Worker は
`PNPM_VERSION=12.9.0` の本番設定で成功していた。
Daiki だけ Cloudflare Builds の production と Preview 基本設定に
同じ非 secret 変数を保存し、両方の読み戻しを確認した。
他の Builds 設定はこの変更で維持された。対象 SHA の再実行は
2026-12-02 16:28:22 UTC に成功し、上記の Daiki active version に
結び付いた。Daiki のソース変更は本番切替に使っていない。

現在、3 Worker の production と Preview 基本設定の build token 参照は
同じ稼働中の共有 token UUID を指す。旧 token の退役を調べるため、
保存済みの有効な運用 token で Cloudflare の `GET /user/tokens` を
読み取り専用で試したが、HTTP 403、code `9109` だった。
user token 一覧は取得できず、旧 token は削除していない。
共有参照の確認だけでは user-owned token の削除安全性は判断できない。

この確認で、3 Worker の同一 SHA の成功 build、active version、
公開 DNS・TLS・HTTPS とページ内容の照合は完了した。
マージ済み `main` の GitHub Actions は 2 workflow とも検証専用で、
`contents: read`、deploy step と Cloudflare secret 参照はない。
稼働中の version は Workers Builds に結び付いている。
一方、アカウント側に別の書き込み元や手動 Wrangler 公開がないこと、
Dashboard の Domains & Routes と Edge Certificates の状態、
ロールバック先・権限・手順の実地検証、旧 token の安全な退役は未確認。
**本番公開の確認は成功。#66 の運用チェックリスト全体は FAIL。**
Guardian レビューと残る運用ゲートの確認が必要である。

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

#72 の後継設定案は PR #85 で `main` にマージされた。ただし、リポジトリへの
マージは Cloudflare の保存済み設定への反映を証明しない。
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
2. 今後の対象 commit SHA ごとに、意図した Worker の build log、
   生成バージョン、active deployment、Custom Domain、公開 HTTPS と内容を
   照合する。今回の 3 Worker の同一 SHA の証跡は上記に記録した。
3. 公開 DNS・TLS と Cloudflare zone・DNS records API は上記のとおり確認済み。
   Dashboard の Domains & Routes、Edge Certificates の状態を別途照合する。
4. 本番書き込み元を一つに保つ運用、手動 Wrangler 公開の扱い、
   担当者、ロールバック先と手順を決めて検証する。
   Guardian/critic の現行変更に対するレビュー指摘を解消する。

Cloudflare 設定の保存、build の再実行、デプロイには、対象 Worker、
完全な commit SHA、設定差分、本番への影響を実行前に確認し、
実行時の承認・権限制御に従って結果を記録する。
この文書の観測履歴は実行の承認を意味しない。同じ SHA の本番公開、
公開 DNS・TLS と zone・DNS records API は上記のとおり確認した。
アカウント側の別の書き込み元、Dashboard の Domains & Routes と
Edge Certificates、ロールバック、旧 token の安全な退役は未確認。
**3 Worker の本番公開確認は成功。#66 の運用チェックリスト全体は FAIL。**

## マージ済みコミットから公開ルートまでの追跡（#122）

通常の公開は GitHub だけで動く。`main` へのマージ後、次の 4 段階を順に
たどると、どのコミットがどの公開ルートに届いたかを確認できる。
check が緑でも、公開内容の確認までは終わっていない。
現時点では Cloudflare の認証情報を使わない。標準の確認方法は、GitHub の
check-run と公開ページの取得を組み合わせる方法とする（2026-12-06 JST の決定）。

```mermaid
flowchart LR
  sha["GitHub のマージ SHA"]
  check["Workers Builds の check-run<br/>(build UUID)"]
  version["Cloudflare の version ID"]
  live["公開ルートの内容"]
  sha --> check --> version --> live
```

| 段階 | 何を見るか | GitHub だけで確認できるか |
| --- | --- | --- |
| 1. マージ SHA | `gh pr view <PR> --json mergeCommit` | できる |
| 2. build | その SHA の check-run `Workers Builds: formforth` / `workbench` / `daikimawatari` の `conclusion`、`started_at`、`completed_at`、`html_url` | できる。ただし待ち時間と実行時間は分けられない（#121） |
| 3. version | Cloudflare の active deployment の version ID と、その version から引いた build の commit SHA | できない。保留。利用者からの 1 回限りの読み取り専用の許可が必要 |
| 4. 公開ルート | 変更した詳細ページ、一覧、`/rss.xml` を公開 HTTPS で取得し、ローカル `dist` と照合 | できる |

### GitHub だけでできる確認の手順

1. SHA の check-run を取得する。

   ```sh
   gh api repos/i9wa4/formforth/commits/<SHA>/check-runs \
     --jq '.check_runs[] | {name, status, conclusion, url: .html_url}'
   ```

   3 つの `Workers Builds: <worker>` と GitHub Actions の `Build` が
   すべて `completed` / `success` であることを確認する。
2. 変更したルートを取得する。HTTP 200、`<html lang>`、`rel="canonical"`、
   `<title>` を確認する。

   ```sh
   curl -sSL -w '%{http_code}\n' https://daikimawatari.formforth.com/<route>/
   ```
3. 一覧ページと `/rss.xml` に、新しい記事またはスライドの URL が含まれることを確認する。
4. 確認時刻（UTC）と、反映が遅れた場合は遅れた時間を記録する。
   キャッシュや伝播の遅れを、失敗した trigger と混同しない。

実施例: PR #129 をマージした `main` の `d4ba68c`（2026-12-06 01:08 UTC）で、
上の 1、2、3 を実施した。4 つの check がすべて success で、6 つの
`/slides/<slug>/` が HTTP 200、`lang="ja"`、自己参照 canonical を返し、
`/slides/` 一覧と `/rss.xml` に 6 件とも含まれた。
段階 3（version ID）は保留のため未確認。

### Cloudflare の version ID（保留）

段階 3 は保留する。version ID の読み取りには Cloudflare 側の認証情報が必要で、
現時点では発行しない。#105（旧記事の取り込み）が終わるまでは、GitHub の
check-run と公開ページの取得で公開を確認する。
将来、利用者が 1 回限りの読み取り専用の許可を出した場合に限り、orchestrator
経由で読み戻しを依頼する。依頼には対象の Worker、マージ SHA、check-run の
URL を添える。このリポジトリにはトークンを置かない。

手動の再公開やロールバックは、次の証跡がそろった後の例外手段とする。

- 対象 SHA の Workers Builds が失敗または未開始で、再実行しても直らない。
- 公開ルートが古い内容を返し続ける。時刻つきの取得記録がある。
- 利用者がその操作を承認している。

### 今後の候補

ビルド時に環境変数 `WORKERS_CI_COMMIT_SHA` をページへ埋め込めば、Cloudflare
の権限なしで公開内容から commit を確認できる。この変数が Workers Builds の
ビルド環境に存在することは、まだ確認していない。確認できるまで採用しない。

## リポジトリ内の根拠

- `.github/workflows/deploy.yml`、`.github/workflows/daikimawatari-build.yml`
- `apps/formforth/wrangler.jsonc`、`apps/workbench/wrangler.jsonc`、
  `apps/daikimawatari/wrangler.jsonc`
- 各アプリの `package.json` と lockfile
- [アプリ境界](decisions/0001-namespace-and-app-boundaries.md)
