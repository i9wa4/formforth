# Issuing, switching and retiring Workers Builds tokens

Do not delete the old token yet. Four Preview settings still refer to it, and the permissions to check it are missing (see "Retirement decision of 2026-12-03 JST").

The scope is the three Workers that serve `formforth.com`, `workbench.formforth.com` and `daikimawatari.formforth.com`. Before you work, check the saved Cloudflare settings and the [production release procedure](production-release-procedure.md). The setting values in this document are a baseline for reproduction. They are not an instruction to overwrite the saved settings in bulk. Record the actual course of events, with dates and evidence, in the [operations log](workers-builds-operations.md).

## 1. Keep two kinds of token apart

| Purpose                                             | Issuer and permissions                                                                                                                                                                                                                                                                                | Where it is used                                                                                                  |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Operations API token that reads and writes settings | Owned by the user. Workers Builds Configuration Edit and Workers Scripts Read on the target account. To check DNS and the like, add the matching read permission as needed.                                                                                                                           | Reading, writing and verifying settings through the settings API. It is not the credential Builds uses to deploy. |
| Workers Builds build token                          | Owned by the user. Start from the Worker-level Editor permission that deploying the existing Worker needs, then decide the permissions that are really needed by checking the actual deploy command and bindings. If you change Domains & Routes, also check Workers Routes Write on the target zone. | Each Worker's production settings, Preview base settings and individual Preview settings in Cloudflare.           |

The build token that Cloudflare generates automatically has broad permissions: Workers Scripts, KV, R2, Workers Routes on all zones, and more. Check what it is for, and choose a custom token with only the scope you need. Creating or adding a target Worker needs other permissions. Do not paste token values, account IDs, Worker tags or full API responses into the repository, pull requests or logs.

## 2. Before you change anything, record what is referenced and where to go back

Before you issue a token and tie it to the settings, take an inventory of the target account, the three Workers and every place that uses a token, including places you will not change. Match these against each other:

- the list of saved build-token records;
- each Worker's production and Preview base settings;
- the detailed settings of the individual Previews, fetched to the last page.

Do not treat the records the operations API can see as the list for the whole account. Also ask a privileged owner about the original user token's owner, permissions and other uses. If any scope cannot be checked, stop the switch.

For **each setting** you change, keep these in an access-restricted work record:

- the Worker;
- whether it is production, a Preview base setting or an individual Preview;
- the Preview ID and branch;
- the non-secret build-token record UUID it refers to now;
- the reference after the change;
- the last good build, deploy, active version and public host.

Do not infer an individual Preview's override from the base settings. Keep the old build-token record and the original user API token valid until the recovery check is done.

## 3. Issue and store safely

1. As a Cloudflare user with the right permissions, open **My Profile > API Tokens > Create Token**. Issue the operations token and the build token separately. Give each a name that shows its purpose, the target account, Workers and zones, and the permissions it needs. Decide the expiry and the IP restriction to suit the execution environment. Record the renewal date and the owner in the management ledger.
2. The token value is shown only once. Save it in an approved secret store. Do not leave it in shell history, screenshots, issues or documents. Check that an operations token is valid with Cloudflare's token verify API. For a build token, review the actual permissions and targets before you save it.
3. In the Cloudflare Dashboard, read the existing values at **Workers & Pages > the target Worker > Settings > Build**. If the GitHub App connection is needed, approve `i9wa4/formforth` only. For all three Workers the production branch is `main`. The root directories are `/apps/formforth`, `/apps/workbench` and `/apps/daikimawatari`, in that order. The build command is each app's `pnpm run build`. For the deploy command, match the saved Wrangler command against the `wrangler` settings. Check the Preview command, the watch paths, the variables and the Git connection from what you read, and do not change unrelated values.
4. Only for the settings whose old reference you recorded in the previous section, set the intended build token in the production and Preview base settings under Build settings. Check `PNPM_VERSION=12.9.0` in both build environments. An individual Preview can have a token override that differs from the base settings, so list and match each Preview's settings too. After you save, read each setting back. Do not read a secret value that is absent from the API response as "not set".

A change to `previews_base_config` normally applies to Previews created after the change. Existing Previews each hold their own copy of the settings, so read their details one by one and update only the ones that need it. The API option `?patch_existing_previews=true` also applies the change to all existing Previews. Treat it as an independent change. In section 2, record each Preview's old token-record UUID and override first, and check the targets, the diff and the settings to keep.

To plan settings with the CLI, follow the [settings steps](workers-builds-repo-config.md) of the Workers Builds settings issue (<https://github.com/i9wa4/formforth/issues/72>). If the mapping of the existing triggers is not settled, do not run `apply`.

## 4. Check after issuing

1. Record the change, the full commit SHA you adopt, the last good version of each of the three Workers, and the release route. GitHub Actions only checks. Do not run Workers Builds and a manual Wrangler release in parallel as production writers.
2. Put the reviewed SHA on `main`. In each Worker's production build log, confirm the same SHA, a successful build, a successful deploy and the generated version. Also confirm the build and deploy of the Preview on the target branch. On a failure, follow [Cloudflare's Builds troubleshooting](https://developers.cloudflare.com/workers/ci-cd/builds/troubleshoot/), and check the token choice and the build variables. `Retry` uses the settings of that moment.
3. Confirm that each Worker's active deployment uses the generated version at 100%. Check the HTTPS responses of the three hosts, DNS, Domains & Routes, TLS, the title and the main text, following the [production release procedure](production-release-procedure.md). A successful build alone does not complete the release.

## 5. Decide whether to retire the old token, and switch

1. Repeat the inventory of section 2 just before the switch. Fetch `GET /accounts/{account_id}/builds/tokens` to the last page, and identify the saved build-token records that the operations API credentials can see. Check the target Workers with `GET /accounts/{account_id}/workers/scripts`. For each Worker, record the production and Preview base references with `GET /accounts/{account_id}/builds/workers/{tag}`. Fetch each Worker's Preview list to the last page, and also read **each Preview's detailed settings**. Do not call a token unreferenced from a list count alone. Also record the range you could read and the API permissions.
2. Find every production setting, Preview base setting, individual Preview override and other use that refers to the old token, and record each record UUID from before the change in the work record. Keep the old build-token record and the original user token valid. Switch the Previews you need to the new token. Stop or tidy the Previews you do not need, as operations decide. Read the settings back. Confirm successful Preview builds on the target branch and production builds, the deploys and the public responses. Also check the old token's other uses with their owner.
3. In Cloudflare's user API token list or in a privileged Dashboard, check the original user token's owner, permissions, usage and the other services that use it. If the operations API token has no permission for `GET /user/tokens`, stop here and hand over to a privileged owner. Do not go around the permission control with other credentials.
4. Only when no reference to the old token remains, the exact-SHA build, deploy, active version and public host checks after the switch and the recovery check are done, and no other use exists, the owner retires it. The API that deletes a build-token record saved in Builds is `DELETE /accounts/{account_id}/builds/tokens/{build_token_uuid}`. Treat revoking the original user API token as a separate operation. Do not assume that deleting one also revokes the other. After the deletion, check the saved settings and the next build again, and record the date and time, the target and the check results.

If any of the references, the owner, the permissions, the other uses or the Previews is unchecked, do not delete.

## 6. When something goes wrong

If the build, deploy or public check fails after the switch, stop later changes and automatic retries. Put **all the settings you changed** (production, Preview base settings and each individual Preview override), as recorded in section 2, back to their original build-token record UUIDs, each one. Read each setting back and confirm it matches the old reference. Keep the old record and the original user API token valid. Then run the build and deploy again with the full target SHA, and check again the generated version, the 100% active deployment, and the HTTPS and main content of the public hosts. Do not call it done after you put back only the setting that failed. Do not retire either old token during the recovery check.

If the Worker version itself is also bad, choose the good version you recorded beforehand in the Cloudflare Dashboard at **Workers & Pages > Worker > Deployments**, press **Rollback**, and run the same public checks. Rolling back only the version leaves the wrong token binding in Builds, and the next build fails again. Also check the compatibility of bindings and static assets. The next `main` build may publish the change again, so record the conditions to resume builds and who is responsible. Check separately that a real rollback succeeds.

## 7. Retirement decision of 2026-12-03 JST

The operations API credentials we used saw 2 saved build-token records. We could not check the count for the whole account. The production and Preview base settings of the three Workers and 9 individual Previews refer to the current shared token. But 4 individual Previews refer to the old token, and all of them had auto-build enabled. They are: `issue-70-unify-minimal-site-design` of `formforth` and `workbench`, and the same branch and `issue-72-manage-cloudflare-worker-builds` of `daikimawatari`. `GET /user/tokens` with the operations token returned HTTP 403, code 9109, so the original user token's owner, permissions and usage are also unchecked. **We have not deleted the old token.** The Preview references above and the missing permissions block the retirement.

## 8. Cloudflare primary sources

- [Create an API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [Workers Builds API and required permissions](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/)
- [Build settings and build tokens](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
- [Worker-level permissions](https://developers.cloudflare.com/workers/authorization/workers/)
- [API to delete a build token record](https://developers.cloudflare.com/api/resources/workers_builds/subresources/tokens/methods/delete/)
- [Worker rollbacks](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
