# daikimawatari

This app owns the personal profile surface for
`daikimawatari.formforth.com`.

## Local Preview

Build the Astro pages and the Slidev deck, then preview the production output:

```sh
pnpm --dir apps/daikimawatari build
pnpm --dir apps/daikimawatari exec astro preview --host 127.0.0.1 --port 4323
```

The homepage is `http://127.0.0.1:4323/`. It links to `/articles/`, where
the article list shows publication dates. Each migrated article retains its source categories as tags, except `blog` and `slides`, which only repeated the section.
Follow the Slides link to the slides index, then open the
Sapporo.vim deck. The Articles link opens the full article index. For Astro-only edits, `pnpm --dir apps/daikimawatari exec astro dev --host
127.0.0.1 --port 4323` still serves the homepage and content indexes. Published slide Markdown (draft: false) automatically appears in the generated
Slides index and is built as a deck during the production build.

## Validation

```sh
pnpm --dir apps/daikimawatari build
pnpm --dir apps/daikimawatari check:page
pnpm --dir apps/daikimawatari check:slide-footer
```

`check:slide-footer` opens every slide in headless Chrome (about 150 s) and is not part of `check:page`. Run it when a change can affect a deck. CI runs it on pushes to `main` only, not on pull requests. A slide that does not settle within 15 s is measured once more; any other failure fails at once.

## Deferred Scope

Quarto build wrappers, PDF generation, legacy GitHub Pages
redirects, deployment, and DNS changes are intentionally outside this initial
landing/profile slice.

## Article and Slide Scaffold

## URL Layout

Content files sit in `src/content/<lang>/<section>/` (language first), and every content page's URL is
`/<section>/<lang>/<name>/`. `urlOf()` in `src/lib/pages.mjs` is the one place that maps a file to its URL:

| Source | URL |
| --- | --- |
| `src/content/ja/articles/<YYYY-MM-DD-slug>.md` | `/articles/ja/<YYYY-MM-DD-slug>/` |
| `src/content/en/articles/<YYYY-MM-DD-slug>.md` | `/articles/en/<YYYY-MM-DD-slug>/` |
| `src/content/ja/slides/<deck>.md` | `/slides/ja/<deck>/` |
| `src/content/en/slides/<deck>.md` | `/slides/en/<deck>/` |
| `src/pages/ja/resume/` (index and `0N-*.md`) | `/ja/resume/` and `/ja/resume/0N-*/` |
| `src/pages/en/resume/index.md` | `/en/resume/` |

`/articles/` and `/slides/` list Japanese and English entries together, `/resume/`
is a short English page that links to `/ja/resume/` and `/en/resume/`, and
language-neutral pages carry `lang="en"`. The six company pages under `/ja/resume/`
carry `noindex`; the two indexes do not. Slide Markdown reaches the shared
images with `../assets/` (`src/content/ja/assets/`) because the deck sits in `src/content/ja/slides/`. The shared
deck style is the addon in `src/content/_chrome`, which each deck's front matter names as `../_chrome`, because
Slidev looks for an addon relative to the folder above the deck's folder (`src/content/<lang>/`).

### Language line

Every page except the Slidev decks starts with one slim line (`src/layouts/LangBar.astro`):
"Daiki Mawatari" (home) on the left, "日本語 / English" on the right, with the current language
in bold text and the other as a link. Two language versions of one page share a frontmatter key
(`pair: <key>`; the résumé index pages use `pair: resume`). The key drives the link and the
`hreflang` alternates. A page that declares a key needs exactly one published page with the same
key in the other language; a missing twin, a draft twin, a third page with the key, or two pages
in the same language fail the build (`src/lib/lang-pairs.mjs`). A page without a key links to the
other language's list page, for example "English（記事一覧へ）", and has no `hreflang`. The English
neutral pages (`/`, `/articles/`, `/slides/`, `/resume/`) show "日本語" as a link; the targets are
the one-line map `NEUTRAL_JA` in `src/lib/lang-pairs.mjs`. `/articles/ja/`, `/articles/en/`,
`/slides/ja/` and `/slides/en/` list one language each.

### Old URLs

The site used to serve Japanese articles at `/articles/<slug>/`, decks at
`/slides/<deck>/` and the résumé at `/en/resume/` and `/resume/0N-*/`.
`scripts/old-urls.txt` lists every URL that was live before the restructure.
`pnpm build` runs `scripts/build-redirects.mjs`, which writes `dist/_redirects`
with a 301 for each old URL that no longer exists. A moved page gets two rules,
with and without the trailing slash, because the host looks at `_redirects` before
it looks for a file, and its own slash redirect only works for pages that still
exist. `pnpm check:page` runs `scripts/check-redirects.mjs`, which follows every old
URL in both forms through a model of the host: it must end on a page that exists
after no hop (still exists), only the host slash hop (a slash-less request for a page
that still exists), or exactly one 301 (moved). Anything else fails the build.
(`/resume/` still exists but is now the chooser, so it has no redirect.) The résumé
company pages moved to `/ja/resume/0N-*/`, so `/resume/0N-*/` redirects there. The interim
`/resume/ja/` and `/resume/en/` pages have no redirect and return 404. Do not add
new entries to `old-urls.txt`; to regenerate the list from a build, run
`node scripts/list-live-urls.mjs dist`.

## Article and Slide Scaffold

Markdown entries belong in `src/content/<lang>/articles` or `src/content/<lang>/slides`.
Each entry needs `title`, `description`, and `publishedAt` frontmatter. `draft`
defaults to `true`; only entries explicitly marked `draft: false` produce a
page, appear on the section index, and enter `/rss.xml`.

Articles may also set an optional `image`. It becomes a dimmed background of the
article's generated OGP card; without it the card has a plain background.
Rules for the value (checked by the content schema and again at render time):

- It starts with `/` and names a file under `public/`, for example
  `/articles/assets/2024-03-25-setup-wsl2/setup-wsl2-01.png`.
- The extension is `.jpg`, `.jpeg` or `.png`; case does not matter (`.PNG` is fine).
- No `?`, `#` or backslash, and no `..` segment.
- After symlinks are resolved, the file must still be inside `public/`.

Every published article gets a 1200x630 OGP card at `/og/articles/<lang>/<slug>.png`,
rendered at build time with satori and `@resvg/resvg-js` from the title and a
bundled Noto Sans JP Bold subset (`src/assets/fonts/`, see its README and
`OFL.txt`). Article pages emit `og:` and `twitter:` tags that point to it.
A title with a character outside the bundled subset, or an unreadable `image`,
fails the build and names the article and the offending value (for a file
problem, the error code such as `ENOENT`, not the absolute path). The guards
live in `src/lib/og-guards.mjs` and are covered by
`scripts/check-og-guards.test.mjs`. Slide pages (Slidev output) have no OGP card.
Open follow-ups: #135, #136, #137 (see `src/assets/fonts/README.md`).

Slide filenames and directory segments must use lowercase kebab-case.
`index.md` is unsupported. Their paths become `/slides/<path>/` URLs, for example
`/slides/ja/<deck>/`.

The first published entry is `2023-12-16-sapporo-vim.md`, migrated from
`i9wa4.github.io/slides/2023-12-16-sapporo.vim.qmd` at source revision
`91cdbb721267b656bfbf28474713757c80010ad0`. Daiki confirmed authorship
of the source text. A title slide precedes the three original sections in a
Slidev deck with the default theme at
`https://daikimawatari.formforth.com/slides/ja/2023-12-16-sapporo-vim/`. The build generates the slides index from published Markdown and builds each
published deck; no source index.html is maintained. Quarto presentation settings, CSS, images, and
footer were not copied. The legacy
`https://i9wa4.github.io/slides/2023-12-16-sapporo.vim.html` remains live.
The deck keeps title, description, and canonical metadata without a custom OGP
image or social card.

Ten early blog posts from `i9wa4.github.io/blog/` are published in
`src/content/ja/articles`, with their original publication times and source URLs.
Review authorship, canonical URL, and editorial copy before publishing further
entries; the OGP card is generated from the title (see above). Keep legacy GitHub Pages and Zenn URLs serving;
redirects and removal are separate decisions.
