// Fits a title into the card's title column: at most four lines, at a size that never makes a long title overflow.
//
// Why East Asian width and not title.length (UTF-16 units, what the first version counted): a full-width character
// (kanji, kana, full-width Latin) is about 1 em wide and a half-width one (ASCII, half-width kana) about 0.6 em, so
// the number of UTF-16 units is a poor proxy for how much horizontal space a title takes. Width tells how many lines
// a title needs at a given size.
//
// The first size is still chosen by length with the old steps (64, 52, 44 px), so every title that fitted before keeps
// exactly the size it had; the width estimate only steps the size down further, and finally cuts the title with an
// ellipsis, when the estimate says the title would need more than four lines.
// There is no kinsoku (line-breaking rules for Japanese): satori may start a line with a closing mark or end one with an
// opening mark, and the width estimate does not try to prevent that.
export const COLUMN = 1040;
export const MAX_LINES = 4;
const SIZES = [64, 52, 44, 36, 30];
const NARROW_EM = 0.6;
// Words wrap before the column edge, so estimate against a slightly narrower column.
const USABLE = COLUMN * 0.92;

const WIDE = [
  [0x1100, 0x115f], [0x2e80, 0x303e], [0x3041, 0x33ff], [0x3400, 0x4dbf], [0x4e00, 0x9fff], [0xa000, 0xa4cf],
  [0xac00, 0xd7a3], [0xf900, 0xfaff], [0xfe30, 0xfe6f], [0xff01, 0xff60], [0xffe0, 0xffe6], [0x1f300, 0x1faff],
  [0x20000, 0x3fffd],
];
export const isWide = (codePoint) => WIDE.some(([from, to]) => codePoint >= from && codePoint <= to);

export const baseSize = (title) => (title.length > 60 ? 44 : title.length > 36 ? 52 : 64);

export function estimateLines(text, size) {
  let lines = 1;
  let used = 0;
  for (const char of text) {
    const advance = isWide(char.codePointAt(0)) ? size : size * NARROW_EM;
    if (used + advance > USABLE) {
      lines += 1;
      used = advance;
    } else {
      used += advance;
    }
  }
  return lines;
}

export function fitTitle(title) {
  let index = SIZES.indexOf(baseSize(title));
  while (estimateLines(title, SIZES[index]) > MAX_LINES && index < SIZES.length - 1) index += 1;
  const size = SIZES[index];
  if (estimateLines(title, size) <= MAX_LINES) return { text: title, size };
  const chars = [...title];
  while (chars.length > 1 && estimateLines(`${chars.join('')}…`, size) > MAX_LINES) chars.pop();
  return { text: `${chars.join('')}…`, size };
}
