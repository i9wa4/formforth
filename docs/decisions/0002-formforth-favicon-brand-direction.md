# 0002: Formforth Favicon Brand Direction

## 1. Status

Superseded on 2026-12-02 by the decision to use no icon on the minimal Formforth root site. This record preserves the earlier direction only.

## 2. Context

At the time, the root site had a template-derived favicon. Issue #7 asked for a
direction, not a production asset implementation. The finalized brand hierarchy
states that Formforth is the company name and Workbench is one Formforth
product, so the root favicon must not present the two as peer products.

## 3. Decision

The future root Formforth favicon will use a compact **F monogram**: one clear,
geometric letterform with a stable square silhouette. It should be drawn as a
single-color mark on a solid, high-contrast field, using the root site's
existing evergreen/cream palette rather than a product-specific palette.

The mark is intentionally simple enough to remain recognizable at 16 px. It
should not use a wordmark, a detailed illustration, a combined `F/W` symbol,
or visual language that implies an ordered "explore then implement" workflow.

Workbench may receive its own product favicon in a future, separately scoped
issue. That work must remain visibly related to the Formforth system without
replacing the Formforth root mark.

## 4. Consequences

This decision gives a later asset implementation a bounded target:

- create an accessible SVG root favicon and any required raster/platform
  variants from the F monogram;
- test contrast and recognizability at 16 px, 32 px, and 180 px;
- verify tabs, bookmarks, and supported home-screen surfaces in target
  browsers and platforms;
- update root-site icon links only in that implementation issue.

No asset, icon reference, deployment setting, or platform configuration is
changed by this design-only decision.
