# Zenn to personal blog inventory (#106)

First checklist item of #106 (Move Zenn article bodies to the personal blog and
retire the Zenn copies): one row per Zenn article, with destination, duplicate
status, Publication/Advent Calendar flag and a **proposed** Zenn disposition.
This file changes nothing on Zenn or on the site.

Source: `i9wa4.github.io` at revision `91cdbb721267b656bfbf28474713757c80010ad0`,
`zenn/raw/articles/` (35 files). Site side: `main` 4726104, the ten
uncommitted #105 drafts and the file list of open PR #117. Not checked: the live Zenn pages (every file says
`published: true`, which is not proof that the live page matches). Not checked:
GENDA Publication or event rules (that needs a human).

## Summary

- 35 Zenn articles: **11 duplicates** of an article already on the site or in the #105 drafts,
  **23 Zenn-only**, **1 PIVOT** (untouched).
- GENDA Publication (`publication_name: genda_jp`): 25 articles.
  Advent Calendar mentions: 14 articles (2024: 2, 2025: 12).
- Every Zenn article has a link-only stub in the old site (`zenn/<name>.qmd`);
  10 of them (the ones already on the site, in #105 drafts or in PR #117) also had a full blog copy (`blog/<name>.qmd`).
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
| `2024-12-02-vim-neovim-environment-for-dbt` and `2024-12-23-my-first-dashboard-building` | (in PR #117, not compared yet) | | |
| `2025-07-16-optimize-your-terminal-for-claude-code` (site: `2025-07-14-optimize-your-teminal-for-claude-code`) | 6476 | 6484 | 0.968 |

The last row has a different date and a typo (`teminal`) in the site slug.
Keep one article, and decide the final slug together with #111 (date-free URLs).
A human or a diff review must still decide whether any Zenn-only text is a
"substantive addition" before the Zenn copy is retired.

## Inventory

Dispositions are proposals for Daiki. Rules used: PIVOT stays untouched;
GENDA Publication and Advent Calendar articles are on hold until the
publication or event is asked; the rest are unpublished (not deleted) only after
the replacement is publicly readable and a move notice is possible.

| # | Zenn article | Status | Destination | Publication | Advent Calendar | Syntax to convert | Proposed Zenn disposition |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `2024-11-20-manage-zenn-with-github` | Duplicate | `articles/2024-11-20-manage-zenn-with-github` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | - | - | - | Unpublish (published: false) after the replacement is public; never delete |
| 2 | `2024-12-02-vim-neovim-environment-for-dbt` | Duplicate | `articles/2024-12-02-vim-neovim-environment-for-dbt` (in open PR #117, late-2024 articles); keep it, compare bodies | GENDA Publication | Advent Calendar 2024, day 2 | 7 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 3 | `2024-12-23-my-first-dashboard-building` | Duplicate | `articles/2024-12-23-my-first-dashboard-building` (in open PR #117, late-2024 articles); keep it, compare bodies | GENDA Publication | Advent Calendar 2024, day 23 | 1 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 4 | `2025-03-28-display-notion-relation-property` | Duplicate | `articles/2025-03-28-display-notion-relation-property` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | GENDA Publication | - | 1 cards, 11 Zenn images | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 5 | `2025-04-05-weekly-report-by-devin` | Duplicate | `articles/2025-04-05-weekly-report-by-devin` (on main); keep it, compare bodies for additions | GENDA Publication | - | 2 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 6 | `2025-04-05-weekly-report-prompt-for-devin` | Duplicate | `articles/2025-04-05-weekly-report-prompt-for-devin` (on main); keep it, compare bodies for additions | GENDA Publication | - | 2 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 7 | `2025-04-16-issue-with-python-libraries` | Duplicate | `articles/2025-04-16-issue-with-python-libraries` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | GENDA Publication | - | 3 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 8 | `2025-04-29-mcp-databricks-server-service-principal` | Duplicate | `articles/2025-04-29-mcp-databricks-server-service-principal` (on main); keep it, compare bodies for additions | GENDA Publication | - | 6 cards, 1 message | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 9 | `2025-05-04-tmux-zsh-git-status` | Duplicate | `articles/2025-05-04-tmux-zsh-git-status` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | - | - | 4 cards, 2 Zenn images | Unpublish (published: false) after the replacement is public; never delete |
| 10 | `2025-05-06-quarto-slides` | Duplicate | `articles/2025-05-06-quarto-slides` (local draft in #105 ten (uncommitted)); keep it, compare bodies for additions | - | - | 11 cards, 1 message, 2 Zenn images | Unpublish (published: false) after the replacement is public; never delete |
| 11 | `2025-07-16-optimize-your-terminal-for-claude-code` | Duplicate | `articles/2025-07-14-optimize-your-teminal-for-claude-code` (on main); keep it, compare bodies for additions | - | - | 18 cards | Unpublish (published: false) after the replacement is public; never delete |
| 12 | `2025-08-06-databricks-connect-practice` | Zenn-only | new `articles/2025-08-06-databricks-connect-practice` | GENDA Publication | - | 2 details | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 13 | `2025-08-06-devcontainer-claude-code` | Zenn-only | new `articles/2025-08-06-devcontainer-claude-code` | GENDA Publication | - | 4 cards, 2 details | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 14 | `2025-08-06-python-env-optimization` | Zenn-only | new `articles/2025-08-06-python-env-optimization` | GENDA Publication | - | 1 cards, 1 details | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 15 | `2025-12-01-shell-script-claude-code` | Zenn-only | new `articles/2025-12-01-shell-script-claude-code` | GENDA Publication | Advent Calendar 2025, series 1 day 1 | 2 cards, 1 message | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 16 | `2025-12-04-magi-system-ai-review` | Zenn-only | new `articles/2025-12-04-magi-system-ai-review` | GENDA Publication | Advent Calendar 2025, series 3 day 4 | 7 cards, 1 message, 2 embeds | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 17 | `2025-12-06-ai-guardrails-local-cloud` | Zenn-only | new `articles/2025-12-06-ai-guardrails-local-cloud` | GENDA Publication | Advent Calendar 2025, series 3 day 6 | 14 cards, 1 details | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 18 | `2025-12-07-manage-git-worktree-with-ghq` | Zenn-only | new `articles/2025-12-07-manage-git-worktree-with-ghq` | GENDA Publication | Advent Calendar 2025, series 3 day 7 | 9 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 19 | `2025-12-10-organize-databricks-notebook-management` | Zenn-only | new `articles/2025-12-10-organize-databricks-notebook-management` | GENDA Publication | Advent Calendar 2025, series 4 day 10 | 3 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 20 | `2025-12-11-use-uv-in-databricks` | Zenn-only | new `articles/2025-12-11-use-uv-in-databricks` | GENDA Publication | Advent Calendar 2025, series 4 day 11 | 5 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 21 | `2025-12-12-drawio-tips-claude-code` | Zenn-only | new `articles/2025-12-12-drawio-tips-claude-code` | GENDA Publication | Advent Calendar 2025, series 4 day 12 | 2 cards, 4 message | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 22 | `2025-12-13-jupyter-databricks-kernel-oss-dev` | Zenn-only | new `articles/2025-12-13-jupyter-databricks-kernel-oss-dev` | GENDA Publication | Advent Calendar 2025, series 4 day 13 | 4 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 23 | `2025-12-14-databricks-multi-workspace-permissions` | Zenn-only | new `articles/2025-12-14-databricks-multi-workspace-permissions` | GENDA Publication | Advent Calendar 2025, series 1 and 2 day 14 | 15 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 24 | `2025-12-15-drawio-skills-claude-code` | Zenn-only | new `articles/2025-12-15-drawio-skills-claude-code` | GENDA Publication | Advent Calendar 2025, series 4 "day 7" (file dated 12-15; check) | 14 cards, 1 message, 1 embeds, 1 Zenn images | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 25 | `2025-12-19-databricks-notebook-ai-ready` | Zenn-only | new `articles/2025-12-19-databricks-notebook-ai-ready` | GENDA Publication | Advent Calendar 2025, series 1 and 4 day 19 | 7 cards, 1 embeds | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 26 | `2025-12-24-mcp-databricks-server-v2` | Zenn-only | new `articles/2025-12-24-mcp-databricks-server-v2` | GENDA Publication | Advent Calendar 2025, series 3 "day 23" (file dated 12-24; check) | 4 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 27 | `2026-01-01-zsh-startup-optimization-compinit` | Zenn-only | new `articles/2026-01-01-zsh-startup-optimization-compinit` | - | - | 1 cards, 5 footnotes | Unpublish (published: false) after the replacement is public; never delete |
| 28 | `2026-01-01-zsh-startup-optimization-zinit` | Zenn-only | new `articles/2026-01-01-zsh-startup-optimization-zinit` | - | - | 4 cards, 6 footnotes | Unpublish (published: false) after the replacement is public; never delete |
| 29 | `2026-01-27-databricks-goose-starter` | Zenn-only | new `articles/2026-01-27-databricks-goose-starter` | GENDA Publication | - | 12 cards, 2 details | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 30 | `2026-02-08-tmux-intro-ai-agent-orchestration` | Zenn-only | new `articles/2026-02-08-tmux-intro-ai-agent-orchestration` | - | - | 14 cards, 1 message, 3 Zenn images | Unpublish (published: false) after the replacement is public; never delete |
| 31 | `2026-03-15-neovim-as-file-viewer` | Zenn-only | new `articles/2026-03-15-neovim-as-file-viewer` | - | - | 1 message | Unpublish (published: false) after the replacement is public; never delete |
| 32 | `2026-05-14-lazygit-ai-commit-codex-exec` | Zenn-only | new `articles/2026-05-14-lazygit-ai-commit-codex-exec`; possible English counterpart in #125 `2026-05-15-lazygit-commit-messages-with-codex-exec` (translation? confirm, not a duplicate) | - | - | 2 cards, 1 details | Unpublish (published: false) after the replacement is public; never delete |
| 33 | `2026-05-18-tmux-a2a-postman` | Zenn-only | new `articles/2026-05-18-tmux-a2a-postman`; possible English counterpart in #125 `2026-05-17-tmux-a2a-postman-markdown-mail-for-ai-agent-teams` (translation? confirm, not a duplicate) | GENDA Publication | - | 3 cards | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 34 | `2026-05-28-agent-skills-ai-interaction` | Zenn-only | new `articles/2026-05-28-agent-skills-ai-interaction`; possible English counterpart in #125 `2026-05-26-agent-skills-reusable-operating-knowledge` and #126 slide `2026-05-28-codex-cli-agent-skills` (translation? confirm, not a duplicate) | GENDA Publication | - | 6 cards, 1 message | Hold: ask GENDA / event before withdrawal; Zenn copy stays until replacement is public |
| 35 | `pivot-incremental-friendly-dbt-model` | PIVOT, untouched | - (stays on Zenn) | PIVOT Publication | - | 1 message, 2 footnotes | **Untouched**: stay published, no edit, no link rewrite |

## Open items for Daiki

1. Ask GENDA whether Publication articles may be republished on the personal site
   and withdrawn from Zenn (the largest group, see the Publication column).
2. Advent Calendar articles: keep the event link and attribution; decide per
   article whether the Zenn copy stays. Two files have day numbers that do not
   match the file date (`2025-12-15-drawio-skills-claude-code`,
   `2025-12-24-mcp-databricks-server-v2`); check the calendar page.
3. Confirm whether "unpublish" (`published: false`) is acceptable, and whether the
   old Zenn URL can carry a move notice. Do not assume a redirect exists.
4. Order of work: the five #105 drafts and two #117 articles that overlap
   should land through #105/#117; the Zenn-only conversion can start after the #111 slug rule is
   decided, so that the new files get final names once.

## Method

A script read each `zenn/raw/articles/*.md` front matter (`published`,
`publication_name`, `type`) and counted Zenn syntax; it matched articles to the
site by identical file name and, for one pair, identical title. Similarity is
`difflib.SequenceMatcher` on whitespace-normalised bodies. Advent Calendar
mentions come from a text search for "Advent Calendar" in the body. Live Zenn
state, Publication rules and topic lists were not checked.
