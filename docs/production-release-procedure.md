# Production release of the three sites

Release one Worker at a time, from one fixed commit. Accept a release only when Cloudflare shows the same SHA and the same version.

For issuing, switching and retiring Workers Builds tokens, see the [token runbook](cloudflare-builds-token-runbook.md).

Observed: 2026-12-02 23:07 JST. Scope: the three independent Workers `formforth`, `workbench` and `daikimawatari`, and their three hosts. This document records the order of work for the next release and the current blockers. Earlier release evidence is in the [Workers Builds operations log](workers-builds-operations.md). Settings candidates and CLI limits are in the [repository management steps](workers-builds-repo-config.md) for the Workers Builds settings issue (<https://github.com/i9wa4/formforth/issues/72>).

## 1. Measured on 2026-12-02

| Host                          | HTTPS `/`        | What it shows, and the change that is not live                                                                               |
| ----------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `formforth.com`               | 200, no redirect | Shows `FormForth`, the theme switch, and Japanese and English text. The local one-line English change `f6d4294` is not live. |
| `workbench.formforth.com`     | 200, no redirect | Shows links to articles and the podcast. The local landing-only change `9edf9e6` is not live.                                |
| `daikimawatari.formforth.com` | 200, no redirect | Shows the independent profile. Not compared with the latest local change.                                                    |

`wrangler whoami` in this session returned "You are not authenticated". The environment variables `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and `CF_ACCOUNT_ID` were also unset. So this time we could not read the saved Workers Builds settings, the current Worker versions or the last build SHA. A 200 response does not prove that the settings are right or that a new change was deployed.

## 2. Fix the source to release

1. Pick one commit that merges the changes adopted for the three sites. Record its full SHA and the output of `git status --short`. The originals `f6d4294`, `9edf9e6` and `3a269b6` (from the settings issue, <https://github.com/i9wa4/formforth/issues/72>) were prepared on separate branches. Check by diff that they are merged into the adopted commit. Do not release before the needed changes are in.
2. On that commit, run `git diff --check`, then `pnpm --dir apps/<app> build` for each app. Workbench produces only `dist/index.html`. Check that its title and English text are as expected.
3. For the settings proposal of that issue, run `node scripts/workers-builds-config.mjs validate` and `node --test scripts/workers-builds-config.test.mjs`. The candidate values are in `config/workers-builds.json`. They are not the saved Cloudflare settings.

## 3. Read the saved Cloudflare settings

Connect to the target account through an approved authentication route, and check the login with `wrangler whoami`. Do not copy credentials, full responses or secret variable values into logs or documents. If you cannot authenticate, stop here and hand over to an environment with the right permissions.

Run `node scripts/workers-builds-config.mjs plan --worker <name>` for each of the three Workers. Compare these with what Cloudflare returns:

- the Worker name and immutable tag;
- the Git connection;
- the production and preview settings;
- the root directory and the build and deploy commands;
- the branch and the watch path;
- the variable names and the value hashes.

Do not treat a list that lacks `result_info` as complete. Do not use `apply` of the settings issue's CLI unless the old trigger UUIDs can be matched, independently, to the per-Worker settings. Record the current values, the candidate settings, the diff and the Preview retention result for the three Workers. Only then decide whether to write.

## 4. Change settings and release

First fix these: the Workers to change, the full SHA of the target commit, the settings diff, the build that will fire, the release target and the rollback target. Saving settings to Cloudflare, starting a build and a manual deploy each need a diff check first. Follow the approval and permission controls at run time. Do not change the Git connection or Previews on a guess.

With Workers Builds: confirm in each Worker's production build log the target SHA, the successful build and deploy, and the generated version. With a manual release: from the same clean target commit, run `pnpm --dir apps/<app> run deploy` for each app, and record the version that Cloudflare reports. Do not change the three Workers at once. Verify the next section for one Worker before you move to the next. To avoid two production writers, record the release route you chose and the point at which manual releases stop.

## 5. Acceptance after release

In Cloudflare, confirm that each Worker's active deployment is at 100% on the intended version. Match the Custom Domain assignment against the public HTTPS `/`, and record the HTTP status, the redirect target, the title and the main text.

- `formforth.com`: expect `Formforth` and `Shape what matters. Move it forward.`
- `workbench.formforth.com`: expect `Workbench` and `A place to tinker. Room to wander.`
- `daikimawatari.formforth.com`: compare with the expected values of the adopted profile implementation.

Also compare the public HTML with the production build of the target commit.

Record a Workers Builds success only when each Worker's build log shows the target SHA and its generated version equals the active deployment. A public response alone is not enough. Check DNS, Domains & Routes and the TLS certificate again, and add the result with a date to the [operations log](workers-builds-operations.md). On a failure, do not move to the next Worker. Roll back to the good version recorded beforehand, and repeat the same checks.
