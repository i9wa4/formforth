# GitHub Actions run time

Document only. No workflow or code changes, and nothing is decided here. The ranked list is for choosing from later.

## Summary

- Only one workflow is long: `daikimawatari-build.yml`. Its job takes a median of 239 s, up from 97 s before the slide footer check was added on 2026-12-07.
- The cause is one step. The headless-Chrome slide footer check ([#165, restore the footer, slide number and progress bar of the original decks](https://github.com/i9wa4/formforth/pull/165)) joined `check:page`. That step now takes a median of 156 s, 65 % of the job.
- The other three workflows take 6 to 26 s per job. Queue wait is 1 to 2 s everywhere, so runners are not the problem.
- Best idea: run the Chrome check only when decks can be affected. About 154 s saved on about 40 % of runs, about 60 s per run on average.
- Cloudflare Workers Builds is not measured. No number is claimed for it.

## Ideas, ranked

| Rank | Idea | Expected saving | Risk | Based on |
| --- | --- | --- | --- | --- |
| 1 | Run the Chrome check only when decks can be affected | about 154 s on about 40 % of runs; about 60 s per run on average | medium (the path filter must be right) | 8 runs since `47943611385`; 17 of 40 commits |
| 2 | Cancel superseded pull request runs | runner time only, about 240 s per redundant run | low | 2 redundant runs in 30 (`daikimawatari-build.yml`) |
| 3 | Build the decks in parallel | 15 to 25 s (an estimate) | low to medium | not measured in CI |
| 4 | Make the footer check itself faster | unknown until profiled | low | 156 s over 226 slides |
| 5 | Cache the pnpm store | a few seconds at most; not recommended | medium (the cache becomes a build input) | install median 8 s |
| 6 | Skip the runs on pushes to `main` | not offered | removes a safety check; not recommended | n/a |

Idea 1 is the only one that changes the run time by more than a quarter. Ideas 3 and 4 each need one measurement before they can be ranked against it.

1. **Run the Chrome slide check only when decks can be affected.** The check is about 154 s of the 239 s job. Run it only when a deck, the deck style, the deck build or the dependencies change. Then the job takes about 85 s on the roughly 40 % of runs that touch none of these. That is the 239 s median minus about 154 s: the check step is 156 s, and `check:page` took about 2 s before the Chrome check existed. The average saving over all runs is about 60 s. Risk: a path missing from the filter lets a footer problem reach `main`. The check must become its own step or script, apart from `check:page`, and the path list must follow the repository. Runs on `main` could keep running everything as a safety net.
2. **Cancel superseded pull request runs.** Use `concurrency` with `cancel-in-progress` for `pull_request` only, the pattern `nix.yml` already has. This saves runner time, not the time to a green result for the last push. In the sample it is about 200 s per 30 runs. Since the Chrome check was added, each redundant run costs about 240 s. Risk: low. A cancelled run shows as cancelled on the pull request. Keep pushes to `main` out of the group, so every merged commit is still checked.
3. **Build the 15 decks in parallel in `scripts/build-slides.mjs`.** The build step has a median of 54 s. The site build (Astro) is a small part of it (about 11 s on a laptop, not measured in CI), so the deck builds are most of it. On a 4-core runner this could save about 15 to 25 s. That is an estimate. One CI run would measure it. Risk: memory use and noisy logs. The build output must stay identical, which a `dist` comparison can show.
4. **Make the footer check itself faster.** Use one browser and several pages instead of loading each slide in turn. Today it costs about 0.7 s per slide. The split between browser start, page load and measurement is unknown. No saving is claimed until it is profiled. It helps only runs that need the check, so it ranks after idea 1.
5. **Cache the pnpm store.** Install has a median of 8 s. A warm cache saves a few seconds at most. The workflows set up Node.js without a cache on purpose (see the `zizmor` note in `deploy.yml`), because a restored cache is an input to the build. Not recommended.
6. **Do not skip the runs on pushes to `main`.** They check the merged result and cost the same as one pull request run. They are listed so that nobody removes them to save time.

## How the numbers were taken

- Source: the GitHub REST API, read only (`actions/workflows/<file>/runs`, then `actions/runs/<id>/jobs` for each run). Nothing was re-run, cancelled or dispatched.
- Taken on 2026-12-08. `main` was `1a8d1154` at measurement time. This branch is based on `ffc3cfba`.
- The latest 30 completed runs of each workflow, or all of them where there are fewer.
- Step time is `completed_at - started_at`. The API has a resolution of one second, so a 1 s step can be anything from 0.5 to 1.5 s.
- Queue wait is the time from the job being created to the job starting.
- A run is at `https://github.com/i9wa4/formforth/actions/runs/<id>`.
- Table cells are min / median / max in seconds over the successful runs of the sample.

## The four workflows

| Workflow | File | Runs on | Job (median) |
| --- | --- | --- | --- |
| Daiki Mawatari Site | `daikimawatari-build.yml` | pull requests and pushes to `main` that touch `apps/daikimawatari/**` or the workflow file | 239 s now (97 s before the slide footer check was added on 2026-12-07) |
| Validate Formforth | `deploy.yml` | pull requests and pushes to `main` that touch `apps/formforth/**` or the workflow file | 26 s |
| Deploy to Zenn branch | `deploy-zenn.yaml` | pushes to `main` that touch `zenn/**`, and manual runs | 6 s (1 run) |
| Validate Nix development shell | `nix.yml` | pull requests that touch `flake.nix`, `flake.lock` or the workflow file | 19 s (2 runs) |

The three small workflows add up to under a minute and are not worth tuning. Queue wait is 1 to 2 s everywhere (one 38 s outlier in `deploy.yml`).

## Daiki Mawatari Site (`daikimawatari-build.yml`)

One job, `Build`. Steps: check out, set up pnpm, set up Node.js, install dependencies, `pnpm build`, `pnpm check:page`. There is no cache and no concurrency setting.

On 2026-12-07 commit `1278b80` ([#165, restore the footer, slide number and progress bar of the original decks](https://github.com/i9wa4/formforth/pull/165)) added a check that opens every slide of every deck in headless Chrome (`check-slide-footer-room`) to `check:page`. The sample, split at the first run that includes it (run `47943611385`):

| Step | Before (21 runs) | Since (8 runs) |
| --- | --- | --- |
| Queue wait | 1 / 2 / 2 | 1 / 2 / 2 |
| Install dependencies | 7 / 11 / 20 | 7 / 8 / 11 |
| Build site | 40 / 65 / 93 | 42 / 54 / 78 |
| Check page contract | 2 / 2 / 3 | 122 / 156 / 180 |
| **Job** | **61 / 97 / 131** | **185 / 239 / 266** |

Share of the median job: before, build 67 %, install 11 %, check 2 %. Since, check 65 %, build 23 %, install 4 %. The other steps (set up job, checkout, pnpm, Node.js, post steps) add up to about 8 s.

- Runs before: `47820016930` to `47941783565` (2026-12-07 12:26 to 23:11 UTC; 10 pull request runs, 11 push runs).
- Runs since: `47943611385`, `47946699679`, `47953205100`, `47954164552`, `47955634992`, `47963806540`, `47980268725`, `47986748860` (5 pull request runs, 3 push runs).
- The 8 runs since are few. The check ranges from 122 to 180 s, so read "about 150 s", not one exact figure.
- One pull request run failed to start (`47906184764`, `startup_failure`). It is left out.

The new check costs about 0.7 s per slide: 156 s over 226 slides. This is arithmetic, not a measurement of the check's own phases.

Redundant runs: of the 30 sampled runs, 2 pull request runs were made redundant by a later push to the same branch, about 200 s of job time together. Since the check was added, one such run costs about 240 s.

The sample has 16 pull request runs and 14 push runs. A merge to `main` runs the same job again on the merged commit.

How often the check is needed: of the last 40 commits that touched `apps/daikimawatari`, 17 touched no deck-related path (decks, deck style, deck build script, `package.json`) and 23 did. The filter was wide on purpose, so the share of commits that really need the Chrome check is probably lower, not higher.

## Validate Formforth (`deploy.yml`)

One job: checkout, pnpm, Node.js, install, a preview consumer check, a static build. Successful runs with the current steps (21 runs, ids `35632158776` to `47941783593`, 2026-09-21 to 2026-12-07):

| Step | min / median / max |
| --- | --- |
| Queue wait | 1 / 2 / 3 |
| Install dependencies | 4 / 9 / 28 |
| Check preview consumer | 3 / 5 / 7 |
| Build static site | 1 / 2 / 3 |
| **Job** | **14 / 26 / 54** |

Install is the largest step, about a third of the median. The last 10 runs are 14 / 25 / 47 s. One run failed, in the preview consumer check (`35631942342`). Four pull request branches had more than one run: 8 redundant runs, about 206 s of job time. Older runs in the sample also had a Workers Static Assets deploy step (7 to 11 s). The current workflow has none.

## The two small workflows

- `deploy-zenn.yaml`: one run in history, `47660740945`. Job 6 s (the deploy step 2 s), 9 s from first to last. It already has `cancel-in-progress` concurrency.
- `nix.yml`: two runs, `47280391249` and `47292230568`. Job 18 and 20 s (Install Nix 4 to 5 s, evaluate development shells 8 to 11 s). It already cancels superseded pull request runs.

## Cloudflare Workers Builds

Not measured. The "Workers Builds" check runs on a commit carry the same start and end time, so they have no duration. Stage timings live only in the Cloudflare dashboard, which this note did not read. No Cloudflare number is claimed. To trace a merged commit to the route it serves, see the section on that in [workers-builds-operations.md](workers-builds-operations.md) (it comes from [#122, trace a merged commit to its public route](https://github.com/i9wa4/formforth/issues/122)).
