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

Keep entries in draft until authorship, republication rights, canonical URL,
editorial copy, and first-release OGP treatment are reviewed. This scaffold
contains no migrated bodies and adds no links from the profile landing page.
Keep the legacy GitHub Pages and Zenn URLs serving; redirects and removal are
separate decisions. The empty sections are preparatory routes, not a migration
completion signal.
