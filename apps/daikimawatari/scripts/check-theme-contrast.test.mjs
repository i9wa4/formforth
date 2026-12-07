import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');
const [lightBlock, darkBlock] = css.split('@media (prefers-color-scheme: dark)');
assert.ok(darkBlock, 'theme.css needs a prefers-color-scheme: dark block');

const hexValues = (block) => Object.fromEntries([...block.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{3,6});/g)].map(([, name, value]) => [name, value]));
const light = hexValues(lightBlock);
const dark = { ...light, ...hexValues(darkBlock) };

const channels = (hex) => {
	const digits = hex.slice(1);
	const full = digits.length === 3 ? [...digits].map((digit) => digit + digit).join('') : digits;
	return [0, 2, 4].map((offset) => parseInt(full.slice(offset, offset + 2), 16) / 255);
};
const luminance = (hex) => {
	const [r, g, b] = channels(hex).map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

// Light mode keeps the browser link colours, so --link exists (and is checked) only for dark.
for (const [mode, colours, textColours] of [['light', light, ['foreground', 'muted']], ['dark', dark, ['foreground', 'muted', 'link']]]) {
	test(`${mode}: ${textColours.join(', ')} meet WCAG AA against the background`, () => {
		for (const name of textColours) {
			assert.ok(colours[name], `--${name} is defined for ${mode}`);
			const ratio = contrast(colours[name], colours.background);
			assert.ok(ratio >= 4.5, `${mode} --${name} ${colours[name]} on ${colours.background} is ${ratio.toFixed(2)}:1, needs 4.5:1`);
		}
	});

	test(`${mode}: rules and table borders reach 3:1 against the background`, () => {
		const ratio = contrast(colours.rule, colours.background);
		assert.ok(ratio >= 3, `${mode} --rule ${colours.rule} on ${colours.background} is ${ratio.toFixed(2)}:1, needs 3:1`);
	});
}

test('dark: transparent images get a light backing so dark strokes stay visible', () => {
	assert.ok(dark['image-backing'], '--image-backing is set for dark');
	assert.ok(luminance(dark['image-backing']) > 0.8, `dark --image-backing ${dark['image-backing']} must be light`);
});
