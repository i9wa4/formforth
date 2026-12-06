# Date-free URL collision audit (#111)

Read-only audit for #111 (Simplify personal-site publishing with date-free URLs
and configurable indexes). It changes no URL. It records what the real sources
say, so the URL rule can be decided with facts.

Audited on 2026-12-06 JST at `main` 4726104 (after PR #128, nine 2025 Japanese
articles) plus the file lists of the open PRs #124 (four 2026 Japanese essays),
#125 (16 English articles), #126 (two legacy slide decks) and #117 (seven
late-2024 articles). Scope is `apps/daikimawatari/src/content/{articles,slides}`.

## Result in one paragraph

On `main` there are 59 published items (46 articles, 13 slides) and all of them
carry a date prefix. Removing the date creates **one collision on `main`** and
**one more once PR #126 merges**. PR #125 adds an `en/` source folder, which the
#111 rule ("no language-specific source folders") does not allow, but its
language segment is what makes its 4 same-slug pairs with PR #124 safe. The
language of an item cannot be derived from its title. A short redirect table is
needed for every URL that is already public.

## 1. Collisions after removing the date

| Date-free slug | Items | Kind | Needed decision |
| --- | --- | --- | --- |
| `vim-plugin-idea` | `articles/2024-09-22-vim-plugin-idea` and `articles/2025-02-20-vim-plugin-idea` (both on `main`) | article vs article | Rename one slug (for example `vim-plugin-idea-2025`) or merge them. Needs Daiki's call on which is canonical. |
| `sapporo-vim` | `slides/2023-12-16-sapporo-vim` (on `main`) and `slides/2024-02-04-sapporo-vim` (PR #126, not merged) | slide vs slide | Same as above. Resolve before #126 merges, because #126 would otherwise fail the collision check. |

Not collisions (same slug, different language): PR #124 has four Japanese essays
(`company-inside-personal-computer`, `tmux-survives-visible-form-disappears`,
`two-state-machines-for-agent-work`, `why-multi-agent`) and PR #125 has English
versions with the same slugs under `articles/en/`. Likewise
`2026-03-22-mkmd-mktemp-wrapper-for-ai-agents` exists on `main` (Japanese) and in
PR #125 (English). With a language segment in the URL they become
`/articles/ja/<slug>/` and `/articles/en/<slug>/`. Without the language segment
all five pairs would collide, so the language segment is required, not optional.

The 10 local #105 drafts (not committed, under independent review) have no slug
clash with `main` or the PRs above.

## 2. Language rule

Audit of the 59 `main` items by title and body script (Japanese characters):

- 56 items have consistent language signals (title and body both Japanese, or
  both English).
- Three do not, so **title language cannot be used to derive the language**:
  `2024-01-01-init` and `2024-10-25-s-i9wa4-umachan-g` have English titles and
  Japanese bodies; `2024-06-17-purchased-gadgets` has a Japanese title and a
  body that is mostly lists and links.
- `2026-02-13-databricks-cfp-demo` (slide) has an English title; its body language
  needs a manual check.

Proposed rule: the language is **explicit** and comes from the filename token in
`YYYY-MM-DD-<ja|en>-<slug>.md`, as #111 already says. A build check rejects a
file without a valid token, and the URL is `/articles/<lang>/<slug>/`. A one-time
manual assignment is needed for the 59 existing items plus the PR items; the
heuristic above gives a first draft, and the four ambiguous items need Daiki or
a quick human read.

PR #125 stores English files in `articles/en/`. To follow the #111 rule they
would be renamed to `YYYY-MM-DD-en-<slug>.md` in the flat folder. The current
`ContentPage` and index code have no language field, so that rename is part of
the #111 implementation, not of #125.

## 3. URLs that need redirects

Every item already live today is reachable at its dated URL, and the combined
`/rss.xml` uses that URL as the item `guid`:

| Public today | After the rule | Count on `main` |
| --- | --- | --- |
| `/articles/<YYYY-MM-DD>-<slug>/` | `/articles/<ja\|en>/<slug>/` | 46 |
| `/slides/<YYYY-MM-DD>-<slug>/` | `/slides/<slug>/` (date-free, no language) | 13 |

Notes:

- Total of 59 redirects for `main`, plus one per item that is merged later. The
  table can be generated from the same source list, so it should not be
  hand-written.
- `apps/daikimawatari/public/` has no redirect file today. Adding one is a
  Cloudflare-side behaviour of Workers static assets, so it must be tested after
  deploy, not assumed.
- RSS: changing the URL changes the `guid`, so feed readers will see every item
  as new once. Decide whether to keep the old guid as a permalink-less id or
  accept one burst of duplicates. This is Daiki's decision, because it affects
  subscribers.
- Legacy GitHub Pages URLs (`i9wa4.github.io/blog/<date>-<slug>.html`) are a
  different host and are handled by #104/#105, not here.
- The 9 articles from PR #128 and the six slide decks from PR #129 are already
  public with dated URLs, so they are inside the 59.

## 4. Slides

Slides stay language-free (`/slides/<slug>/`). They use Slidev
(`scripts/build-slides.mjs`), which builds `dist/slides/<slug>/` from the file
name and rejects a `slug` front-matter key, so a date-free slug is a filename
change plus a redirect. `build-slides.mjs` and `check-slide-route.test.mjs`
assume the dated pattern and need the same update.

## 5. Proposed first implementation step (needs a go from Daiki)

1. Add a build check (not a route change) that computes each item's date-free
   key and fails on a duplicate. Run it first with the current dated URLs, so it
   reports the two collisions above without moving anything.
2. Decide the two renames above and the RSS guid policy.
3. Then change the URL rule, generate the redirect table from the source list,
   and verify with the real build output.

## Open decisions (for Daiki)

1. Which of the two `vim-plugin-idea` articles and the two `sapporo-vim` decks
   keeps the plain slug, and what the other is called.
2. RSS `guid` policy when URLs change (one-time duplicates versus keeping old
   guids).
3. Confirm the language of the four ambiguous items listed in section 2.

## Method

A short Python script read the front matter and body of each Markdown file,
stripped `^YYYY-MM-DD-` from the file name, grouped by remaining slug, and
counted Japanese characters (hiragana, katakana, CJK) in title and body. Open PR
file lists came from `gh api repos/i9wa4/formforth/pulls/<n>/files`. Re-run
after PRs merge, because the counts change.
