#!/usr/bin/env bash
# Rebuilds src/assets/fonts/NotoSansJP-Bold-subset.woff and NotoSansJP-Bold-subset.chars.txt from the upstream variable
# font (Noto Sans JP, SIL OFL 1.1; https://github.com/google/fonts/tree/main/ofl/notosansjp, file NotoSansJP[wght].ttf).
#
# Usage, from apps/daikimawatari:
#   uv run --with fonttools bash scripts/subset-og-font.sh /path/to/NotoSansJP[wght].ttf
# `node scripts/check-og-font.mjs` then verifies that every character of the list is in the woff.
set -euo pipefail

# fonttools stamps the font's head.modified from this variable, so a fixed value (1980-01-01 UTC unless the caller sets one) keeps the rebuilt woff byte-identical.
export SOURCE_DATE_EPOCH="${SOURCE_DATE_EPOCH:-315532800}"

src="${1:?usage: subset-og-font.sh /path/to/NotoSansJP[wght].ttf}"
out="src/assets/fonts"
work="$(mktemp -d)"
trap 'rm -r "$work"' EXIT

python3 - "$work/unicodes.txt" <<'PY'
import sys

wanted = set(range(0x20, 0x7F))                       # ASCII
for high in range(0xA1, 0xFF):                        # JIS X 0208: every two-byte pair that decodes as EUC-JP
    for low in range(0xA1, 0xFF):
        try:
            text = bytes([high, low]).decode('euc_jp')
        except UnicodeDecodeError:
            continue
        if len(text) == 1:
            wanted.add(ord(text))
wanted.update(map(ord, '\u2019\u201c\u201d\u2026\u2013\u2014\u2018'))          # punctuation
wanted.update([0xFF5E, 0xFF0D, 0x2225, 0xFFE0, 0xFFE1, 0xFFE2, 0xFFE4, 0xFF07, 0xFF02])  # CP932 variants
wanted.update(range(0x2460, 0x2474))                  # circled digits
wanted.update(range(0x2160, 0x216A))                  # roman numerals
wanted.update(range(0xFF61, 0xFFA0))                  # half-width kana
wanted.update(map(ord, '\u3231\u3232\u2116\u2121\u3349\u3314'))                # NEC row 13 symbols
with open(sys.argv[1], 'w') as handle:
    handle.write('\n'.join(f'{code:04X}' for code in sorted(wanted)) + '\n')
PY

fonttools varLib.instancer "$src" wght=700 -o "$work/NotoSansJP-Bold.ttf"
pyftsubset "$work/NotoSansJP-Bold.ttf" --unicodes-file="$work/unicodes.txt" --no-hinting --layout-features= \
  --flavor=woff --output-file="$out/NotoSansJP-Bold-subset.woff"

# The coverage list is what the subset really contains (requested characters that the source font has), in order.
python3 - "$work/unicodes.txt" "$out/NotoSansJP-Bold-subset.woff" "$out/NotoSansJP-Bold-subset.chars.txt" <<'PY'
import sys
from fontTools.ttLib import TTFont

wanted = {int(line, 16) for line in open(sys.argv[1]) if line.strip()}
present = sorted(code for code in TTFont(sys.argv[2]).getBestCmap() if code in wanted)
with open(sys.argv[3], 'w', encoding='utf8') as handle:
    handle.write(''.join(chr(code) for code in present))
PY
