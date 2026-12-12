import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { OG_COLORS } from './og-colors.mjs';
import { assertTitleCovered, readBackgroundDataUri } from './og-guards.mjs';
import { fitTitle, visibleText } from './og-title.mjs';
import { site } from './site.mjs';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

// Astro bundles this module into dist/.prerender, so resolve files from the app root (the build's cwd), not import.meta.url.
const fontDir = join(process.cwd(), 'src', 'assets', 'fonts');
const font = readFileSync(join(fontDir, 'NotoSansJP-Bold-subset.woff'));

const coverage = new Set(readFileSync(join(fontDir, 'NotoSansJP-Bold-subset.chars.txt'), 'utf8'));

const publicDir = join(process.cwd(), 'public');

// The small description: 28 px, at most two lines (the clamp cuts by line, so a long English description can end mid-word).
export const DESCRIPTION_SIZE = 28;
export const DESCRIPTION_LINES = 2;

// Markdown code marks in a front matter title or description are not shown on the card.
const plain = (text: string) => text.replaceAll('`', '');

// The part of a description the card shows: one paragraph (line breaks and runs of spaces become one space), at most two lines.
export const cardDescription = (rawDescription?: string) =>
  rawDescription ? visibleText(plain(rawDescription).replace(/\s+/g, ' ').trim(), DESCRIPTION_SIZE, DESCRIPTION_LINES) : '';

export async function buildOgSvg(slug: string, rawTitle: string, rawDescription?: string, imagePath?: string): Promise<string> {
  const title = plain(rawTitle);
  // Fail the build rather than render a missing-glyph box for a character outside the bundled subset.
  assertTitleCovered(slug, title, coverage);
  // Long titles step down in size and, as a last resort, end in an ellipsis (see og-title.mjs); the ellipsis needs a glyph too.
  const fitted = fitTitle(title);
  if (fitted.text !== title) assertTitleCovered(slug, fitted.text, coverage);
  // The same for the description, but only for the part the card shows.
  const shownDescription = cardDescription(rawDescription);
  if (shownDescription) assertTitleCovered(slug, shownDescription, coverage);

  const background = imagePath
    ? [{
        type: 'img',
        props: {
          src: readBackgroundDataUri(slug, imagePath, publicDir),
          width: OG_WIDTH,
          height: OG_HEIGHT,
          style: { position: 'absolute', top: 0, left: 0, objectFit: 'cover' },
        },
      }, {
        type: 'div',
        props: { style: { position: 'absolute', top: 0, left: 0, width: OG_WIDTH, height: OG_HEIGHT, background: OG_COLORS.overlay } },
      }]
    : [];

  // Positioned boxes paint above non-positioned ones, so the text layer is positioned too and comes last.
  const tree = {
    type: 'div',
    props: {
      style: { position: 'relative', display: 'flex', width: OG_WIDTH, height: OG_HEIGHT, background: OG_COLORS.background, color: OG_COLORS.title, fontFamily: 'Noto Sans JP' },
      children: [
        ...background,
        {
          type: 'div',
          props: {
            style: {
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxSizing: 'border-box',
              width: OG_WIDTH,
              height: OG_HEIGHT,
              padding: '72px 80px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: { display: 'flex', flexDirection: 'column', width: OG_WIDTH - 160 },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: { display: 'flex', width: OG_WIDTH - 160, fontSize: fitted.size, lineHeight: 1.35, wordBreak: 'break-word', whiteSpace: 'pre-wrap' },
                        children: fitted.text,
                      },
                    },
                    ...(shownDescription ? [{
                      type: 'div',
                      props: {
                        style: { display: 'block', width: OG_WIDTH - 160, marginTop: 24, fontSize: DESCRIPTION_SIZE, lineHeight: 1.5, color: OG_COLORS.description, lineClamp: DESCRIPTION_LINES, wordBreak: 'break-word' },
                        children: shownDescription,
                      },
                    }] : []),
                  ],
                },
              },
              {
                // The site address, bottom-left, derived from the origin in src/site.yaml.
                type: 'div',
                props: { style: { display: 'flex', fontSize: 32, color: OG_COLORS.siteName }, children: new URL(site.origin).host },
              },
            ],
          },
        },
      ],
    },
  };

  return satori(tree as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: [{ name: 'Noto Sans JP', data: font, weight: 700, style: 'normal' }],
  });
}

export async function renderOgCard(slug: string, title: string, description?: string, imagePath?: string): Promise<Buffer> {
  const svg = await buildOgSvg(slug, title, description, imagePath);
  return Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } }).render().asPng());
}
