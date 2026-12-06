# Bundled font for OGP cards

`NotoSansJP-Bold-subset.woff` is Noto Sans JP (wght 700), licensed under the
SIL Open Font License 1.1 (`OFL.txt`). It is used only by `src/lib/og-card.ts`.

Source: https://github.com/google/fonts/tree/main/ofl/notosansjp (`NotoSansJP[wght].ttf`).

Regenerate with fonttools: instance the variable font at `wght=700`
(`fonttools varLib.instancer`), then `pyftsubset --no-hinting --layout-features=
--flavor=woff` with ASCII, JIS X 0208 (all characters decodable as `euc_jp`
two-byte pairs), the punctuation `’“”…–—‘`, and the CP932 (Windows) variants
that Japanese IMEs produce: `～` U+FF5E, `－` U+FF0D, `∥` U+2225, `￠￡￢￤＇＂`,
circled digits `①`–`⑳`, roman numerals `Ⅰ`–`Ⅹ` and half-width kana
(U+FF61–U+FF9F). Only characters present in the source font are listed.
`NotoSansJP-Bold-subset.chars.txt` lists the covered characters. A title that
uses a character outside it fails the build in `og-card.ts`.
