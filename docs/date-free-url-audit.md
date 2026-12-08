# Date-free URL collision audit (#111)

Read-only audit for [#111](https://github.com/i9wa4/formforth/issues/111)
(Simplify personal-site publishing with date-free URLs and configurable
indexes). It changes no URL. It records what the real sources say, so the URL
rule can be decided with facts.

Updated on 2026-12-06 JST at `main` f238cb3, which already contains PR #124
(four 2026 Japanese essays), #125 (16 English articles, live under
`/articles/en/`), #126 (two legacy slide decks) and #117 (seven late-2024
articles). Scope is `apps/daikimawatari/src/content/{articles,slides}`.

The language audit in section 2 was done at `main` 4726104 (59 items). The 29
items merged since (4 + 16 + 2 + 7) were checked for slug collisions only, not
for language signals.

## 1. Result in one paragraph

On `main` there are 88 content files: 57 Japanese articles, 16 English articles
(in `articles/en/`) and 15 slides, all with a date prefix. Removing the date
creates **two collisions on `main` today**: `vim-plugin-idea` (two Japanese
articles) and `sapporo-vim` (two slide decks, since #126 merged). The `en/`
source folder that #125 introduced is a shape that the #111 rule ("without
language-specific source folders") does not allow, and it is already live. The
language of an item cannot be derived from its title. A short redirect table is
needed for every URL that is already public.

## 2. Collisions after removing the date

| Date-free slug    | Items                                                                                            | Kind               | Needed decision                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------- |
| `vim-plugin-idea` | `articles/2024-09-22-vim-plugin-idea` and `articles/2025-02-20-vim-plugin-idea` (both on `main`) | article vs article | Rename one slug (for example `vim-plugin-idea-2025`) or merge them. Needs Daiki's call on which is canonical. |
| `sapporo-vim`     | `slides/2023-12-16-sapporo-vim` and `slides/2024-02-04-sapporo-vim` (both on `main` since #126)  | slide vs slide     | Same as above. The date-free route rule cannot ship until one of them is renamed.                             |

Not collisions (same slug, different language): the four Japanese essays from
PR #124 (`company-inside-personal-computer`,
`tmux-survives-visible-form-disappears`, `two-state-machines-for-agent-work`,
`why-multi-agent`) have English versions with the same slugs under
`articles/en/` (PR #125). Likewise `mkmd-mktemp-wrapper-for-ai-agents` exists in
Japanese (`2026-03-22-...`) and in English. That is 5 pairs. They stay apart
only if the two languages are distinguished in the URL or the path. Two shapes
do that:

- **Symmetric**, as the #111 issue text gives as an example:
  `/articles/ja/<slug>/` and `/articles/en/<slug>/`.
- **Asymmetric**: Japanese stays unprefixed (`/articles/<slug>/`) and English
  lives under `/articles/en/<slug>/`, which is the shape #125 already serves.
  It also avoids the 5 pairs, and it needs no move for the 57 Japanese URLs
  beyond dropping the date.

Both shapes are listed as a decision for Daiki (decision 1 below). Without any
language distinction all 5 pairs would collide, so a language distinction in the
URL is required unless the pairs are renamed, but the symmetric `ja/` segment is
not required.

The 10 local #105 drafts (not committed, under independent review) had no slug
clash with `main` or the PRs at 4726104. Re-run that check against `f238cb3`
before they are committed.

## 3. Language rule

The rules below are quoted from the #111 body
([issue](https://github.com/i9wa4/formforth/issues/111)):

> Standardize existing and new articles/decks on `YYYY-MM-DD-<ja|en>-<slug>.md`
> in article and slide directories, without language-specific source folders.
> Filename date is for human scanning; preserve original publication and
> editorial update dates as separate metadata.
>
> Keep dates out of canonical detail URLs, with language-aware article paths
> such as `/articles/ja/databricks-cli/`; keep deck URLs date-free under
> `/slides/`. Coordinate existing redirects with #105 and deck paths with the
> slide migration.
>
> Derive language from filenames or a validated shared field. Keep independently
> authored Japanese/English pieces independent; link only confirmed
> translations.

Audit of the 59 items on `main` at 4726104 by title and body script (Japanese
characters):

- 56 items have consistent language signals (title and body both Japanese, or
  both English).
- Three do not, so **title language cannot be used to derive the language**:
  `2024-01-01-init` and `2024-10-25-s-i9wa4-umachan-g` have English titles and
  Japanese bodies; `2024-06-17-purchased-gadgets` has a Japanese title and a
  body that is mostly lists and links.
- `2026-02-13-databricks-cfp-demo` (slide) is English in both title and body.

Proposal (paraphrase, not a #111 rule): the language is **explicit** and comes
from the filename token in `YYYY-MM-DD-<ja|en>-<slug>.md`, as #111 says. A build
check rejects a file without a valid token, and the URL is one of the two shapes
in section 1. A one-time manual assignment is needed for the existing items; the
heuristic above gives a first draft, and the three ambiguous items need Daiki or
a quick human read.

PR #125 already stores English files in `articles/en/` and that is live on
`main`. To follow the #111 filename rule they would be renamed to
`YYYY-MM-DD-en-<slug>.md` in the flat folder (or the rule is relaxed for `en/`,
which fits the asymmetric shape). The current `ContentPage` and index code have
no language field, so either change is part of the #111 implementation.

## 4. URLs that need redirects

Every item already live today is reachable at its dated URL, and the combined
`/rss.xml` uses that URL as the item `guid`:

| Public today                                  | After the rule                                                         | Count on `main` |
| --------------------------------------------- | ---------------------------------------------------------------------- | --------------- |
| `/articles/<YYYY-MM-DD>-<slug>/` (Japanese)   | `/articles/<slug>/` or `/articles/ja/<slug>/`, depending on decision 1 | 57              |
| `/articles/en/<YYYY-MM-DD>-<slug>/` (English) | `/articles/en/<slug>/`                                                 | 16              |
| `/slides/<YYYY-MM-DD>-<slug>/`                | `/slides/<slug>/` (date-free, no language segment)                     | 15              |

Notes:

- Total of 88 redirects for `main`, plus one per item that is merged later. The
  table can be generated from the same source list, so it should not be
  hand-written.
- `apps/daikimawatari/public/` has no redirect file today. Cloudflare Workers
  static assets read a `_redirects` file from the asset root. Put it at
  `apps/daikimawatari/public/_redirects`: Astro copies `public/` into `dist/`,
  and `scripts/build-slides.mjs` writes decks into `dist/slides/`, so that one
  file also covers the Slidev output. Write each redirect as an **exact
  same-host path pair** (`/old/path/ /new/path/ 301`), with no wildcards, query
  strings or other hosts. Check the current Cloudflare limit on the number of
  static rules (88 is small), and verify against the deployed site, not only the
  local build.
- RSS: changing the URL changes the `guid`, so feed readers would see every item
  as new once. Keeping the old guid is possible, but `rss.xml.ts:19` hard-codes
  `<guid isPermaLink="true">`, so a kept old guid needs `isPermaLink="false"`
  (otherwise readers treat it as the item's URL, which no longer matches).
  The `<link>` and the canonical URL also move. Choose between one burst of
  duplicates and kept guids; it affects subscribers, so it is Daiki's decision.
- Legacy GitHub Pages URLs (`i9wa4.github.io/blog/<date>-<slug>.html`) are a
  different host and are handled by #104/#105, not here.
- The 9 articles from PR #128 and the 12 slide decks from PRs #127 (six
  published legacy decks) and #129 (the remaining six) are already public with
  dated URLs, so they are inside the 88.

## 5. Slides

Slides stay language-free (`/slides/<slug>/`). They use Slidev
(`scripts/build-slides.mjs`), which builds `dist/slides/<slug>/` from the file
name and rejects a `slug` front-matter key. The filename check
(`build-slides.mjs:16`) accepts any lowercase kebab-case path, so a date-free
filename already passes it; a date-free slug is a filename change plus a
redirect. The language is not in the URL: `build-slides.mjs:27` defaults the
deck's `<html lang>` to `ja` unless the deck sets `htmlAttrs.lang`
(`2026-02-13-databricks-cfp-demo` sets `en`). What does assume dated names is
`check-slide-output.mjs`, which pins dated slugs (lines 5, 19 and 27-32) and
needs the same update.

## 6. Proposed first implementation step (needs a go from Daiki)

1. Add a build check (not a route change) that computes each item's date-free
   key and fails on a duplicate. Run it first with the current dated URLs, so it
   reports the two collisions above without moving anything.
2. Decide the two renames above and the RSS guid policy.
3. Then change the URL rule, generate the redirect table from the source list,
   and verify with the real build output.

## 7. Open decisions for Daiki

1. Symmetric (`/articles/ja/<slug>/` and `/articles/en/<slug>/`) or asymmetric
   (Japanese unprefixed, English under `/articles/en/`) article URLs.
2. Which of the two `vim-plugin-idea` articles and the two `sapporo-vim` decks
   keeps the plain slug, and what the other is called.
3. RSS `guid` policy when URLs change (one-time duplicates versus keeping old
   guids with `isPermaLink="false"`).
4. When to start the date-free change (step 1 of section 5 and the route
   change): now (option A), or after the #105 migration (option B, FormForth's
   recommendation).
5. Confirm the language of the three ambiguous items listed in section 2.

Items 1 and 4 are two of Daiki's four open questions; the other two (Zenn-only
articles, GENDA and Advent Calendar) are in `docs/zenn-migration-inventory.md`.
Slides language, redirect mechanism, the `teminal` slug and redirect ownership
were decided; see the next section.

## 8. Decisions taken (FormForth, 2026-12-06 19:43 JST)

Taken by the FormForth orchestrator under the rule "decide small things yourself
and tell the human afterward". Daiki can overrule any of them.

- **Slides**: no language segment for now (`/slides/<slug>/`; `lang` defaults to
  `ja` and a deck can set `htmlAttrs.lang`).
- **Redirects**: exact path pairs in one static `_redirects` file. The worker
  adds a build check for it, and one live fetch of a redirected URL is done
  after deploy (by worker-alt). Planned design, since neither the `_redirects`
  file nor the check exists yet: the build check will run after `build`, as
  part of `check:page` next to `check-slide-output.mjs`, and should read
  `dist/_redirects` (copied from `public/` by `astro build`), because some
  targets are deck paths that `build-slides.mjs` writes into `dist/slides/` as
  the last step of `build`. A check that ran before the build, on
  `public/_redirects` alone, could only confirm the pair format, not that each
  target exists.
- **`teminal` typo** in `2025-07-14-optimize-your-teminal-for-claude-code`: kept
  until the date-free step, then fixed together with a redirect.
- **Redirect owner**: the FormForth worker, in the migration PRs. Zenn uses a
  "moved to the new URL" notice instead of a redirect, if Zenn allows it
  (otherwise back to Daiki; this applies only to articles that actually move,
  so it does not settle the GENDA and Advent Calendar rows in #106), and the three
  `2025-07-28-article{1,2,3}-*` old-blog URLs are handled in the #105 cutover
  (see #106 rows 12-14).

## 9. Method

A short Python script read the front matter and body of each Markdown file,
stripped `^YYYY-MM-DD-` from the file name, grouped by remaining slug, and
counted Japanese characters (hiragana, katakana, CJK) in title and body. The
2026-12-06 update recounted files and duplicate slugs from
`git show origin/main:<dir>` listings at f238cb3 (the article folder and
`articles/en/` separately). Re-run after PRs merge, because the counts change.
