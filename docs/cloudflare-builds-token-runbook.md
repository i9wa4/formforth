# Workers Builds のトークン発行・切り替え・廃止

対象は `formforth.com`、`workbench.formforth.com`、`daikimawatari.formforth.com` を公開する 3 Worker。Cloudflare の保存済み設定と [本番公開手順](production-release-procedure.md) を確認してから作業する。この文書の設定値は再現用の基準であり、保存済み設定を一括上書きする指示ではない。実際の経過は [運用記録](workers-builds-operations.md) に日付と証跡を残す。

## 1. 二種類のトークンを分ける

| 用途 | 発行主体・権限 | 使用場所 |
| --- | --- | --- |
| 設定を読み書きする運用 API トークン | ユーザー所有。対象アカウントの Workers Builds Configuration Edit と Workers Scripts Read。DNS 等を確認する場合は、その読み取り権限を用途に応じて追加する。 | 設定 API の読み書きと検証。Builds がデプロイする際の資格情報ではない。 |
| Workers Builds の build token | ユーザー所有。既存 Worker のデプロイに必要な Worker 単位の Editor 権限を起点に、実際の deploy command と bindings を照合して必要な権限を決める。Domains & Routes を変更する場合は対象 zone の Workers Routes Write も確認する。 | Cloudflare の各 Worker の production、Preview 基本設定、個別 Preview 設定。 |

Cloudflare が自動生成する build token は Workers Scripts、KV、R2、すべての zone の Workers Routes など広い権限を含む。用途を確認し、必要な範囲のカスタムトークンを選ぶ。対象 Worker の作成や追加を伴う場合は別の権限が必要になる。トークン値、アカウント ID、Worker tag、完全な API 応答をリポジトリ、PR、ログへ貼らない。

## 2. 変更前に参照先と戻し先を記録する

トークンを発行して設定へ結び付ける前に、対象アカウント・3 Worker と、変更対象以外を含む利用先を棚卸しする。保存済み build-token record の一覧、各 Worker の production・Preview 基本設定、ページを最後まで取得した個別 Preview の詳細設定を照合する。運用 API で見える record だけをアカウント全体の一覧と見なさない。元のユーザートークンの所有者・権限・他の利用先も権限のある所有者に確認する。確認できない範囲があれば切り替えを止める。

変更する**各設定**について、Worker、production / Preview 基本設定 / 個別 Preview の区別、Preview ID・branch、現在参照する非秘密の build-token record UUID、変更後の参照先、従来の正常な build・deploy・active version と公開ホストを、アクセス制限のある作業記録へ残す。個別 Preview の override を基本設定から推測しない。旧 build-token record と元のユーザー API token は、復旧検証が終わるまで有効なまま保持する。

## 3. 発行と安全な保管

1. 権限のある Cloudflare ユーザーで **My Profile > API Tokens > Create Token** を開く。運用用と build 用を別々に発行し、目的が分かる名前、対象アカウント・Worker・zone、必要な権限を設定する。有効期限と IP 制限は実行環境に合わせて決め、更新予定日と所有者を管理台帳に記録する。
2. 表示が一度だけのトークン値を承認済みの秘密保管先へ保存する。シェル履歴、スクリーンショット、issue、文書へ残さない。運用トークンは Cloudflare の token verify API で有効性を確認する。build token は保存前に実際の権限と対象をレビューする。
3. Cloudflare Dashboard の **Workers & Pages > 対象 Worker > Settings > Build** で既存の値を読み取る。GitHub App の接続が必要なら `i9wa4/formforth` だけを承認する。3 Worker とも production branch は `main`。root directory は順に `/apps/formforth`、`/apps/workbench`、`/apps/daikimawatari`。build command は各アプリの `pnpm run build`、deploy command は保存済みの Wrangler command と `wrangler` 設定を突き合わせる。Preview command、watch paths、変数、Git 接続は読み取り結果を確認し、無関係な値を変更しない。
4. 前節で旧参照先を記録した設定に限り、Build settings の production と Preview 基本設定に意図した build token を設定する。`PNPM_VERSION=12.9.0` を両方の build 環境で確認する。個別 Preview には基本設定と異なる token override があり得るため、各 Preview の設定も列挙して照合する。設定保存後は各設定を読み返す。secret 値が API 応答に出ないことを、未設定と解釈しない。

`previews_base_config` の変更は、通常は変更後に新しく作られる Preview に適用される。既存の Preview は各自の設定コピーを持つため、個別に詳細を読み取り、必要なものだけ更新する。API の `?patch_existing_previews=true` は既存 Preview 全件にも変更を適用するため、第2節で各 Preview の旧 token-record UUID と override を記録し、対象・差分・保持する設定を確認した独立の変更として扱う。

CLI で設定を計画する場合は [#72 の設定手順](workers-builds-repo-config.md) に従う。既存 trigger の対応が確定しない場合は `apply` を実行しない。

## 4. 発行後の確認

1. 変更対象、採用する完全な commit SHA、3 Worker の従来の正常 version、公開経路を記録する。GitHub Actions は検証用で、Workers Builds と手動 Wrangler を同じ本番公開の書き込み元として並走させない。
2. レビュー済み SHA を `main` に反映し、各 Worker の production build log で同じ SHA、build 成功、deploy 成功、生成 version を確認する。Preview も対象 branch で build と deploy を確認する。失敗時は [Cloudflare の Builds 障害対応](https://developers.cloudflare.com/workers/ci-cd/builds/troubleshoot/) に従い、token の選択と build 変数を確認する。`Retry` はその時点の設定を使用する。
3. 各 Worker の active deployment が生成 version を 100% 使用していることを確認する。3 ホストの HTTPS 応答、DNS、Domains & Routes、TLS、タイトルと主要文言を [本番公開手順](production-release-procedure.md) に沿って検査する。build 成功だけで公開完了としない。

## 5. 旧トークンの退役判定と切り替え

1. 第2節の棚卸しを切り替え直前に再実施する。`GET /accounts/{account_id}/builds/tokens` をページ最後まで取得し、その運用 API の資格情報から見える保存済み build-token record を識別する。`GET /accounts/{account_id}/workers/scripts` で対象 Worker を確認し、各 Worker の `GET /accounts/{account_id}/builds/workers/{tag}` で production と Preview 基本設定の参照を記録する。各 Worker の Preview 一覧をページ最後まで取得し、**各 Preview の詳細設定**も読み取る。一覧の件数だけで未参照と判定しない。読み取れる範囲と API 権限も記録する。
2. 旧 token を参照する production、Preview 基本設定、個別 Preview の override と他の利用先をすべて特定し、各変更前の record UUID を作業記録に残す。旧 build-token record と元のユーザートークンを有効に保ったまま、必要な Preview は新 token へ切り替え、不要な Preview は運用判断に従って停止・整理する。設定を読み返し、対象 branch の Preview build と production build の成功、deploy、公開応答を確認する。旧 token の他の利用先も所有者とともに確認する。
3. Cloudflare のユーザー API token 一覧または権限のある Dashboard で、元のユーザートークンの所有者、権限、使用状況、他サービスの利用先を確認する。運用 API token に `GET /user/tokens` の権限がない場合はここで止め、権限のある所有者へ引き継ぐ。別の資格情報で権限制御を迂回しない。
4. 旧 token の全参照がなく、切り替え後の exact-SHA build・deploy・active version・公開ホストの検証と復旧検証が完了し、他の利用先もないと確認できた場合に限り、所有者が退役を実施する。Builds に保存された build-token record の削除 API は `DELETE /accounts/{account_id}/builds/tokens/{build_token_uuid}`。元のユーザー API token の失効は別の操作として確認する。片方の削除で他方も失効すると推測しない。削除後は保存済み設定と次回 build を再確認し、日時・対象・検証結果を記録する。

参照、所有者、権限、他の利用先、Preview のいずれかが未確認なら削除しない。

## 6. 問題が起きた場合

切り替え後の build・deploy・公開検証に失敗したら後続の変更と自動再試行を止め、第2節に記録した**変更済みの全設定**（production、Preview 基本設定、各個別 Preview override）をそれぞれ元の build-token record UUID に戻す。各設定を読み返して旧参照先との一致を確認し、旧 record と元のユーザー API token は有効なまま維持する。そのうえで対象の完全な SHA で build・deploy を再実行し、生成 version、active deployment の 100%、公開ホストの HTTPS・主要内容を再検査する。失敗した設定だけを戻して完了としない。復旧検証中は両方の旧 token を退役しない。

Worker の version 自体にも問題があれば、Cloudflare Dashboard の **Workers & Pages > Worker > Deployments** から事前に記録した正常 version を選んで **Rollback** し、同じ公開検査を行う。version だけを戻しても Builds の誤った token binding は残り、次の build で再び失敗する。bindings や静的 asset の互換性も確認する。次の `main` build が再び変更を公開し得るため、build の再開条件と担当者を記録する。ロールバックの実地成功は別途確認する。

## 2026-12-03 JST の退役判定

使用した運用 API 資格情報から見えた保存済み build-token record は 2 件であり、アカウント全体の件数は確認できていない。3 Worker の production と Preview 基本設定、個別 Preview 9 件は現行の共有 token を参照する。一方、個別 Preview 4 件は旧 token を参照し、いずれも auto-build が有効だった。内訳は `formforth` と `workbench` の `issue-70-unify-minimal-site-design`、`daikimawatari` の同 branch と `issue-72-manage-cloudflare-worker-builds`。運用トークンでの `GET /user/tokens` は HTTP 403、code 9109 で、元のユーザートークンの所有者・権限・使用状況も未確認。**旧 token は削除していない。** 上記の Preview 参照と権限不足が退役の阻害要因である。

## Cloudflare の一次資料

- [API token の作成](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [Workers Builds API と必要な権限](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/)
- [Build 設定と build token](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
- [Worker 単位の権限](https://developers.cloudflare.com/workers/authorization/workers/)
- [Build token record の削除 API](https://developers.cloudflare.com/api/resources/workers_builds/subresources/tokens/methods/delete/)
- [Worker のロールバック](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
