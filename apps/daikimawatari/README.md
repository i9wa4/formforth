# daikimawatari

This app owns the personal profile surface for
`daikimawatari.formforth.com`.

## Local Preview

```sh
pnpm --dir apps/daikimawatari dev -- --host 127.0.0.1 --port 4323
```

Local URL:

```text
http://127.0.0.1:4323/
```

## Validation

```sh
pnpm --dir apps/daikimawatari build
pnpm --dir apps/daikimawatari check:page
```

## Deferred Scope

Resume pages, slide indexes, Quarto build wrappers, PDF generation, legacy
GitHub Pages redirects, deployment, and DNS changes are intentionally outside
this initial landing/profile slice.

## Article and Slide Scaffold

Markdown entries belong in `src/content/articles` or `src/content/slides`.
Each entry needs `title`, `description`, and `publishedAt` frontmatter. `draft`
defaults to `true`; only entries explicitly marked `draft: false` produce a
page, appear on the section index, and enter `/rss.xml`.

The first published entry is the text-only sample slide
`2023-12-16-sapporo-vim.md`, migrated from
`i9wa4.github.io/slides/2023-12-16-sapporo.vim.qmd` at source revision
`91cdbb721267b656bfbf28474713757c80010ad0`. Daiki confirmed authorship
of the source text. Quarto presentation settings, CSS, images, and footer were
not copied. The new page is
`https://daikimawatari.formforth.com/slides/2023-12-16-sapporo-vim/`;
the legacy `https://i9wa4.github.io/slides/2023-12-16-sapporo.vim.html`
remains live. This first release uses the content page's title, description,
and canonical metadata without a custom OGP image or social card.

Other migrated bodies remain out of this PR. No link is added from the profile
landing page. Review authorship, republication rights, canonical URL, editorial
copy, and OGP treatment before publishing further entries. Keep legacy GitHub
Pages and Zenn URLs serving; redirects and removal are separate decisions.
