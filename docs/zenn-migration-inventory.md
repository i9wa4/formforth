# Zenn to personal blog inventory (#106)

First checklist item of #106 (Move Zenn article bodies to the personal blog and
retire the Zenn copies): one row per Zenn article, with destination, duplicate
status, Publication/Advent Calendar flag and a **proposed** Zenn disposition.
This file changes nothing on Zenn or on the site.

Source: `i9wa4.github.io` at revision `91cdbb721267b656bfbf28474713757c80010ad0`,
`zenn/raw/articles/` (35 files). Site side: `main` f238cb3 (which now contains
PR #117, #125 and #126) and the ten uncommitted #105 drafts. Not checked: the
live Zenn pages (every file says `published: true`, which is not proof that the
live page matches). Not checked: GENDA Publication or event rules (that needs a
human).

## Summary

- 35 Zenn articles: **11 duplicates** of an article already on the site or in the #105 drafts,
  **23 Zenn-only**, **1 PIVOT** (untouched). Three of the 23 Zenn-only articles
  (rows 12-14) have an old-blog copy that is not on the site; see below.
- GENDA Publication (`publication_name: genda_jp`): 25 articles.
  Advent Calendar mentions: 14 articles (2024: 2, 2025: 12).
- Every Zenn article has a link-only stub in the old site (`zenn/<name>.qmd`);
  **14** of them also had a full blog copy (`blog/<name>.qmd`): the 11
  duplicates (10 with the same file name, plus row 11, which has a different
  date and a typo in the blog name) and rows 12-14 (blog names
  `2025-07-28-article{1-devcontainer,2-python-env,3-databricks-connect}`, same
  titles as the Zenn articles, dated 2025-07-28 on the blog and 2025-08-06 on
  Zenn).
- Zenn-specific syntax to convert in the Zenn-only articles: `@[card]` link cards (most
  articles), `:::message` and `:::details` blocks, `@[...]` embeds, Zenn image paths
  and footnotes. See the Syntax column for counts.

## Duplicates: what to compare

Bodies are close but not equal. A rough text similarity (first 6000 characters) is
0.89 to 0.996, and the Zenn body is shorter or longer than the site body by up to 15%:

| Article | Zenn chars | Site chars | Similarity |
| --- | --- | --- | --- |
| `2024-11-20-manage-zenn-with-github` | 1882 | 1940 | 0.908 |
| `2025-03-28-display-notion-relation-property` | 1934 | 2058 | 0.888 |
| `2025-04-05-weekly-report-by-devin` | 1335 | 1129 | 0.892 |
| `2025-04-05-weekly-report-prompt-for-devin` | 2044 | 1919 | 0.947 |
| `2025-04-16-issue-with-python-libraries` | 36090 | 36161 | 0.996 |
| `2025-04-29-mcp-databricks-server-service-principal` | 1781 | 1606 | 0.941 |
| `2025-05-04-tmux-zsh-git-status` | 5921 | 5972 | 0.984 |
| `2025-05-06-quarto-slides` | 7429 | 7479 | 0.957 |
| `2024-12-02-vim-neovim-environment-for-dbt` and `2024-12-23-my-first-dashboard-building` | (on main via #117, not compared yet) | | |
| `2025-07-16-optimize-your-terminal-for-claude-code` (site: `2025-07-14-optimize-your-teminal-for-claude-code`) | 6476 | 6484 | 0.968 |

The last row has a different date and a typo (`teminal`) in the site slug.
Keep one article, and decide the final slug together with #111 (date-free URLs).
A human or a diff review must still decide whether any Zenn-only text is a
"substantive addition" before the Zenn copy is retired.

## Inventory

Dispositions are proposals for Daiki. Rules used: PIVOT stays untouched;
GENDA Publication and Advent Calendar articles are on hold until the
publication or event terms are checked; the rest get a short "moved to
&lt;url&gt;" stub in place of the body (never deleted) only after the replacement
is publicly readable. Setting `published: false` is not proposed, because it
most likely removes the Zenn page and its URL, so no move notice could be shown
(the app README says legacy Zenn URLs stay serving and removal is a separate
decision: `apps/daikimawatari/README.md` lines 60-61).

| # | Zenn article | Status | Destination | Publication | Advent Calendar | Syntax to convert | Proposed Zenn disposition |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `2024-11-20-manage-zenn-with-github` | Duplicate | `articles/2024-11-20-manage-zenn-with-github` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | - | - | - | Stub: replace the body with a "moved to the new URL" notice after the replacement is public; never delete, no `published: false` |
| 2 | `2024-12-02-vim-neovim-environment-for-dbt` | Duplicate | `articles/2024-12-02-vim-neovim-environment-for-dbt` (on main, merged via #117); keep it, compare bodies | GENDA Publication | Advent Calendar 2024, day 2 | 7 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 3 | `2024-12-23-my-first-dashboard-building` | Duplicate | `articles/2024-12-23-my-first-dashboard-building` (on main, merged via #117); keep it, compare bodies | GENDA Publication | Advent Calendar 2024, day 23 | 1 card | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 4 | `2025-03-28-display-notion-relation-property` | Duplicate | `articles/2025-03-28-display-notion-relation-property` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | GENDA Publication | - | 1 card, 11 Zenn images | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 5 | `2025-04-05-weekly-report-by-devin` | Duplicate | `articles/2025-04-05-weekly-report-by-devin` (on main); keep it, compare bodies for additions | GENDA Publication | - | 2 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 6 | `2025-04-05-weekly-report-prompt-for-devin` | Duplicate | `articles/2025-04-05-weekly-report-prompt-for-devin` (on main); keep it, compare bodies for additions | GENDA Publication | - | 2 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 7 | `2025-04-16-issue-with-python-libraries` | Duplicate | `articles/2025-04-16-issue-with-python-libraries` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | GENDA Publication | - | 3 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 8 | `2025-04-29-mcp-databricks-server-service-principal` | Duplicate | `articles/2025-04-29-mcp-databricks-server-service-principal` (on main); keep it, compare bodies for additions | GENDA Publication | - | 6 cards, 1 message | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 9 | `2025-05-04-tmux-zsh-git-status` | Duplicate | `articles/2025-05-04-tmux-zsh-git-status` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | - | - | 4 cards, 2 Zenn images | Stub: replace the body with a "moved to the new URL" notice after the replacement is public; never delete, no `published: false` |
| 10 | `2025-05-06-quarto-slides` | Duplicate | `articles/2025-05-06-quarto-slides` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | - | - | 11 cards, 1 message, 2 Zenn images | Stub: replace the body with a "moved to the new URL" notice after the replacement is public; never delete, no `published: false` |
| 11 | `2025-07-16-optimize-your-terminal-for-claude-code` | Duplicate | `articles/2025-07-14-optimize-your-teminal-for-claude-code` (on main); keep it, compare bodies for additions | - | - | 18 cards | Stub: replace the body with a "moved to the new URL" notice after the replacement is public; never delete, no `published: false` |
| 12 | `2025-08-06-databricks-connect-practice` | Zenn + old-blog copy (not on site) | new article; old blog copy `blog/2025-07-28-article3-databricks-connect.qmd` is dated 2025-07-28, Zenn 2025-08-06; decided: first publication date 2025-07-28, with redirects (see Decisions taken) | GENDA Publication | - | 2 details | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 13 | `2025-08-06-devcontainer-claude-code` | Zenn + old-blog copy (not on site) | new article; old blog copy `blog/2025-07-28-article1-devcontainer.qmd` is dated 2025-07-28, Zenn 2025-08-06; decided: first publication date 2025-07-28, with redirects (see Decisions taken) | GENDA Publication | - | 4 cards, 2 details | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 14 | `2025-08-06-python-env-optimization` | Zenn + old-blog copy (not on site) | new article; old blog copy `blog/2025-07-28-article2-python-env.qmd` is dated 2025-07-28, Zenn 2025-08-06; decided: first publication date 2025-07-28, with redirects (see Decisions taken) | GENDA Publication | - | 1 card, 1 detail | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 15 | `2025-12-01-shell-script-claude-code` | Zenn-only | new `articles/2025-12-01-shell-script-claude-code` | GENDA Publication | Advent Calendar 2025, series 1 day 1 | 2 cards, 1 message | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 16 | `2025-12-04-magi-system-ai-review` | Zenn-only | new `articles/2025-12-04-magi-system-ai-review` | GENDA Publication | Advent Calendar 2025, series 3 day 4 | 7 cards, 1 message, 2 embeds | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 17 | `2025-12-06-ai-guardrails-local-cloud` | Zenn-only | new `articles/2025-12-06-ai-guardrails-local-cloud` | GENDA Publication | Advent Calendar 2025, series 3 day 6 | 14 cards, 1 detail | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 18 | `2025-12-07-manage-git-worktree-with-ghq` | Zenn-only | new `articles/2025-12-07-manage-git-worktree-with-ghq` | GENDA Publication | Advent Calendar 2025, series 3 day 7 | 9 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 19 | `2025-12-10-organize-databricks-notebook-management` | Zenn-only | new `articles/2025-12-10-organize-databricks-notebook-management` | GENDA Publication | Advent Calendar 2025, series 4 day 10 | 3 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 20 | `2025-12-11-use-uv-in-databricks` | Zenn-only | new `articles/2025-12-11-use-uv-in-databricks` | GENDA Publication | Advent Calendar 2025, series 4 day 11 | 5 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 21 | `2025-12-12-drawio-tips-claude-code` | Zenn-only | new `articles/2025-12-12-drawio-tips-claude-code` | GENDA Publication | Advent Calendar 2025, series 4 day 12 | 2 cards, 4 messages | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 22 | `2025-12-13-jupyter-databricks-kernel-oss-dev` | Zenn-only | new `articles/2025-12-13-jupyter-databricks-kernel-oss-dev` | GENDA Publication | Advent Calendar 2025, series 4 day 13 | 4 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 23 | `2025-12-14-databricks-multi-workspace-permissions` | Zenn-only | new `articles/2025-12-14-databricks-multi-workspace-permissions` | GENDA Publication | Advent Calendar 2025, series 1 and 2 day 14 | 15 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 24 | `2025-12-15-drawio-skills-claude-code` | Zenn-only | new `articles/2025-12-15-drawio-skills-claude-code` | GENDA Publication | Advent Calendar 2025, series 4 "day 7" (file dated 12-15; check) | 14 cards, 1 message, 1 embed, 1 Zenn image | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 25 | `2025-12-19-databricks-notebook-ai-ready` | Zenn-only | new `articles/2025-12-19-databricks-notebook-ai-ready` | GENDA Publication | Advent Calendar 2025, series 1 and 4 day 19 | 7 cards, 1 embed | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 26 | `2025-12-24-mcp-databricks-server-v2` | Zenn-only | new `articles/2025-12-24-mcp-databricks-server-v2` | GENDA Publication | Advent Calendar 2025, series 3 "day 23" (file dated 12-24; check) | 4 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 27 | `2026-01-01-zsh-startup-optimization-compinit` | Zenn-only | new `articles/2026-01-01-zsh-startup-optimization-compinit` | - | - | 1 card, 5 footnotes | Stub: replace the body with a "moved to the new URL" notice after the replacement is public; never delete, no `published: false` |
| 28 | `2026-01-01-zsh-startup-optimization-zinit` | Zenn-only | new `articles/2026-01-01-zsh-startup-optimization-zinit` | - | - | 4 cards, 6 footnotes | Stub: replace the body with a "moved to the new URL" notice after the replacement is public; never delete, no `published: false` |
| 29 | `2026-01-27-databricks-goose-starter` | Zenn-only | new `articles/2026-01-27-databricks-goose-starter` | GENDA Publication | - | 12 cards, 2 details | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 30 | `2026-02-08-tmux-intro-ai-agent-orchestration` | Zenn-only | new `articles/2026-02-08-tmux-intro-ai-agent-orchestration`; related, not a duplicate: English `articles/en/2026-05-17-repeatable-tmux-workspaces-for-ai-agents` (different topic and language; removed from the site on 2026-12-07, so no cross-link) | - | - | 14 cards, 1 message, 3 Zenn images | Stub: replace the body with a "moved to the new URL" notice after the replacement is public; never delete, no `published: false` |
| 31 | `2026-03-15-neovim-as-file-viewer` | Zenn-only | new `articles/2026-03-15-neovim-as-file-viewer` | - | - | 1 message | Stub: replace the body with a "moved to the new URL" notice after the replacement is public; never delete, no `published: false` |
| 32 | `2026-05-14-lazygit-ai-commit-codex-exec` | Zenn-only | new `articles/2026-05-14-lazygit-ai-commit-codex-exec`; related English article on main (from #125) `articles/en/2026-05-15-lazygit-commit-messages-with-codex-exec`: related, not a duplicate and not treated as a translation; cross-link | - | - | 2 cards, 1 detail | Stub: replace the body with a "moved to the new URL" notice after the replacement is public; never delete, no `published: false` |
| 33 | `2026-05-18-tmux-a2a-postman` | Zenn-only | new `articles/2026-05-18-tmux-a2a-postman`; related English article on main (from #125) `articles/en/2026-05-17-tmux-a2a-postman-markdown-mail-for-ai-agent-teams`: related, not a duplicate and not treated as a translation; removed from the site on 2026-12-07, so no cross-link | GENDA Publication | - | 3 cards | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 34 | `2026-05-28-agent-skills-ai-interaction` | Zenn-only | new `articles/2026-05-28-agent-skills-ai-interaction`; related English article on main (from #125) `articles/en/2026-05-26-agent-skills-reusable-operating-knowledge` (removed from the site on 2026-12-07) and the slide `slides/2026-05-28-codex-cli-agent-skills` (from #126): related, not a duplicate and not treated as a translation; cross-link to the slide only | GENDA Publication | - | 6 cards, 1 message | Hold: check the Publication or event terms before withdrawal; Zenn copy stays until replacement is public |
| 35 | `pivot-incremental-friendly-dbt-model` | PIVOT, untouched | - (stays on Zenn) | PIVOT Publication | - | 1 message, 2 footnotes | **Untouched**: stay published, no edit, no link rewrite |

## Open decisions for Daiki

Two questions stay open; the other items of the earlier list are now decided
(next section).

- **(a)** Do all 23 Zenn-only articles move to the personal site (option A), or
  the non-GENDA, non-Advent ones first (option B, FormForth's recommendation)?
- **(b)** For the GENDA Publication and Advent Calendar articles: contact the
  Publication editors and event organisers and leave a notice (option A), or
  leave them on Zenn and only link (option B, FormForth's recommendation)? The
  Publication group is the largest (see the Publication column). For Advent
  Calendar articles keep the event link and attribution; two files have day
  numbers that do not match the file date
  (`2025-12-15-drawio-skills-claude-code`, `2025-12-24-mcp-databricks-server-v2`),
  so check the calendar page.

Still to check (not a decision): whether Zenn allows replacing the body with a
"moved to the new URL" notice, and whether the old Zenn URL can carry one. Do
not assume a redirect exists.

## Decisions taken (FormForth, 2026-12-06 19:43 JST)

Taken by the FormForth orchestrator under the rule "decide small things yourself
and tell the human afterward". Daiki can overrule any of them.

- **Redirect owner**: the FormForth worker, in the migration PRs. Zenn uses the
  "moved to the new URL" notice (no redirect), if Zenn allows it; otherwise the
  question goes back to Daiki (see "Still to check" above). The notice decision
  applies only to articles that actually move, so it does not settle the GENDA
  Publication and Advent Calendar rows (open question (b)). The `2025-07-28`
  old-blog URLs (rows 12-14) are handled in the #105 cutover.
- **"Substantive addition"** (duplicates, before a Zenn copy is retired): any
  difference beyond typos and formatting. Unclear cases go to Daiki.
- **Rows 32-34**: no translation claim; the English articles and the slide are
  related, not duplicates, and are cross-linked.
- **Rows 11-14**: the first publication date is used. Rows 12-14 use 2025-07-28
  (the old-blog date), with redirects. Row 11 keeps its live date
  (`2025-07-14`, site slug with the `teminal` typo until the date-free step in
  #111, then fixed with a redirect).

Order of work (not a decision): the five #105 drafts that overlap should land
through #105; the Zenn-only conversion can start after the #111 slug rule is
decided, so that the new files get final names once.

## Method

A script read each `zenn/raw/articles/*.md` front matter (`published`,
`publication_name`, `type`) and counted Zenn syntax; it matched articles to the
site by identical file name and, for one pair (row 11), identical title. Similarity is
`difflib.SequenceMatcher` on whitespace-normalised bodies. Advent Calendar
mentions come from a text search for "Advent Calendar" in the body. Live Zenn
state, Publication rules and topic lists were not checked.

Method gap found in review: name-only matching missed rows 12-14, whose
old-blog copies have different file names
(`2025-07-28-article{1,2,3}-*.qmd` versus `2025-08-06-*`) but identical titles.
The count of 14 comes from 10 same-name copies, row 11 (matched by identical
title, as in the first paragraph of this section; the file names differ) and
rows 12-14 (also matched by title). The other 20 Zenn-only articles have no same-name
`blog/` copy at the pinned revision, but a title comparison for them was not
done, so the count of 14 could still be low.
