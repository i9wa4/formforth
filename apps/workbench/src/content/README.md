# Workbench Article Authoring

Use Markdown for ordinary Workbench articles. Create new articles by copying
`article-template.md` to `articles/YYYY-MM-DD-lowercase-ascii-slug.md`.

Use MDX only when an article needs embedded JSX, Astro, or component behavior.
MDX article files must use the same dated article ID convention, for example
`articles/YYYY-MM-DD-component-example.mdx`.
MDX is restricted to trusted-author content because expressions and imports
execute during the static build; ordinary prose stays in Markdown.
Exactly one source file may exist per article ID across `.md` and `.mdx`.

Public article URLs are derived from the article ID, not the source extension:

```text
articles/YYYY-MM-DD-example.md  -> /articles/YYYY-MM-DD-example/
articles/YYYY-MM-DD-example.mdx -> /articles/YYYY-MM-DD-example/
```

If a local rename between `.md` and `.mdx` leaves stale development artifacts,
stop the dev server, remove `node_modules/.astro`, and rebuild.
