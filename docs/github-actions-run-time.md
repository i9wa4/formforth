# GitHub Actions run time

Document only. No workflow or code changes, and nothing is decided here. The ranked list is for choosing from later.

## 1. Summary

- Only one workflow is long: `daikimawatari-build.yml`. Its job takes a median of 239 s, up from 97 s before the slide footer check was added on 2026-12-07.
- The cause is one step. The headless-Chrome slide footer check ([#165, restore the footer, slide number and progress bar of the original decks](https://github.com/i9wa4/formforth/pull/165)) joined `check:page`. That step now takes a median of 156 s; the Chrome check in it is about 154 s, about 64 % of the job.
- The other three workflows take 6 to 26 s per job. Queue wait is 1 to 2 s everywhere, so runners are not the problem.
- Best idea: run the Chrome check only when decks can be affected. A skipped run saves about 154 s: about 80 s instead of about 240 s (estimated from step times; first measured skip: 87 s, one run: [run 48015462927](https://github.com/i9wa4/formforth/actions/runs/48015462927) of [#176, a resume-only change](https://github.com/i9wa4/formforth/pull/176)). On the last 40 site commits, 8 (about 20 %) would have skipped, so the average saving is about 30 s per run.
- Cloudflare Workers Builds has no stage timing here, but the time from a merge to the check appearing is measured (section 8): for merges unlikely to queue behind the previous one, a median of 55 s for Workbench, 104 s for Formforth and 227 s for Daiki Mawatari, in that order every time. Queue and execution cannot be told apart from GitHub data.

## 2. Ideas, ranked

| Rank | Idea                                                 | Expected saving                                                  | Risk                                     | Based on                                           |
| ---- | ---------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------- |
| 1    | Run the Chrome check only when decks can be affected | about 154 s on about 20 % of runs; about 30 s per run on average | medium (the skip list must be right)     | 8 runs since `47943611385`; 8 of 40 commits        |
| 2    | Cancel superseded pull request runs                  | runner time only, about 240 s per redundant run                  | low                                      | 2 redundant runs in 30 (`daikimawatari-build.yml`) |
| 3    | Build the decks in parallel                          | 15 to 25 s (an estimate)                                         | low to medium                            | not measured in CI                                 |
| 4    | Make the footer check itself faster                  | unknown until profiled                                           | low                                      | 156 s over 226 slides                              |
| 5    | Cache the pnpm store                                 | a few seconds at most; not recommended                           | medium (the cache becomes a build input) | install median 8 s                                 |
| 6    | Skip the runs on pushes to `main`                    | not offered                                                      | removes a safety check; not recommended  | n/a                                                |

Idea 1 saves the most on each run it applies to (154 of 239 s), but only about 20 % of runs qualify, so its average is about 30 s. Ideas 3 and 4 each need one measurement before they can be ranked against it.

1. **Run the Chrome slide check only when decks can be affected.** The check is about 154 s of the 239 s job. Skip it only on a pull request where every changed file is one that cannot change a deck (articles, article pages, resume pages, docs), and run it for anything else, including every push to `main`. Then the job takes about 80 s instead of about 240 s on the runs that qualify (about 20 % of the last 40 commits). This is estimated from step times. The first measured skip took 87 s (one run, so not an average): [run 48015462927](https://github.com/i9wa4/formforth/actions/runs/48015462927), the pull request run of [#176, a resume-only change](https://github.com/i9wa4/formforth/pull/176), where the gate logged that the check was skipped. The estimate: the 239 s median minus about 154 s (the check step is 156 s, and `check:page` took about 2 s before the Chrome check existed). As a cross-check, the job minus the Chrome step is 76 s in run `48011539689` and 79 s in run `48007450332` (77 s, plus 2 s for the other checks), and 65 to 104 s (median about 79 s) in the 8 runs since the check joined. The average saving over all runs is about 30 s: about 20 % of runs times about 154 s. Risk: a file wrongly on the skip list lets a footer problem reach `main`. The check is its own step behind a gate step, apart from `check:page`, and the skip list must follow the repository. Runs on `main` always run the check as a safety net. Built in [#175, run the slide footer check only when a change can affect a deck](https://github.com/i9wa4/formforth/pull/175).
2. **Cancel superseded pull request runs.** Use `concurrency` with `cancel-in-progress` for `pull_request` only, the pattern `nix.yml` already has. This saves runner time, not the time to a green result for the last push. In the sample it is about 200 s per 30 runs. Since the Chrome check was added, each redundant run costs about 240 s. Risk: low. A cancelled run shows as cancelled on the pull request. Keep pushes to `main` out of the group, so every merged commit is still checked. Built in [#174, cancel the older site build run when a pull request gets a new push](https://github.com/i9wa4/formforth/pull/174).
3. **Build the 15 decks in parallel in `scripts/build-slides.mjs`.** The build step has a median of 54 s. The site build (Astro) is a small part of it (about 11 s on a laptop, not measured in CI), so the deck builds are most of it. On a 4-core runner this could save about 15 to 25 s. That is an estimate. One CI run would measure it. Risk: memory use and noisy logs. The build output must stay identical, which a `dist` comparison can show.
4. **Make the footer check itself faster.** Use one browser and several pages instead of loading each slide in turn. Today it costs about 0.7 s per slide. The split between browser start, page load and measurement is unknown. No saving is claimed until it is profiled. It helps only runs that need the check, so it ranks after idea 1.
5. **Cache the pnpm store.** Install has a median of 8 s. A warm cache saves a few seconds at most. The workflows set up Node.js without a cache on purpose (see the `zizmor` note in `deploy.yml`), because a restored cache is an input to the build. Not recommended.
6. **Do not skip the runs on pushes to `main`.** They check the merged result and cost the same as one pull request run. They are listed so that nobody removes them to save time.

## 3. How the numbers were taken

- Source: the GitHub REST API, read only (`actions/workflows/<file>/runs`, then `actions/runs/<id>/jobs` for each run). Nothing was re-run, cancelled or dispatched.
- Taken on 2026-12-08. `main` was `1a8d1154` at measurement time. This branch is based on `ffc3cfba`.
- The latest 30 completed runs of each workflow, or all of them where there are fewer.
- Step time is `completed_at - started_at`. The API has a resolution of one second, so a 1 s step can be anything from 0.5 to 1.5 s.
- Queue wait is the time from the job being created to the job starting.
- A run is at `https://github.com/i9wa4/formforth/actions/runs/<id>`.
- Table cells are min / median / max in seconds over the successful runs of the sample.

## 4. The four workflows

| Workflow                       | File                      | Runs on                                                                                    | Job (median)                                                           |
| ------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Daiki Mawatari Site            | `daikimawatari-build.yml` | pull requests and pushes to `main` that touch `apps/daikimawatari/**` or the workflow file | 239 s now (97 s before the slide footer check was added on 2026-12-07) |
| Validate Formforth             | `deploy.yml`              | pull requests and pushes to `main` that touch `apps/formforth/**` or the workflow file     | 26 s                                                                   |
| Deploy to Zenn branch          | `deploy-zenn.yaml`        | pushes to `main` that touch `zenn/**`, and manual runs                                     | 6 s (1 run)                                                            |
| Validate Nix development shell | `nix.yml`                 | pull requests that touch `flake.nix`, `flake.lock` or the workflow file                    | 19 s (2 runs)                                                          |

The three small workflows add up to under a minute and are not worth tuning. Queue wait is 1 to 2 s everywhere (one 38 s outlier in `deploy.yml`).

## 5. Daiki Mawatari Site (`daikimawatari-build.yml`)

One job, `Build`. Steps: check out, set up pnpm, set up Node.js, install dependencies, `pnpm build`, `pnpm check:page`. There is no cache and no concurrency setting.

On 2026-12-07 commit `1278b80` ([#165, restore the footer, slide number and progress bar of the original decks](https://github.com/i9wa4/formforth/pull/165)) added a check that opens every slide of every deck in headless Chrome (`check-slide-footer-room`) to `check:page`. The sample, split at the first run that includes it (run `47943611385`):

| Step                 | Before (21 runs)  | Since (8 runs)      |
| -------------------- | ----------------- | ------------------- |
| Queue wait           | 1 / 2 / 2         | 1 / 2 / 2           |
| Install dependencies | 7 / 11 / 20       | 7 / 8 / 11          |
| Build site           | 40 / 65 / 93      | 42 / 54 / 78        |
| Check page contract  | 2 / 2 / 3         | 122 / 156 / 180     |
| **Job**              | **61 / 97 / 131** | **185 / 239 / 266** |

Share of the median job: before, build 67 %, install 11 %, check 2 %. Since, check about 64 % (154 of 239 s), build 23 %, install 4 %. The other steps (set up job, checkout, pnpm, Node.js, post steps) add up to about 8 s.

- Runs before: `47820016930` to `47941783565` (2026-12-07 12:26 to 23:11 UTC; 10 pull request runs, 11 push runs).
- Runs since: `47943611385`, `47946699679`, `47953205100`, `47954164552`, `47955634992`, `47963806540`, `47980268725`, `47986748860` (5 pull request runs, 3 push runs).
- The 8 runs since are few. The check ranges from 122 to 180 s, so read "about 150 s", not one exact figure.
- One pull request run failed to start (`47906184764`, `startup_failure`). It is left out.

The new check costs about 0.7 s per slide: 156 s over 226 slides. This is arithmetic, not a measurement of the check's own phases.

Redundant runs: of the 30 sampled runs, 2 pull request runs were made redundant by a later push to the same branch, about 200 s of job time together. Since the check was added, one such run costs about 240 s.

The sample has 16 pull request runs and 14 push runs. A merge to `main` runs the same job again on the merged commit.

How often the check is needed: of the last 40 commits that touched `apps/daikimawatari`, 8 changed only articles, resume pages or docs and would have skipped (about 20 %, counting old article paths in their current folders), so the average saving is about 30 s per run. Method: paths from before the content move are mapped to the current layout. The 40 commits include the migration weeks, which touched decks and scripts often. The saving grows with the share of article-only changes.

## 6. Validate Formforth (`deploy.yml`)

One job: checkout, pnpm, Node.js, install, a preview consumer check, a static build. Successful runs with the current steps (21 runs, ids `35632158776` to `47941783593`, 2026-09-21 to 2026-12-07):

| Step                   | min / median / max |
| ---------------------- | ------------------ |
| Queue wait             | 1 / 2 / 3          |
| Install dependencies   | 4 / 9 / 28         |
| Check preview consumer | 3 / 5 / 7          |
| Build static site      | 1 / 2 / 3          |
| **Job**                | **14 / 26 / 54**   |

Install is the largest step, about a third of the median. The last 10 runs are 14 / 25 / 47 s. One run failed, in the preview consumer check (`35631942342`). Four pull request branches had more than one run: 8 redundant runs, about 206 s of job time. Older runs in the sample also had a Workers Static Assets deploy step (7 to 11 s). The current workflow has none.

## 7. The two small workflows

- `deploy-zenn.yaml`: one run in history, `47660740945`. Job 6 s (the deploy step 2 s), 9 s from first to last. It already has `cancel-in-progress` concurrency.
- `nix.yml`: two runs, `47280391249` and `47292230568`. Job 18 and 20 s (Install Nix 4 to 5 s, evaluate development shells 8 to 11 s). It already cancels superseded pull request runs.

## 8. Cloudflare Workers Builds

Stage timings (queue, install, build, upload, deploy) are not measured, and none is claimed. What is measured is the time from a merge to `main` until each Worker's "Workers Builds" check appears on the merge commit. It was taken for [#121, measure and keep Workers Builds fast](https://github.com/i9wa4/formforth/issues/121).

### 8.1. What the number is

- The check has no duration: its start and end time are the same on all 165 checks in the sample (`completed_at - started_at` is 0 s). So each check is one point in time.
- The number is that point minus the commit time of the merge commit on `main`. It covers everything between the merge and the check showing up: the wait before the build starts, the build and deploy, and the time Cloudflare takes to report. These parts cannot be separated with GitHub data.
- It is not the build time. The shortest Formforth value is 68 s, and it includes the other parts.

### 8.2. How it was taken

- Source: the GitHub REST API, read only (the commits on `main`, then the check runs of each commit). Nothing was re-run or dispatched. No Cloudflare login or token was used.
- Period: the commits on `main` from 2026-12-05 16:01 UTC to 2026-12-08 11:06 UTC. All 165 checks (Workbench 56, Formforth 55, Daiki Mawatari 54) succeeded.
- A second view keeps only "isolated" merges: 42 commits whose previous merge was 15 minutes or more earlier, so a merge is unlikely to queue behind the previous one.

### 8.3. Seconds from merge to check

| Worker         | Commits | Min | Median | p90 | Max |
| -------------- | ------- | --- | ------ | --- | --- |
| Workbench      | 56      | 34  | 56     | 144 | 817 |
| Formforth      | 55      | 68  | 106    | 190 | 843 |
| Daiki Mawatari | 54      | 140 | 222    | 317 | 934 |

Isolated merges only (42 commits):

| Worker         | Min | Median | p90 | Max |
| -------------- | --- | ------ | --- | --- |
| Workbench      | 34  | 55     | 138 | 817 |
| Formforth      | 69  | 104    | 188 | 843 |
| Daiki Mawatari | 140 | 227    | 304 | 934 |

### 8.4. What the data shows, and what it does not

- In all 42 isolated merges the checks appeared in the same order: Workbench, then Formforth, then Daiki Mawatari. The median gap from Workbench to Formforth is 44 s and from Formforth to Daiki Mawatari 110 s (the gaps range from 23 to 115 s and from 42 to 320 s).
- Daiki Mawatari is the slowest in every row. Whether the order and the gaps come from the three builds running one after another or from their different lengths cannot be told from check times.
- The maximum of each Worker (817, 843 and 934 s, about 14 to 16 minutes) is far above the p90, and all three come from one merge commit, `47261047` (2026-12-06 09:47 UTC). The first commit in the sample, `8e4f1a86` (2026-12-05 16:01 UTC), took 771 s for Daiki Mawatari. The causes are unknown.
- To separate queue from execution, and to compare the stages, read the build history of each Worker in the Cloudflare dashboard, or the Builds API ([Cloudflare's Builds API reference](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/)). That was not done for this note, so no regression or speedup is claimed.

To trace a merged commit to the route it serves, see the section on that in [workers-builds-operations.md](workers-builds-operations.md) (it comes from [#122, trace a merged commit to its public route](https://github.com/i9wa4/formforth/issues/122)).
