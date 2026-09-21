# FormForth の公開面と Workers Builds 移行境界

最終確認: 2026-09-21 JST

この文書は、リポジトリにある設定と読み取り専用の確認結果を分けて記録する。
Cloudflare の画面で操作するための承認ではない。Workers Builds の移行計画は
Guardian 未承認であり、Dashboard の作成・接続・デプロイ操作は停止したままである。

## 現在の構成

次の図は現在の事実である。実線はリポジトリ内の設定または稼働中の経路を表す。
破線の Worker は `wrangler.jsonc` に記述済みだが、Workers Builds への接続や公開を示さない。

```mermaid
flowchart TB
  repo["GitHub: i9wa4/formforth"]
  rootapp["apps/formforth\nAstro + wrangler.jsonc"]
  wbapp["apps/workbench\nAstro + wrangler.jsonc"]
  daikiapp["apps/daikimawatari\nAstro + wrangler.jsonc"]
  gha["GitHub Actions\nmain push: build + wrangler deploy"]
  wbci["GitHub Actions\nWorkbench WebKit validation"]
  daikici["GitHub Actions\nDaiki build validation"]
  rootworker["Worker: formforth"]
  rootdomain["formforth.com\n稼働中の公開経路"]
  wbconfig["設定のみ\nWorker: workbench\nworkbench.formforth.com"]
  daikiconfig["設定のみ\nWorker: daikimawatari\ndaikimawatari.formforth.com"]

  repo --> rootapp
  repo --> wbapp
  repo --> daikiapp
  repo --> gha
  repo --> wbci
  repo --> daikici
  rootapp --> gha
  gha --> rootworker
  rootworker --> rootdomain
  wbapp -. "設定済み、未接続" .-> wbconfig
  daikiapp -. "設定済み、未接続" .-> daikiconfig
  wbapp --> wbci
  daikiapp --> daikici
```

| 公開面 | リポジトリ内の事実 | 読み取り専用で確認した状態 | 現在のデプロイ担当 |
| --- | --- | --- | --- |
| Root | `apps/formforth` は Worker 名 `formforth` と `formforth.com` を宣言する。 | `formforth.com` は HTTPS で応答している。 | GitHub Actions。`main` への push で build と `wrangler deploy` を実行する。 |
| Workbench | `apps/workbench` は Worker 名 `workbench` と `workbench.formforth.com` を宣言する。 | Workers Builds への接続と公開は未確認。公開済みと扱わない。 | GitHub Actions は WebKit 検証のみ。デプロイ担当はない。 |
| Daiki Mawatari | `apps/daikimawatari` は Worker 名 `daikimawatari` と `daikimawatari.formforth.com` を宣言する。 | Workers Builds への接続と公開は未確認。公開済みと扱わない。 | GitHub Actions は build とページ契約の検証のみ。デプロイ担当はない。 |

`wrangler.jsonc` の Custom Domain 宣言は、公開済みであることや DNS・証明書の成功を
単独では示さない。各 Worker の設定はアプリごとに独立した lockfile と workspace
manifest を持つ。

## 移行の計画

以下は承認待ちの計画であり、現在の状態ではない。目的は、1 Worker に同時に複数の
本番デプロイ書き込み元を持たせないことにある。短い無書き込み保守時間を許容するかは、
リポジトリと Cloudflare の両方を管理する担当者が明示的に判断する。

```mermaid
flowchart TB
  gate["停止中の操作\nWorkbench: Create and deploy を押さない\nRoot: Connect しない"]
  issue["将来の docs/運用 Issue"]
  pr["専用 worktree の PR\nRoot Actions を検証専用へ変更"]
  lastga["最後の旧 Actions run を確認\nmerge 後の run は検証専用と確認"]
  root["1. Root Workers Builds\nformforth を接続・検証"]
  wb["2. Workbench Workers Builds\n接続・検証"]
  daiki["3. Daiki Workers Builds\n接続・検証"]
  actions["GitHub Actions\n3 アプリの検証を維持"]
  builds["Workers Builds\n承認後の各 Worker の唯一の本番書き込み元"]

  gate --> issue --> pr --> lastga --> root --> wb --> daiki
  pr --> actions
  root --> builds
  wb --> builds
  daiki --> builds
```

1. Root の GitHub Actions デプロイ手順を、検証を残したまま別 PR で取り除く。
   Issue を先に作り、`issue-worktree-create <issue_number>` で専用 worktree を作る。
2. 旧 Actions の最後の本番 run を、merge 前の `main` SHA で完了させる。merge 後は
   YAML と run を読み、検証だけであることを確認する。
3. Root Worker `formforth` を既存 Worker として Workers Builds に接続する。Build、
   バージョン、Custom Domain、DNS、証明書、HTTPS を確認する。
4. Root の受け入れ後に Workbench、次に Daiki Mawatari を同じ基準で進める。

Root の既存 Worker 接続画面で「Connect」が直ちにデプロイするかは、この確認では
未観測である。安全性はその挙動を推測せず、GitHub Actions の本番デプロイ担当を先に外し、
Workers Builds を接続するまで有効化しない手順で保つ。

## 判断基準と停止条件

- Workbench の新規 import 画面では **Create and deploy / Save and Deploy** を押さない。
  Root Worker では **Connect** しない。
- Worker ごとに、本番へ書き込める経路は常に 1 つ以下にする。切替中の無書き込み時間は、
  担当者が期間とロールバック連絡先を記録してから許容する。
- 各初回デプロイでは、意図した `main` SHA、build metadata、active version、
  Domains & Routes の所有関係、DNS の CNAME 競合、証明書、HTTPS 応答を記録する。
- Workbench と Daiki Mawatari は設定済みであっても、上記の確認を終えるまで公開済みと告知しない。

## 参照するリポジトリ内の根拠

- Root のデプロイ workflow: `.github/workflows/deploy.yml`
- Workbench の検証 workflow: `.github/workflows/workbench-webkit.yml`
- Daiki Mawatari の検証 workflow: `.github/workflows/daikimawatari-build.yml`
- 各 Worker 設定: `apps/formforth/wrangler.jsonc`、`apps/workbench/wrangler.jsonc`、
  `apps/daikimawatari/wrangler.jsonc`
- アプリ境界: `docs/decisions/0001-namespace-and-app-boundaries.md`

## 用語

- **デプロイ担当**: リポジトリの変更から本番 Worker を更新できる、有効な自動経路。
- **Workers Builds**: Cloudflare が Git リポジトリの push から Worker を
  build・deploy する仕組み。
- **Custom Domain**: Worker に接続する独自ホスト名。設定だけでは DNS または証明書の成功を保証しない。
