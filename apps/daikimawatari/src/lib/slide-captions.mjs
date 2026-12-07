// Finds image alt text, title text and captions in a deck's Markdown that look like a file name or machine text.
// Slides show an image's caption to the audience, so a file name there is an embarrassing leak of the migration.
const BAD = [
  [/\.(?:png|jpe?g|gif|webp|svg|heic)\b/i, 'an image file extension'],
  [/\b(?:IMG|DSC|PXL)_?\d{6,}|CleanShot|Screen ?shot[ _-]?\d|スクリーンショット\s*\d{4}/i, 'a camera or screenshot tool file name'],
  [/\b[0-9a-f]{12,}\b/i, 'a hash'],
  [/^[A-Z][A-Za-z0-9]*(?: [A-Za-z0-9]+)+ image$/, 'a file name turned into "<Title Case Name> image"'],
  [/\b(?:Trimmed|Cropped|Resized|Compressed|Edited)[ _-]+image\b/i, 'the left-over of an image-processing file name such as "Trimmed image"'],
];

const decode = (text) => text.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");

// Returns [{ text, why }] for every alt, title or caption in `markdown` that looks machine-made. Fenced code is skipped.
export function badImageTexts(markdown) {
  const prose = markdown.split('\n').reduce((state, line) => {
    if (/^\s*```/.test(line)) state.fence = !state.fence;
    else if (!state.fence) state.lines.push(line);
    return state;
  }, { fence: false, lines: [] }).lines.join('\n');
  const texts = [
    ...[...prose.matchAll(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g)].flatMap((match) => [match[1], match[3]]),
    ...[...prose.matchAll(/<img\b[^>]*>/g)].flatMap((match) => [/\balt="([^"]*)"/.exec(match[0])?.[1], /\btitle="([^"]*)"/.exec(match[0])?.[1]]),
    ...[...prose.matchAll(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/g)].map((match) => match[1].replace(/<[^>]+>/g, '')),
  ];
  return texts.filter(Boolean).map(decode).flatMap((text) => BAD.filter(([pattern]) => pattern.test(text)).map(([, why]) => ({ text, why })));
}
