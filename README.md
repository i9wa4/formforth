# Formforth

Formforth is a private monorepo for the root Formforth site and related
publishing surfaces.

## 1. Brand

Formforth is the company name (and the planned name for a future corporation);
Workbench is a Formforth product. This does not state that Formforth is already
incorporated, and Formforth's activity is not limited to Workbench or a
particular technology or profession.

| Brand     | English                              | Japanese                           |
| --------- | ------------------------------------ | ---------------------------------- |
| Formforth | Shape what matters. Move it forward. | 大切なことをかたちにして、その先へ |
| Workbench | A place to tinker. Room to wander.   | 試すことも寄り道もできる場所       |

## 2. Apps

- `apps/formforth`: the root Formforth site for `formforth.com`.
- `apps/workbench`: the Workbench site for `workbench.formforth.com`.
- `apps/daikimawatari`: the personal profile site for
  `daikimawatari.formforth.com`.

There is no root-level package script yet. Run commands from the app directory
or with `pnpm --dir <app>`.

## 3. Local Preview

Use fixed ports when running more than one app locally:

```sh
pnpm --dir apps/formforth exec astro dev --host 127.0.0.1 --port 4321
pnpm --dir apps/workbench dev -- --host 127.0.0.1 --port 4322
pnpm --dir apps/daikimawatari dev -- --host 127.0.0.1 --port 4323
```

Local URLs:

- Formforth root site: <http://127.0.0.1:4321/>
- Workbench: <http://127.0.0.1:4322/>
- Daiki Mawatari profile: <http://127.0.0.1:4323/>

For production-build previews, build first and then run the matching preview
command:

```sh
pnpm --dir apps/formforth build
pnpm --dir apps/formforth exec astro preview --host 127.0.0.1 --port 4321

pnpm --dir apps/workbench build
pnpm --dir apps/workbench preview -- --host 127.0.0.1 --port 4322

pnpm --dir apps/daikimawatari build
pnpm --dir apps/daikimawatari preview -- --host 127.0.0.1 --port 4323
```

## 4. Validation

Run the focused checks for the area you changed:

```sh
git diff --check
pnpm --dir apps/formforth check:preview-consumer
pnpm --dir apps/formforth build
pnpm --dir apps/workbench build
pnpm --dir apps/daikimawatari build
pnpm --dir apps/daikimawatari check:page
```

Repository policies:

- [Private-context intake boundary](docs/private-context-intake.md)

Architecture decisions:

- [Namespace and app boundaries](docs/decisions/0001-namespace-and-app-boundaries.md)
- [Superseded Formforth favicon direction](docs/decisions/0002-formforth-favicon-brand-direction.md)

Contributor procedure lives in [CONTRIBUTING.md](CONTRIBUTING.md).
