# Formforth Root Site

This app owns the root Formforth site for `formforth.com`.

## 1. Local Development

Run the development server on localhost:

```sh
pnpm exec astro dev --host 127.0.0.1 --port 4321
```

The expected local URL is <http://127.0.0.1:4321/>.

## 2. Preview Gateway Consumer Contract

Formforth is only a consumer of the shared private preview gateway. The reusable
gateway, Cloudflare Tunnel, Cloudflare Access policy, preview discovery, reverse
proxy, and WebSocket/HMR support belong to dotfiles issue #326, not this app.

This app must provide:

- a normal Astro dev server bound to `127.0.0.1:4321`;
- root HTML with `<title>Formforth</title>`;
- root-relative asset links so the shared gateway can proxy the app from `/`;
- no Formforth-specific preview subdomain, base path, static gateway registry,
  or invented display name.

Run the local consumer-readiness check from this directory:

```sh
pnpm check:preview-consumer
```

The check refuses a pre-existing localhost listener, starts its own dev server,
fetches the root page, verifies the title, absence of icon links, and gateway ownership
boundary, then confirms cleanup releases the port without using Cloudflare, DNS,
external accounts, deployment, or production data.
