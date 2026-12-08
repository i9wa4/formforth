# Repository management of Workers Builds

`config/workers-builds.json` records the candidate production Builds settings of the three independent Workers (`formforth`, `workbench` and `daikimawatari`). Each Worker builds `apps/<name>` and is released through the existing Workers Builds. `formforth.com` and `workbench.formforth.com` are minimal landing pages that do not link to each other. `daikimawatari.formforth.com` is an independent profile site. The manifest does not prove what Cloudflare has saved, and merging it changes no setting. GitHub Actions keeps its existing checks-only workflows, and no deploy workflow is added.

## 1. Declared values and unverified values

Each Worker declares `main`, `/apps/<name>`, `pnpm run build`, `npx wrangler deploy`, the watch path `*` (watch all changes) and `PNPM_VERSION=12.9.0`. On 2026-12-03 we saved `PNPM_VERSION=12.9.0` in the Daiki Worker's production and Preview base settings and read it back. We also confirmed a successful build from the same `main` SHA and its active version. Do not infer from this that every other setting matches, or that the old trigger list is complete.

The watch path is `*` because the dependencies of the shared root files are unverified. So every change can start a build. Cloudflare's conditions do not fully isolate builds.

This manifest and the CLI neither declare nor change Preview settings. They check that Preview settings are kept before and after an apply. The fix above was made by another route.

Leave these as `null`: the Cloudflare account ID, the GitHub provider account ID and repo ID, each Worker's Git connection UUID, and the trigger UUID list that is checked independently in the Dashboard. `apply` stops until the values are checked and recorded in the manifest of the private repository. IDs are not credentials, but do not paste them into public issues or logs. Do not store API tokens, build token values or secrets in the repository. Reuse the existing Git connection. Do not delete the triggers or the shared connection of the three Workers.

## 2. Validation and read-only comparison

```sh
node scripts/workers-builds-config.mjs validate
node --test scripts/workers-builds-config.test.mjs
node scripts/workers-builds-config.mjs plan
node scripts/workers-builds-config.mjs plan --worker daikimawatari
```

`validate` and the tests need no credentials. `plan` takes `CLOUDFLARE_ACCOUNT_ID` and a readable user-scoped `CLOUDFLARE_API_TOKEN` from the environment, and uses GET only. The limited read-back of the Cloudflare settings and the production build result of 2026-12-03 are recorded in [production release and Workers Builds](workers-builds-operations.md).

For each of the three Workers, `plan` still shows:

- the Worker tag;
- the production and preview triggers;
- the Git connection;
- the build token reference;
- the build variables;
- the diff between the current values and the candidate values.

It shows current values only as SHA-256, never in plain text. Keep the IDs and diffs it prints local, and do not paste them into public issues. By the API specification, `result_info` of the trigger list can be omitted.

If only the trigger list's `result_info` is omitted and the completeness of the build variable list can be confirmed, `plan` shows provisional information with `trigger_list_complete: false`, but `apply` stops. If `result_info` of the build variable list is omitted or incomplete, `plan` stops with an error before it shows that Worker.

At the first fetch of `apply`, at the re-fetch just before the PATCH, and at the read-back after the write, it proceeds only if the counts show that page 1 holds everything. It does not apply when there is an unknown trigger, `SKIP_DEPENDENCY_INSTALL`, a secret that collides with a declared one, or another Git connection.

The read token and the build/deploy token have different purposes. `apply` needs the user-scoped permission to change Workers Builds settings. Do not guess and widen permissions. Check the actual scope and the saved token reference in Cloudflare.

## 3. Current apply gate

Apply is not ready. The CLI uses the old trigger API and the variable list API. For both, `result_info` may be omitted by the specification, and it was omitted in a protected real-environment read as well. So the CLI cannot prove that a list is complete, and `apply` is not treated as runnable. The per-Worker settings API returns the production settings and the Preview defaults, but do not infer from it a full match with the old trigger UUIDs or connection UUIDs. The mapping table and the migration conditions are in the [successor design](workers-builds-successor-plan.md). GET, PATCH and release against the real environment each need a separate approval.

## 4. Applying to one Worker

Before you run it, record these: the target Worker, the **full target commit SHA**, the diff and fingerprint of the latest `plan`, the saved production/preview trigger settings, the build token and the Git connection. Match the target SHA against the GitHub commit and the build target shown in Cloudflare. The script does not choose a commit, does not start a build and does not check automatically that the SHA matches. Also check beforehand whether the Cloudflare settings change could trigger a build.

Check the fixed IDs and the trigger UUID list and record them in the manifest. Take the target Worker's `plan` again, then apply to the one named Worker only. The `--approve` below makes you type the fingerprint of the latest plan. It is a **guard against CLI mix-ups** and does not create an extra human approval flow. Follow the approval and permission controls at run time.

```sh
node scripts/workers-builds-config.mjs apply \
  --worker daikimawatari \
  --plan-hash <fingerprint-of-the-latest-plan> \
  --approve apply:daikimawatari:<fingerprint-of-the-latest-plan>
```

Add `--allow-root-change` only when you checked the root notation and mean to change it. `apply` fetches the same Worker's state again just before the PATCH, and stops if the diff or the kept items changed. It changes only the existing production trigger and the declared variables. It keeps the Preview, unknown variables and secrets, and the token choice. After the write it reads back the saved state, including the kept items. If it fails midway, it does not retry the PATCH. Check the partial state with GET again and in the Dashboard. The Cloudflare API has no conditional update, so a race between the re-fetch and the PATCH cannot be fully prevented.

After applying, check for each Worker the build log of the target SHA, the generated version, the active deployment and the public HTTPS. Record the result in [production release and Workers Builds](workers-builds-operations.md). Keep the existing Daiki Worker, Custom Domain, DNS and Builds triggers.
