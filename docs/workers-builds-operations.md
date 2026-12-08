# Production release of FormForth and Workers Builds

All three Workers are live and tied to a successful Workers Builds run of the same SHA. The operations checklist (<https://github.com/i9wa4/formforth/issues/66>) as a whole is still FAIL. What is left is listed in "Goal of the three Workers and what remains to check".

For issuing, switching and retiring tokens, see the [Workers Builds token runbook](cloudflare-builds-token-runbook.md). The re-check of 2026-12-03 JST found 4 individual Previews with auto-build enabled that still refer to the old token. We have not deleted the old token.

Observation dates recorded: 2026-10-04 16:08 JST, 2026-12-01 09:43 JST, 2026-12-03 00:55 and 01:31-01:38 JST, and 2026-12-06 JST (the tracing example after the merge of the slide-deck migration pull request, <https://github.com/i9wa4/formforth/pull/129>).

This document records the repository settings and the production state checked on 2026-10-04, 2026-12-01, 2026-12-03 and 2026-12-06, by date. It keeps the state that is already live apart from the settings that the move to Workers Builds still leaves open. The production target is the Cloudflare account the user confirmed. We do not write account identifiers or credentials here.

## 1. Release route checked on 2026-10-04

The three apps were released by hand with Wrangler from a clean `main` at commit `0bcd0a22f61181601f94b7698cf6fa2786ebdf39`, using `pnpm --dir apps/<app> run deploy` of each app. Each `wrangler.jsonc` declares the Worker name and the Custom Domain. `wrangler deployments status` on 2026-10-04 showed these new versions, each 100% active.

| App                  | Worker          | Public host                   | Active version                         |
| -------------------- | --------------- | ----------------------------- | -------------------------------------- |
| `apps/formforth`     | `formforth`     | `formforth.com`               | `7948995c-2c52-47f7-a80f-f898c2955530` |
| `apps/workbench`     | `workbench`     | `workbench.formforth.com`     | `cdf51a90-7f8d-44cd-9ce4-a108f1bcb0e9` |
| `apps/daikimawatari` | `daikimawatari` | `daikimawatari.formforth.com` | `a7e7e355-76ac-4421-9805-93a8b5ed7395` |

```mermaid
flowchart LR
  main["GitHub main"]
  apps["apps/formforth<br/>apps/workbench<br/>apps/daikimawatari"]
  checks["GitHub Actions<br/>checks only"]
  manual["2026-10-04<br/>manual Wrangler deploy"]
  workers["formforth / workbench / daikimawatari<br/>each Worker's new version is 100% active"]
  hosts["formforth.com<br/>workbench.formforth.com<br/>daikimawatari.formforth.com"]
  builds["Workers Builds<br/>connection and auto release not verified"]

  main --> apps
  main --> checks
  apps --> manual --> workers --> hosts
  main -. "candidate for later setup" .-> builds
```

The manual steps above show how this release was done. They do not show a continuous auto-deploy setup. The GitHub Actions workflows in the repository at the time checked Root's build and preview-consumer, Workbench's WebKit, and Daiki's build and page contract. None of the workflows as of 2026-10-04 had a production deploy step. This check did not prove that Cloudflare has no other write route.

## 2. Checks after release

On 2026-10-04 we fetched each host over public HTTPS. `curl -f` with TLS host name verification succeeded for all of them. Each returned HTTP 200 and certificate verification result `0`. The page `<title>` values were `FormForth`, `Workbench` and `Daiki Mawatari`, in that order. The SHA-256 of each fetched top-page HTML matched the `dist/index.html` of the matching local production build.

| Host name                     | SHA-256 of the local and public HTML                               |
| ----------------------------- | ------------------------------------------------------------------ |
| `formforth.com`               | `76df6704950a84f1a3a6884baf1f72aed4d6fef543f7cedf804c71817f4347cb` |
| `workbench.formforth.com`     | `6105977cc2f04e5575038cbba698f5b07a0a53249782fd757187e3f9314c268e` |
| `daikimawatari.formforth.com` | `19586ffb1199d6f7d854d5b8821815106ea0bc75660eee8a040fa6f374b77cc1` |

The public DNS A answers of the same day resolved all three hosts to the Cloudflare edge IPs `104.21.30.94` and `172.67.172.181`. The certificate that was actually served was issued by Google Trust Services `WE1`. The validity periods, in UTC:

| Host name                     | Validity (UTC)                             |
| ----------------------------- | ------------------------------------------ |
| `formforth.com`               | 2026-10-04 05:59:08 to 2027-01-02 06:58:47 |
| `workbench.formforth.com`     | 2026-10-04 05:56:46 to 2027-01-02 06:56:43 |
| `daikimawatari.formforth.com` | 2026-10-04 05:59:08 to 2027-01-02 06:58:47 |

So the public-side checks of DNS, HTTPS and content passed. Not checked: the DNS record types and values in the Cloudflare Dashboard, the Worker ownership in Domains & Routes, and the state of Edge Certificates in the admin screen. Do not treat the public-side checks alone as proof of these in-account settings.

In the local checks, Workbench's article ID and table-of-contents checks and build, Daiki's build and page-contract checks, and Root's build all passed. Root's `check:preview-consumer` failed on macOS at exit because it read the Linux `/proc/<pid>/cmdline`. We do not record that check as passed. We checked separately Root's production build, the active versions and the match of the public HTML.

## 3. Auto-release setup state as of 2026-10-04

| Item                | What was confirmed as of 2026-10-04                                                                                                                                 | What was unverified or unfinished then                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GitHub Actions      | The Root, Workbench and Daiki workflows are checks-only in the repository. `wrangler deploy` and the reference to a Cloudflare deploy secret are removed from Root. | Whether a production write route exists outside the repository.                                                                                                          |
| Workers Builds      | These three releases were manual Wrangler. There is no accepted run in which Builds produced a commit SHA, a build log and a generated version.                     | For the three Workers: the Git connection, production branch, build/deploy settings, preview, watch path and first build. Reading back the existing Cloudflare settings. |
| GitHub App          | No new App permission was granted this time.                                                                                                                        | The permissions actually requested, restricting access to `i9wa4/formforth` only, and the security acceptance.                                                           |
| API and build token | `CLOUDFLARE_API_TOKEN` and `CF_API_TOKEN` are not in the local shell. The manual release used Wrangler's existing OAuth login.                                      | Choosing, permissions, storage, renewal and retirement of a user-scoped token for the Builds settings API and of a narrowly scoped build token for deploy.               |
| DNS and certificate | Public DNS and the TLS certificate in service are healthy, as above.                                                                                                | The exact DNS records in the Dashboard, the Custom Domain assignment and the state of Edge Certificates.                                                                 |
| Single write source | No Actions workflow in the repository has an automatic production deploy step.                                                                                      | Keeping the production write source unique after Builds is enabled, and the operation that stops manual Wrangler releases.                                               |
| Rollback            | We recorded the three new version IDs released this time.                                                                                                           | Choosing the earlier good version, the owner, the trigger, the steps, and a real test of the recovery check.                                                             |
| Review              | This document and the release evidence were recorded by the person doing the work.                                                                                  | An independent review and fixing its findings.                                                                                                                           |

According to [Cloudflare's Builds API steps](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/), the first GitHub App authorization is done in the Dashboard, and the API setup needs a user-scoped token with Workers Builds Configuration Edit and Workers Scripts Read. The permissions of the auto-generated build token in [the Builds configuration material](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) cover Workers Scripts, KV, R2, Workers Routes of all zones and more. We do not adopt it unconditionally. The working environment at the time had no way to operate an authenticated Dashboard, and the earlier read of the GitHub installation API returned HTTP 401. We did not take Wrangler's OAuth credentials and reuse them for API calls.

## 4. Check before the switch, 2026-12-01 09:43 JST

At this time we checked the active Cloudflare versions, the public responses, and the checks of [the profile-move pull request](https://github.com/i9wa4/formforth/pull/77). What follows is that day's observation. It does not show the current Cloudflare settings or the public state of newer changes.

| Worker          | Version running at 100% in production  | Public response                                               |
| --------------- | -------------------------------------- | ------------------------------------------------------------- |
| `formforth`     | `7948995c-2c52-47f7-a80f-f898c2955530` | `formforth.com/` returned HTTP 200                            |
| `workbench`     | `cdf51a90-7f8d-44cd-9ce4-a108f1bcb0e9` | `workbench.formforth.com/` returned HTTP 200                  |
| `daikimawatari` | `a7e7e355-76ac-4421-9805-93a8b5ed7395` | `daikimawatari.formforth.com/` returned HTTP 200, no redirect |

The head of that pull request was `17240963e6dc63c48639281bb385cb2497a13754`. The GitHub Actions and the `formforth` Cloudflare check succeeded. The `workbench` and `daikimawatari` Cloudflare checks failed. The `formforth` Preview of the same SHA matched the commit hash of the Build API. We confirmed HTTP 200 for `/` and `/daikimawatari/`, and the trailing slash in the canonical URL and `og:url` of the latter. This is Preview evidence for the profile-move plan, which is not in use now. Do not use it to accept the current three-site layout.

The production Builds settings of `formforth` and `workbench` had a new build token and `PNPM_VERSION=12.9.0` saved. A manual Preview of a different SHA for `workbench` succeeded in build and deploy, but the commit hash in the Build API was empty. The production trigger and auto-build of `daikimawatari` were enabled. The three Workers shared the same Git connection. The old token also remained in the Preview settings, so we needed to check what it referred to. We have not re-checked the current values of these settings and tokens.

On 2026-12-01 we did not re-check the public DNS and TLS, nor the details of DNS, Domains & Routes and Edge Certificates in the Dashboard. Do not treat the 2026-10-04 results above as results of 2026-12-01. Still unfinished then: a real check of the single production write source, the owner, and the rollback target and steps.

## 5. Release state, 2026-12-03 00:55 JST

[The release pull request of the three minimal sites](https://github.com/i9wa4/formforth/pull/85) was merged into `main` at commit `58d53e6760c485094dba94bffb2d8f42b6f99c9d`. Reading back [the checks of that commit](https://github.com/i9wa4/formforth/commit/58d53e6760c485094dba94bffb2d8f42b6f99c9d/checks): the GitHub Actions `Build` and `Build and validate` succeeded. For Workers Builds, `formforth` and `workbench` succeeded and `daikimawatari` failed.

At 2026-12-02 15:55 UTC we fetched `/` over public HTTPS. All three hosts returned HTTP 200 with no redirect. We compared the public content with the source of the same commit:

| Host                          | Public content                                                                                 | What this check shows                                                                      |
| ----------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `formforth.com`               | The title and heading are `Formforth`, and the body is `Shape what matters. Move it forward.`. | Matches the minimal page. The match of the active version and the build SHA is unverified. |
| `workbench.formforth.com`     | The title and heading are `Workbench`, and the body is `A place to tinker. Room to wander.`.   | Matches the minimal page. The match of the active version and the build SHA is unverified. |
| `daikimawatari.formforth.com` | The profile is shown, but the Zenn link is the old `https://zenn.dev/uma002`.                  | The `https://zenn.dev/i9wa4` of the same commit is not reflected.                          |

The check conclusion alone cannot settle why the Workers Builds run of `daikimawatari` failed. The Preview creation for the Daiki Worker in the same pull request (<https://github.com/i9wa4/formforth/pull/85>) also had an `Authentication error`, but we do not conclude that it caused this production build failure. Wrangler 4.123.0 in this working session is not authenticated. On the other hand, the official verification GET of the saved operations token returned active at 2026-12-02 15:54 UTC, and a read of the account limited in scope is in progress. We do not record the token value. At this point we had not finished matching the saved Builds settings in the Cloudflare Dashboard, the active version, the Custom Domain assignment, and the current DNS and certificate values. Do not treat an HTTPS response alone as confirming them. The real check of the single production write source, the rollback target and the steps was also unfinished.

Until we have evidence that all three Workers were released from the same target SHA, **the operations checklist (<https://github.com/i9wa4/formforth/issues/66>) is FAIL**. For the order of release and settings checks, see the [production release procedure](production-release-procedure.md).

## 6. Production switch check, 2026-12-03 01:31-01:38 JST

At 2026-12-02 16:31 UTC we matched Cloudflare's active deployment, the version running at 100%, and the commit SHA of the build derived from that version. All three Workers were tied to a successful build of the merge commit `58d53e6760c485094dba94bffb2d8f42b6f99c9d` of [the same release pull request](https://github.com/i9wa4/formforth/pull/85).

| Worker          | Active deployment                      | Version at 100%                        | Matching successful build              |
| --------------- | -------------------------------------- | -------------------------------------- | -------------------------------------- |
| `formforth`     | `71dfeaac-b326-4dc2-9fee-9c3608d0b88b` | `2f7b7af4-2b67-4d6c-b8ec-78f7385a60ad` | `0dd20fb0-f915-4716-8d1d-add117bbba37` |
| `workbench`     | `20a736c7-8915-4ea2-a88d-0e083b7833cb` | `45882171-6150-44d1-8c68-a675a8549096` | `10df05ed-058c-45ee-baf2-e397650d0401` |
| `daikimawatari` | `5c0065a2-e090-4f8c-88af-fd1aa0fde082` | `d2a82818-c6f7-47e0-a37d-8a45cd92ad39` | `682e3274-3b6f-417a-853b-5b362cc8d25d` |

Each public HTTPS `/` returned HTTP 200. `formforth.com` has the title and heading `Formforth`, and `workbench.formforth.com` has `Workbench`. Both pages have 0 links. `daikimawatari.formforth.com` has the title and heading `Daiki Mawatari` and the new Zenn link `https://zenn.dev/i9wa4`. It does not contain the old `uma002`.

An independent read-only check at 2026-12-02 16:38 UTC showed these results:

- The authoritative NS of public DNS are `jessica.ns.cloudflare.com` and `viddy.ns.cloudflare.com`.
- The A/AAAA answers of all three hosts point to the Cloudflare edge.
- Cloudflare's zone GET is active/full. The DNS records GET showed a proxied AAAA `100::` with automatic TTL for each of the apex, Workbench and Daiki.
- All three hosts passed TLS 1.3 host name verification. The Google Trust Services WE1 certificate had a matching SAN and was valid until 2027-03-02.
- Each `/` returned HTTPS 200 and `text/html`.

The Daiki Worker's earlier build failed with `packages field missing or empty` on pnpm 9.10.0 at the automatic dependency install. The other two Workers had succeeded with the production setting `PNPM_VERSION=12.9.0`. For the Daiki Worker only, we saved the same non-secret variable in the Cloudflare Builds production and Preview base settings, and confirmed both by reading them back. The other Builds settings were kept by this change. A rerun of the target SHA succeeded at 2026-12-02 16:28:22 UTC and tied to the Daiki Worker's active version above. We did not use a source change of the Daiki app for this production switch.

At present, the build token references in the production and Preview base settings of all three Workers point to the same shared token UUID, which is in use. To look into retiring the old token, we tried Cloudflare `GET /user/tokens` read-only with the saved, valid operations token. It returned HTTP 403, code `9109`. We could not get the user token list, and we have not deleted the old token. Confirming the shared reference alone does not tell us whether deleting a user-owned token is safe.

This check completed the matching, for all three Workers, of a successful build of the same SHA, the active version, and public DNS, TLS, HTTPS and page content. The GitHub Actions on the merged `main` are checks-only in both workflows, with `contents: read` and no deploy step or Cloudflare secret reference. The running versions are tied to Workers Builds. Still unchecked: that no other write source or manual Wrangler release exists on the account side, the state of Domains & Routes and Edge Certificates in the Dashboard, a real test of the rollback target, permissions and steps, and the safe retirement of the old token. **The production release check succeeded. The whole operations checklist (<https://github.com/i9wa4/formforth/issues/66>) is FAIL.** An independent review and the check of the remaining operations gates are still needed.

## 7. Goal of the three Workers and what remains to check

The current target is three independent apps, Workers and host names released from `main`:

| App                  | Worker          | Public host name              |
| -------------------- | --------------- | ----------------------------- |
| `apps/formforth`     | `formforth`     | `formforth.com`               |
| `apps/workbench`     | `workbench`     | `workbench.formforth.com`     |
| `apps/daikimawatari` | `daikimawatari` | `daikimawatari.formforth.com` |

The pull request that moved the profile to `/daikimawatari/` of Formforth (<https://github.com/i9wa4/formforth/pull/77>), and the two-Worker settings pull request stacked on it (<https://github.com/i9wa4/formforth/pull/83>), are not used for the current goal. We keep only their check results, as the dated history above.

This change does not plan to retire Workers, host names, Builds triggers or tokens.

The successor settings proposal of the Workers Builds settings issue (<https://github.com/i9wa4/formforth/issues/72>) was merged into `main` by the release pull request (<https://github.com/i9wa4/formforth/pull/85>). But merging into the repository does not prove that the saved Cloudflare settings changed. The successor proposal did not adopt a narrow watch path while the dependencies of the shared root files were unverified, and it made `*` the candidate for all three Workers. The old trigger and build variable list APIs may omit `result_info`, which shows completeness, so we do not treat the rows we fetched as the whole. We do not move on to accepting the applied settings until we have checked the per-Worker settings API and the mapping to the old triggers, how Previews are handled, and how far secret values cannot be read back. Do further authenticated GETs and settings changes only after a safe authentication route and a permission check at run time.

1. Read each Worker's saved Git connection, the production and Preview triggers, the branch, the root directory, the watch path, the build and deploy settings, and what the variables and tokens are for. Compare them with the settings proposal of that issue in the repository. Check that the trigger list is complete and the identifiers of the targets.
2. For each future target commit SHA, match the intended Worker's build log, generated version, active deployment, Custom Domain, and public HTTPS and content. The same-SHA evidence of the three Workers this time is recorded above.
3. Public DNS, TLS and the Cloudflare zone and DNS records API are checked, as above. Separately match the state of Domains & Routes and Edge Certificates in the Dashboard.
4. Decide and verify how to keep the production write source single, how to treat manual Wrangler releases, the owner, and the rollback target and steps. Fix the findings of the independent review of the current change.

Saving Cloudflare settings, rerunning a build and deploying each need a check, before running, of the target Worker, the full commit SHA, the settings diff and the effect on production. Follow the approval and permission controls at run time, and record the result. The observation history in this document does not mean approval to run. We checked the production release of the same SHA, and public DNS, TLS and the zone and DNS records API, as above. Not checked: other write sources on the account side, Domains & Routes and Edge Certificates in the Dashboard, rollback, and the safe retirement of the old token. **The production release check of the three Workers succeeded. The whole operations checklist (<https://github.com/i9wa4/formforth/issues/66>) is FAIL.**

## 8. Tracing a merged commit to its public route (issue 122)

This section records how to trace, after a merge into `main`, which commit reached which public route. The tracing issue is <https://github.com/i9wa4/formforth/issues/122>. On 2026-12-06 at 18:39 JST we decided to use no Cloudflare credentials for now, and to check with GitHub check-runs and public page fetches. The session directing the work made that decision, based on the user's policy of 18:24 JST: "do not ask about anything except big-picture decisions". With this method we can only tell that the build of that commit succeeded and that the content reached the public route. For the acceptance decision, which includes checking the active deployment, follow "Acceptance after release" in the [production release procedure](production-release-procedure.md). The record in this section alone does not complete it.

```mermaid
flowchart LR
  sha["GitHub merge SHA"]
  check["Workers Builds check-run<br/>(the check-run URL contains the build ID)"]
  version["Cloudflare version ID<br/>(on hold)"]
  live["content of the public route"]
  sha --> check --> version --> live
```

| Stage           | What to look at                                                                                                                                         | Can GitHub alone confirm it?                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1. Merge SHA    | `gh pr view <PR> --json mergeCommit --jq .mergeCommit.oid`                                                                                              | Yes                                                                                                                    |
| 2. Build        | The `conclusion`, `started_at`, `completed_at` and `html_url` of the check-runs `Workers Builds: formforth` / `workbench` / `daikimawatari` of that SHA | Yes. But wait time and run time cannot be separated (the speed issue, <https://github.com/i9wa4/formforth/issues/121>) |
| 3. Version      | The version ID of Cloudflare's active deployment, and the commit SHA of the build derived from that version                                             | No. On hold. It needs a one-time read-only permission from the user                                                    |
| 4. Public route | Fetch the changed detail pages, the lists and `/rss.xml` over public HTTPS and match them with the local `dist`                                         | Yes                                                                                                                    |

### 8.1. Steps for the checks that GitHub alone can do

1. Fetch the check-runs of the SHA. If several runs have the same name (for example reruns), look only at the latest run of each name.

   ```sh
   gh api repos/i9wa4/formforth/commits/<SHA>/check-runs \
     --jq '[.check_runs[]] | group_by(.name) | map(max_by(.started_at))[]
           | {name, app: .app.slug, status, conclusion, started_at, completed_at, url: .html_url}'
   ```

   Confirm that the three `Workers Builds: <worker>` are `completed` / `success`. The GitHub Actions checks have path filters. `Build` (`.github/workflows/daikimawatari-build.yml`, `apps/daikimawatari/**`) and `Build and validate` (`.github/workflows/deploy.yml`, `apps/formforth/**`) do not appear when the change does not reach their paths. It is normal for an Actions check to be missing because of a path filter. But if `Workers Builds: <worker>` is missing, investigate it as a possible trigger failure.

2. Fetch the changed routes. Check the presence of a redirect and the final URL while discarding the body. Check `<html lang>`, `rel="canonical"` and `<title>` by fetching the body separately.

   ```sh
   curl -sSL -o /dev/null -w '%{http_code} %{num_redirects} %{url_effective}\n' https://<host>/<route>/
   curl -sSL https://<host>/<route>/ | grep -E '<html lang|rel="canonical"|<title>'
   ```

   `<host>` is the public host name of the changed Worker (`formforth.com`, `workbench.formforth.com`, `daikimawatari.formforth.com`). Confirm HTTP 200, 0 redirects, `lang` and a self-referencing canonical, and the expected `<title>`.

3. Confirm that the lists and `/rss.xml` contain the URL of the new article or slide.

4. Record the time of the check (UTC) and, if the update was late, how late. Do not confuse cache or propagation delays with a failed trigger.

Worked example: for `d4ba68cc9e8dface53d93cb92b5decccde37da68` on `main`, the merge commit of the slide-deck migration pull request (<https://github.com/i9wa4/formforth/pull/129>), merged at 2026-12-06 01:08 UTC, we ran steps 1 to 3 above at about 09:35 UTC.

- Check-runs: `Workers Builds: daikimawatari` (<https://github.com/i9wa4/formforth/runs/145899650806>), `Workers Builds: formforth` (<https://github.com/i9wa4/formforth/runs/145899041482>), `Workers Builds: workbench` (<https://github.com/i9wa4/formforth/runs/145898881635>), and GitHub Actions `Build` (<https://github.com/i9wa4/formforth/actions/runs/47591508029>). All four were `completed` / `success`. That pull request changed only `apps/daikimawatari/**`, so `Build and validate` did not appear.
- Public routes: six pages at `https://daikimawatari.formforth.com/slides/<slug>/` (`2025-05-22-midas-cursor-tips`, `2025-11-07-tamesare-data-sapporo-opening`, `2025-11-07-tamesare-data-sapporo-uma-chan`, `2026-03-05-multi-agent-orchestration`, `2026-03-06-kenro-py`, `2026-10-15-terminal-night-3-tmux`) returned HTTP 200, `lang="ja"`, a self-referencing canonical and the expected `<title>`. All six appeared in the `/slides/` list and in `/rss.xml`.
- Unchecked (open): the version ID of stage 3. The time from the merge until the content reached the public route (the propagation window). This example was checked about 8.5 hours later, and we did not measure whether there was a delay. A real check of the manual recovery steps.

### 8.2. Cloudflare version ID (on hold)

Stage 3 is on hold. Reading a version ID needs Cloudflare-side credentials. By the decision of 2026-12-06 18:39 JST above, we neither issue nor use them until the import of the old articles (the content move issue, <https://github.com/i9wa4/formforth/issues/105>) is done.

About the saved operations token: the last check was an official verification GET that returned active at 2026-12-02 15:54 UTC (see the record of 2026-12-03 above). This section did not check its state after that. While the decision stands, we **do not use** this token to read version IDs. Follow the [Workers Builds token runbook](cloudflare-builds-token-runbook.md) for issuing, switching and retiring.

In future, only when the user gives a one-time read-only permission, we ask the user to read it back. Attach the target Worker, the merge SHA and the check-run URL to the request. Keep the permission to the minimum (read of the deployments and versions of the target Worker only. No writes, no build reruns, no settings changes). Keep it short-lived (the same day as that work), and revoke it when the read-back is done. Do not put the token in this repository.

A manual re-release or a rollback is an exception. Do it only when (A) or (B) holds, and always (C):

- (A) The `Workers Builds: <worker>` of the target SHA failed or did not start, and a rerun does not fix it.
- (B) The public route keeps returning old content. A timed fetch record exists.
- (C) The user has approved that operation.

Even when the conditions are met, before the operation follow the rule above ("Saving Cloudflare settings, rerunning a build and deploying each need a check, before running, of the target Worker, the full commit SHA, the settings diff and the effect on production ...") and the checks in the [production release procedure](production-release-procedure.md).

### 8.3. Open items

- `code 10013`: a reported Cloudflare error. We have not yet identified the request, the target Worker, the build or the response context where it happened, and its cause is unchecked (reading the build log needs Cloudflare permissions). We also do not assert a link to the delay of the content import pull request (<https://github.com/i9wa4/formforth/pull/115>).
- The delay in reflection (the propagation window) and the manual recovery steps have not been measured or checked for real.
- This section alone does not close the tracing issue (<https://github.com/i9wa4/formforth/issues/122>).

### 8.4. Candidate for later

If the build embeds the environment variable `WORKERS_CI_COMMIT_SHA` in the pages, we can check the commit from the public content without Cloudflare permissions. We have not yet confirmed that this variable exists in the Workers Builds build environment. We do not adopt it until we do.

## 9. Evidence in the repository

- `.github/workflows/deploy.yml`, `.github/workflows/daikimawatari-build.yml`
- `apps/formforth/wrangler.jsonc`, `apps/workbench/wrangler.jsonc`, `apps/daikimawatari/wrangler.jsonc`
- Each app's `package.json` and lockfile
- [App boundaries](decisions/0001-namespace-and-app-boundaries.md)
