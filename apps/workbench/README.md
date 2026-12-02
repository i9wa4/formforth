# Workbench

Workbench is currently a single landing page at `workbench.formforth.com`.
The article and podcast publishing system has been removed from this app; new
content and authoring tools can be designed later.

Run locally from the repository root:

```sh
pnpm --dir apps/workbench dev -- --host 127.0.0.1 --port 4322
pnpm --dir apps/workbench build
pnpm --dir apps/workbench preview -- --host 127.0.0.1 --port 4322
```
