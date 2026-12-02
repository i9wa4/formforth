# Contributing

This repository currently has three Astro apps. Keep changes scoped to the app
or document that owns the behavior you are changing.

## Before Editing

1. Start from the GitHub issue that describes the work.
2. Use an issue worktree for implementation work.
3. Read the relevant app files before editing.
4. Keep private-context material out of the repository unless the intake rule in
   `docs/private-context-intake.md` is satisfied.

## Updating The Root Site

The FormForth root site lives in `apps/formforth`.

Common commands:

```sh
pnpm --dir apps/formforth exec astro dev --host 127.0.0.1 --port 4321
pnpm --dir apps/formforth check:preview-consumer
pnpm --dir apps/formforth build
pnpm --dir apps/formforth exec astro preview --host 127.0.0.1 --port 4321
```

Local URL:

```text
http://127.0.0.1:4321/
```

Use `FormForth` for user-facing product text. Preserve technical identifiers
such as `formforth.com`, package names, storage keys, branch names, and file
paths.

## Updating The Workbench Landing Site

Workbench lives in `apps/workbench` and currently serves one landing page.

Common commands:

```sh
pnpm --dir apps/workbench dev -- --host 127.0.0.1 --port 4322
pnpm --dir apps/workbench build
pnpm --dir apps/workbench preview -- --host 127.0.0.1 --port 4322
```

Local URL: `http://127.0.0.1:4322/`.

Article and podcast publishing are deferred; their previous routes and authoring
tools are no longer part of this app.

## Updating The Daiki Mawatari Profile Site

The personal profile surface lives in `apps/daikimawatari`.

Common commands:

```sh
pnpm --dir apps/daikimawatari dev -- --host 127.0.0.1 --port 4323
pnpm --dir apps/daikimawatari build
pnpm --dir apps/daikimawatari check:page
pnpm --dir apps/daikimawatari preview -- --host 127.0.0.1 --port 4323
```

Local URL:

```text
http://127.0.0.1:4323/
```

Resume pages, slide indexes, Quarto build wrappers, PDF generation, legacy
redirects, deployment, and DNS changes require narrower follow-up issues.

## Validation Before Review

Run the smallest relevant check first, then the app build:

```sh
git diff --check
pnpm --dir apps/formforth check:preview-consumer
pnpm --dir apps/formforth build
pnpm --dir apps/workbench build
pnpm --dir apps/daikimawatari build
pnpm --dir apps/daikimawatari check:page
```

Do not deploy, publish, use credentials, probe domains, or mutate production
state as part of local validation.
