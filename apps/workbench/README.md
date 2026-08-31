# Workbench

## Article link-card check

Run the focused static rendering check after changing external-link handling:

```sh
pnpm check:link-cards
```

`check:link-cards` verifies standalone URL detection, build-time metadata
fetching, failure fallback to ordinary links, metadata escaping, and generated
production HTML without client-side JavaScript.

## Production WebKit regression check

Run the focused browser check locally after installing the WebKit browser once:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install webkit
pnpm check:webkit
```

`check:webkit` builds the site and tests the local static preview of that
output at an iPhone 13 viewport in WebKit. It verifies that an article starts
at scroll position zero after production CSS is ready and that primary article
navigation works. It never accesses a production site.
