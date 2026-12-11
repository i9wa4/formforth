# Contributing

This repository currently has three Astro apps. Keep changes scoped to the app
or document that owns the behavior you are changing.

## 1. Before Editing

1. Start from the GitHub issue that describes the work.
2. Use an issue worktree for implementation work.
3. Read the relevant app files before editing.
4. Keep private-context material out of the repository unless the intake rule in
   `docs/private-context-intake.md` is satisfied.

## 2. Updating The Root Site

The Formforth root site lives in `apps/formforth`.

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

Use `Formforth` for user-facing company text. Preserve technical identifiers
such as `formforth.com`, package names, storage keys, branch names, and file
paths.

## 3. Updating The Workbench Landing Site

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

## 4. Updating The Daiki Mawatari Profile Site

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

## 5. Validation Before Review

Run the smallest relevant check first, then the app build:

```sh
git diff --check
pnpm --dir apps/formforth check:preview-consumer
pnpm --dir apps/formforth build
pnpm --dir apps/workbench build
pnpm --dir apps/daikimawatari build
pnpm --dir apps/daikimawatari check:page
pnpm --dir apps/daikimawatari check:slide-footer
```

`check:slide-footer` (headless Chrome, about 150 s) is for changes that can affect a slide deck; CI runs it on pushes to `main` only, not on pull requests, so run it yourself before you open a pull request that can affect a deck.

Do not deploy, publish, use credentials, probe domains, or mutate production
state as part of local validation.

## 6. Nix Development Shell

Run `nix develop` from the repository root for Node.js, pnpm, and `rumdl`. The
shell also installs Git pre-commit hooks. Dependencies remain app-local; install
them only in the app you are working on, for example:

```sh
nix develop
pnpm --dir apps/formforth install --frozen-lockfile
```

Run `nix fmt` to format Nix, shell, Markdown, and JSON files. Run
`nix flake check` to run the same hooks as CI, including a check that fails on Markdown that `mdfmt` would change. The installed hook also runs in linked worktrees. Hooks skip `zenn/`, Slidev decks
under `slides/`, and font data. The shell does not use credentials or deploy
anything. Wrangler stays pinned in each app's `package.json`; use that app's
`pnpm exec wrangler` when needed.

The `ci` workflow (`.github/workflows/ci.yaml`) runs `nix flake check` and a
gitleaks history scan on pull requests and pushes to `main`. The app GitHub
Actions workflows run only when their app or workflow file changes.
For app changes, run the focused checks listed above.
