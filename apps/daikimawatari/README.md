# daikimawatari

This app owns the personal profile surface for
`daikimawatari.formforth.com`.

## 1. Local Preview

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

## 2. Validation

```sh
pnpm --dir apps/daikimawatari build
pnpm --dir apps/daikimawatari check:page
pnpm --dir apps/daikimawatari check:slide-footer
```

`check:slide-footer` opens every slide in headless Chrome (about 150 s) and is not part of `check:page`. Run it when a change can affect a deck. CI runs it on pushes to `main` only, not on pull requests. A slide that does not settle within 15 s is measured once more; any other failure fails at once.

## 3. Deferred Scope

Quarto build wrappers, PDF generation, legacy GitHub Pages
redirects, deployment, and DNS changes are intentionally outside this initial
landing/profile slice.

## 4. Article and Slide Scaffold

## 5. URL Layout

The language is the first folder, and the folder tree is the URL tree. Content files sit in
`src/content/<lang>/<section>/`, and every content page's URL is `/<lang>/<section>/<name>/`.
`urlOf()` in `src/lib/pages.mjs` is the one place that maps a file to its URL:

| Source                                              | URL                                                                 |
| --------------------------------------------------- | ------------------------------------------------------------------- |
| (the entry page, `src/pages/index.astro`)           | `/` (the name and the two languages; no language switch)            |
| (the language tops, `src/pages/[lang]/index.astro`) | `/ja/` and `/en/`                                                   |
| `src/content/ja/articles/<YYYY-MM-DD-slug>.md`      | `/ja/articles/<YYYY-MM-DD-slug>/`                                   |
| `src/content/en/articles/<YYYY-MM-DD-slug>.md`      | `/en/articles/<YYYY-MM-DD-slug>/`                                   |
| `src/content/ja/slides/<deck>.md`                   | `/ja/slides/<deck>/`                                                |
| `src/content/en/slides/<deck>.md`                   | `/en/slides/<deck>/`                                                |
| `src/pages/ja/resume/` (index and `0N-*.md`)        | `/ja/resume/` and `/ja/resume/0N-*/`                                |
| `src/pages/en/resume/index.md`                      | `/en/resume/`                                                       |
| (each language's lists)                             | `/<lang>/articles/` and `/<lang>/slides/`                           |
| (each language's feed)                              | `/ja/rss.xml` and `/en/rss.xml`                                     |
| (each page's card)                                  | `/og/<lang>/<section>/<name>.png`, the page URL with `/og` in front |

The language is not a front matter field: the first folder decides it, and a leftover `lang`
field fails the build. The six company pages under `/ja/resume/` carry `noindex`; the two
indexes do not. Slide Markdown reaches the shared
images with `../assets/` (`src/content/ja/assets/`) because the deck sits in `src/content/ja/slides/`. The shared
deck style is the addon in `src/content/_chrome`, which each deck's front matter names as `../_chrome`, because
Slidev looks for an addon relative to the folder above the deck's folder (`src/content/<lang>/`).

`pnpm check:page` runs `scripts/check-url-tree.mjs`: the pages in `dist` must equal the pages the sources
ask for, and the old `/articles/`, `/slides/` and `/resume/` trees, `/rss.xml` and `_redirects` must be gone.

### 5.1. Top bar

Settings that several places repeat (the name, origin, profile links, language names, the text of the tops and
lists, the feed tag list) live in `src/site.yaml`; `src/lib/site.mjs` is the one loader.

Every page except the Slidev decks starts with one bar (`src/layouts/LangBar.astro`): "Daiki Mawatari" (home)
on the left, the GitHub, LinkedIn and X links, and "ja / en" on the right, with the current language
in bold text and the other as a link. The visible text is the short code; the language's own name is
hidden text, so the accessible name still contains the visible code. The bar is one line from 360 px
and two rows below (name and language, then the links), with 44 px tap targets. Two language versions of one page share a frontmatter key
(`pair: <key>`; the résumé index pages use `pair: resume`). The key drives the link and the
`hreflang` alternates. A page that declares a key needs exactly one published page with the same
key in the other language; a missing twin, a draft twin, a third page with the key, or two pages
in the same language fail the build (`src/lib/lang-pairs.mjs`). A page without a key links to the
other language's list page, for example "English（記事一覧へ）", and has no `hreflang`. The two
language tops and the per-language lists are twins of each other without a key (`LIST_TWINS` in
`src/lib/lang-pairs.mjs`). The entry page `/` has no language line.

### 5.2. Old URLs

There are no redirects. The site used to serve articles and decks at `/articles/<lang>/<name>/` and
`/slides/<lang>/<deck>/`, the résumé chooser at `/resume/` and the feed at `/rss.xml`; all of these answer 404.
`scripts/feed-guids.tsv` freezes the guid of every feed item that existed when the URLs moved, so feed readers
do not show them again; `scripts/check-rss-guids.mjs` checks it.

## 6. Article and Slide Scaffold

Markdown entries belong in `src/content/<lang>/articles` or `src/content/<lang>/slides`.
Each entry needs `title`, `description`, and `publishedAt` frontmatter. `draft`
defaults to `true`; only entries explicitly marked `draft: false` produce a
page, appear on the section index, and enter the feed of their language (`/ja/rss.xml`, `/en/rss.xml`).

`listed` defaults to `true`. It only matters for an entry with `draft: false`:

- `listed: true`: the page is in the section lists, the tag pages, Latest, the feeds and the language switcher.
- `listed: false`: the page is still built at its URL and has `<meta name="robots" content="noindex">`, but it is in none of those places. It keeps its OG card, so a shared link still has a preview, and it links only the tags that have a tag page.
- `draft: true` wins: a draft has no page, whatever `listed` says.

Articles may also set an optional `image`. It becomes a dimmed background of the
article's generated OGP card; without it the card has a plain background.
Rules for the value (checked by the content schema and again at render time):

- It starts with `/` and names a file under `public/`, for example
  `/articles/assets/2024-03-25-setup-wsl2/setup-wsl2-01.png`.
- The extension is `.jpg`, `.jpeg` or `.png`; case does not matter (`.PNG` is fine).
- No `?`, `#` or backslash, and no `..` segment.
- After symlinks are resolved, the file must still be inside `public/`.

Every published article gets a 1200x630 OGP card at `/og/<lang>/articles/<slug>.png`,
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
`index.md` is unsupported. Their paths become `/<lang>/slides/<path>/` URLs, for example
`/ja/slides/<deck>/`.

The first published entry is `2023-12-16-sapporo-vim.md`, migrated from
`i9wa4.github.io/slides/2023-12-16-sapporo.vim.qmd` at source revision
`91cdbb721267b656bfbf28474713757c80010ad0`. Daiki confirmed authorship
of the source text. A title slide precedes the three original sections in a
Slidev deck with the default theme at
`https://daikimawatari.formforth.com/ja/slides/2023-12-16-sapporo-vim/`. The build generates the slides index from published Markdown and builds each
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
