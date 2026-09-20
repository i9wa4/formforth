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
