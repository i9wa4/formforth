import { inflateSync } from 'node:zlib';

// Reads the Unicode code points that a WOFF 1.0 font really has glyphs for (cmap formats 4 and 12), with no dependency.
export function woffCodePoints(woff) {
  if (woff.toString('latin1', 0, 4) !== 'wOFF') throw new Error('Not a WOFF 1.0 file');
  let cmap;
  for (let index = 0; index < woff.readUInt16BE(12); index += 1) {
    const entry = 44 + index * 20;
    if (woff.toString('latin1', entry, entry + 4) !== 'cmap') continue;
    const offset = woff.readUInt32BE(entry + 4);
    const compressed = woff.readUInt32BE(entry + 8);
    const original = woff.readUInt32BE(entry + 12);
    const raw = woff.subarray(offset, offset + compressed);
    cmap = compressed < original ? inflateSync(raw) : raw;
  }
  if (!cmap) throw new Error('The font has no cmap table');
  const points = new Set();
  for (let index = 0; index < cmap.readUInt16BE(2); index += 1) {
    const record = 4 + index * 8;
    const platform = cmap.readUInt16BE(record);
    const encoding = cmap.readUInt16BE(record + 2);
    if (!(platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10)))) continue;
    const table = cmap.readUInt32BE(record + 4);
    const format = cmap.readUInt16BE(table);
    if (format === 4) {
      const segments = cmap.readUInt16BE(table + 6) / 2;
      const ends = table + 14;
      const starts = ends + segments * 2 + 2;
      const deltas = starts + segments * 2;
      const ranges = deltas + segments * 2;
      for (let segment = 0; segment < segments; segment += 1) {
        const end = cmap.readUInt16BE(ends + segment * 2);
        const start = cmap.readUInt16BE(starts + segment * 2);
        const delta = cmap.readInt16BE(deltas + segment * 2);
        const rangeOffset = cmap.readUInt16BE(ranges + segment * 2);
        for (let code = start; code <= end && code !== 0xffff; code += 1) {
          const glyph = rangeOffset === 0
            ? (code + delta) & 0xffff
            : cmap.readUInt16BE(ranges + segment * 2 + rangeOffset + (code - start) * 2);
          if (glyph !== 0 && rangeOffset !== 0 ? ((glyph + delta) & 0xffff) !== 0 : glyph !== 0) points.add(code);
        }
      }
    } else if (format === 12) {
      const groups = cmap.readUInt32BE(table + 12);
      for (let group = 0; group < groups; group += 1) {
        const at = table + 16 + group * 12;
        const start = cmap.readUInt32BE(at);
        const end = cmap.readUInt32BE(at + 4);
        const glyph = cmap.readUInt32BE(at + 8);
        for (let code = start; code <= end; code += 1) if (glyph + (code - start) !== 0) points.add(code);
      }
    }
  }
  return points;
}

// Characters of `chars` (the coverage list) that the font does not have, as code points.
export function missingChars(chars, points) {
  return [...chars].filter((char) => !/[\r\n]/.test(char) && !points.has(char.codePointAt(0))).map((char) => char.codePointAt(0));
}
