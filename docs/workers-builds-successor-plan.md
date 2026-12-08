# Workers Builds successor plan

This successor design was merged into `main` by PR #85 at `58d53e6760c485094dba94bffb2d8f42b6f99c9d`. It uses broad watch paths and includes a missing-variable-metadata regression test. The merge did not apply Cloudflare settings. A later bounded Daiki-only PNPM_VERSION setting repair and same-SHA production retry succeeded; that operation did not use this CLI or clear its inventory gates. The CLI remains fail-closed and is not apply-ready until the inventory and API mapping gates below are satisfied.

## 1. Watch paths

Keep `path_includes: ["*"]` and no excludes for all three Workers until a dependency inventory proves narrower paths safe. The original app-only patterns omit shared root inputs, and the Workers documentation does not establish the slash-matching semantics needed to rely on an app-directory pattern. Broad matching can start extra builds. Narrowing later requires tests for nested files, deleted files, root files, empty pushes, and Cloudflare's large-push matching limits.

Source: <https://developers.cloudflare.com/workers/ci-cd/builds/build-watch-paths/>

## 2. Complete settings model before apply

The current legacy trigger-list `result_info` is optional, and the live protected response omitted it. A variable-list response also omitted `result_info`. Keep apply fail-closed; a single returned page or pinned trigger UUID cannot prove complete inventory. Never treat a missing list marker as an empty list.

The documented Worker-level endpoint `GET /accounts/{account_id}/builds/workers/{worker_tag}` returns `git_repository`, `production_settings`, `previews_enabled`, and `previews_base_config`. Evaluate that model separately from legacy trigger and variable lists. The docs say plain variable values can be returned and secret values are omitted, so inspect only redacted field presence and do not claim secret equality. Existing pre-Worker-Previews connections need a separate migration decision.

Before any write, verify the Worker/account/repository/connection/branch mapping, bind a reviewed plan to a redacted live fingerprint, re-read it immediately before mutation, and read back every comparable field afterward. No apply until that implementation, its tests, and the migration decision are reviewed.

Sources: <https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/> ; <https://developers.cloudflare.com/api/resources/workers_builds/subresources/triggers/methods/list/> ; <https://developers.cloudflare.com/api/resources/workers_builds/subresources/triggers/subresources/environment_variables/methods/list/>

## 3. Local test boundary

The copied original 29 tests cover the legacy validator, including missing trigger-list `result_info`. The successor adds a test proving that missing variable-list `result_info` blocks before any PATCH. Passing mocked tests cannot prove what a live Cloudflare endpoint enumerates.

## 4. API model mapping and migration gate

Cloudflare documents two related surfaces; their fields do not establish a lossless one-to-one migration:

| Required fact             | Worker-level settings API                                                                       | Legacy API currently used by this CLI                                                          | Gate                                                                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Worker identity           | URL uses immutable Worker `script_tag`                                                          | Trigger list uses `external_script_id`, also a Worker tag                                      | Resolve exactly one name-to-tag mapping and keep the pinned tag stable.                                                                                         |
| Repository and branch     | `git_repository` carries provider account ID, repo ID, name, and production `branch`            | Each trigger has `repo_connection` and `branch_includes` / `branch_excludes`                   | Compare stable account/repo IDs and branch; do not infer a connection UUID from the Worker-level shape.                                                         |
| Production build settings | `production_settings` carries command, token UUID, root, watch paths, and build variables       | Production trigger carries settings; a separate variable-list endpoint carries build variables | Preserve token UUID and every omitted setting; use a reviewed field-level patch only after the complete read model is proved.                                   |
| Previews                  | `previews_enabled` and `previews_base_config`; existing Previews have separate IDs and settings | A legacy branch trigger may represent preview behavior                                         | No automatic equivalence. Record legacy or Worker Previews mode and review migration separately.                                                                |
| Secret variables          | Worker-level GET omits secret values                                                            | Legacy variable GET can return `is_secret: true` with `value: null`                            | Preserve names and secret classification; never assert value equality or replace a secret.                                                                      |
| Inventory                 | A single Worker-level settings object                                                           | Trigger and variable lists have optional `result_info`                                         | Neither a single Worker-level object nor an omitted list marker proves all legacy trigger UUIDs or variable names. Verify inventory independently before write. |

Worker-level `GET /accounts/{account_id}/builds/workers/{worker_tag}` is the documented read model for production settings and Preview defaults. Its documented `PATCH` accepts only changed fields, but a variable set to `null` deletes it. A future implementation should read and fingerprint the full comparable Worker-level state, retain account/repo/connection/tag/trigger IDs from verified sources, reGET before PATCH, and compare all readable retained fields afterward. Its write payload must omit `previews_base_config`, `previews_enabled`, `git_repository`, unrelated variables, and secrets unless an independently reviewed migration explicitly requires them. The guide says a `previews_base_config` update affects legacy branch builds for pre-Worker-Previews connections and `patch_existing_previews=true` changes existing Previews, so neither belongs in an implicit production edit.

The current CLI still uses the legacy trigger and variable endpoints. Their response schemas make `result_info` optional, and the protected live responses omitted it. Thus complete legacy inventory is unproved and the current CLI is **not apply-ready**. Do not treat a passing mock test or a pinned UUID set as evidence that a live list is complete. This document specifies a migration gate; it does not implement the Worker-level write path or authorize a credentialed GET.

Official sources: <https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/> ; <https://developers.cloudflare.com/api/resources/workers_builds/subresources/triggers/methods/list/> ; <https://developers.cloudflare.com/api/resources/workers_builds/subresources/triggers/subresources/environment_variables/methods/list/>
