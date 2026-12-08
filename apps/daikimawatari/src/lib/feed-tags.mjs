// The tags that get a feed of their own, besides the all-content feed of each language. Tag pages exist for every tag;
// feeds are what readers subscribe to, so they are listed here on purpose and do not come and go with tag churn.
// The list is `feeds.feedTags` in src/site.yaml, the one file for the site's settings.
import { site } from './site.mjs';

export const feedTags = site.feeds.feedTags;
