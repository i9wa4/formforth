# 0001: Namespace And App Boundaries

## Status

Accepted for the current bootstrap phase.

## Context

FormForth is the umbrella namespace for long-lived public work that may grow
from a personal project into a company. The repository currently contains two
Astro apps:

- `apps/formforth`: the root FormForth site for `formforth.com`
- `apps/workbench`: the Workbench publishing surface for
  `workbench.formforth.com`

The personal profile is a route under `apps/formforth` at
`formforth.com/daikimawatari`. It previously had a separate app and subdomain.

Issue #1 also sketches future surfaces such as a personal site, resume, slides,
membership, billing, and syndication. Those are intentionally not all present in
the repository yet.

## Decision

Use `formforth.com` as the root namespace. Give separately deployed public
surfaces their own app directory under `apps/`; routes sharing a deployment
remain in the owning app.

Current app ownership:

- `apps/formforth` owns root brand and namespace pages for `formforth.com`.
- `apps/workbench` owns Workbench article publishing and related content
  tooling for `workbench.formforth.com`.
- `apps/formforth` also owns the minimal personal profile route at
  `formforth.com/daikimawatari`.
- Future public surfaces should get their own app directory when they need an
  independent build pipeline, deployment target, or ownership model.

Shared repository docs belong under `docs/`. App-specific authoring,
validation, and operational notes belong in the relevant app directory.

## Boundaries

The root namespace decision does not require every future surface to exist now.
Do not add Clerk, Stripe, D1, R2, member-only content, slide migration, resume
generation, or Zenn export code until a narrower issue defines that scope.

Do not place private-context source material in this repository unless it
passes the intake rule in `docs/private-context-intake.md`.

Deployment and DNS changes remain separate operational work. Documentation
changes to this decision record do not authorize deploys, publication, or
Cloudflare/DNS mutation.

## Consequences

This keeps the initial monorepo simple while preserving stable public URL
ownership. It also gives future work a clear default: add shared decisions to
`docs/`, keep app behavior inside the app that owns it, and defer platform
services until they are needed by a concrete issue.
