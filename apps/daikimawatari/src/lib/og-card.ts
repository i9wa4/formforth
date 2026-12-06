import { readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

// Astro bundles this module into dist/.prerender, so resolve files from the app root (the build's cwd), not import.meta.url.
const fontDir = join(process.cwd(), 'src', 'assets', 'fonts');
const font = readFileSync(join(fontDir, 'NotoSansJP-Bold-subset.woff'));

const coverage = new Set(readFileSync(join(fontDir, 'NotoSansJP-Bold-subset.chars.txt'), 'utf8'));

const mime: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' };

const publicDir = resolve(process.cwd(), 'public');

const backgroundDataUri = (slug: string, imagePath: string) => {
  const extension = imagePath.slice(imagePath.lastIndexOf('.')).toLowerCase();
  const type = mime[extension];
  if (!type) throw new Error(`OGP card for "${slug}": unsupported background image type: ${imagePath}`);
  const file = resolve(publicDir, `.${imagePath}`);
  if (!file.startsWith(publicDir + sep)) throw new Error(`OGP card for "${slug}": image path leaves public/: ${imagePath}`);
  let bytes: Buffer;
  try {
    bytes = readFileSync(file);
  } catch (error) {
    throw new Error(`OGP card for "${slug}": cannot read background image public${imagePath}: ${(error as Error).message}`);
  }
  return `data:${type};base64,${bytes.toString('base64')}`;
};

// Shrink long titles so they stay within about four lines on the 1040 px text column.
const titleSize = (title: string) => (title.length > 60 ? 44 : title.length > 36 ? 52 : 64);

export async function renderOgCard(slug: string, title: string, imagePath?: string): Promise<Buffer> {
  // Fail the build rather than render a missing-glyph box for a character outside the bundled subset.
  const missing = [...new Set(title)].filter((char) => !coverage.has(char));
  if (missing.length > 0) {
    const listed = missing.map((char) => `"${char}" (U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')})`).join(', ');
    throw new Error(`OGP card for "${slug}": title "${title}" has characters outside the bundled font subset: ${listed}`);
  }

  const background = imagePath
    ? [{
        type: 'img',
        props: {
          src: backgroundDataUri(slug, imagePath),
          width: OG_WIDTH,
          height: OG_HEIGHT,
          style: { position: 'absolute', top: 0, left: 0, objectFit: 'cover' },
        },
      }, {
        type: 'div',
        props: { style: { position: 'absolute', top: 0, left: 0, width: OG_WIDTH, height: OG_HEIGHT, background: 'rgba(23,23,23,0.72)' } },
      }]
    : [];

  // Positioned boxes paint above non-positioned ones, so the text layer is positioned too and comes last.
  const tree = {
    type: 'div',
    props: {
      style: { position: 'relative', display: 'flex', width: OG_WIDTH, height: OG_HEIGHT, background: '#171717', color: '#f5f5f5', fontFamily: 'Noto Sans JP' },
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
                  style: { display: 'flex', width: OG_WIDTH - 160, fontSize: titleSize(title), lineHeight: 1.35, wordBreak: 'break-word', whiteSpace: 'pre-wrap' },
                  children: title,
                },
              },
              {
                type: 'div',
                props: { style: { display: 'flex', fontSize: 32, color: '#c9c9c9' }, children: 'Daiki Mawatari' },
              },
            ],
          },
        },
      ],
    },
  };

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: [{ name: 'Noto Sans JP', data: font, weight: 700, style: 'normal' }],
  });
  return Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } }).render().asPng());
}
