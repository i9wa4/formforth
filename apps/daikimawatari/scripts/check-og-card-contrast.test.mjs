import assert from 'node:assert/strict';
import test from 'node:test';
import { OG_COLORS } from '../src/lib/og-colors.mjs';

const channels = (hex) => [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
const luminance = (rgb) => {
	const [r, g, b] = rgb.map((value) => value / 255).map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

test('OG card: title and site name reach WCAG AAA (7:1) on the card background', () => {
	for (const name of ['title', 'siteName', 'description']) {
		const ratio = contrast(channels(OG_COLORS[name]), channels(OG_COLORS.background));
		assert.ok(ratio >= 7, `OG ${name} ${OG_COLORS[name]} on ${OG_COLORS.background} is ${ratio.toFixed(2)}:1, needs 7:1`);
	}
});

test('OG card: text stays at 4.5:1 or better over the veil on the darkest and lightest background image', () => {
	const [, red, green, blue, alpha] = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(OG_COLORS.overlay) ?? [];
	assert.ok(alpha, 'overlay must be rgba(r,g,b,a)');
	const veil = [red, green, blue].map(Number);
	for (const [label, base] of [['black', [0, 0, 0]], ['white', [255, 255, 255]]]) {
		const blended = veil.map((value, index) => Math.round(value * Number(alpha) + base[index] * (1 - Number(alpha))));
		for (const name of ['title', 'siteName', 'description']) {
			const ratio = contrast(channels(OG_COLORS[name]), blended);
			assert.ok(ratio >= 4.5, `OG ${name} over the veil on a ${label} image is ${ratio.toFixed(2)}:1, needs 4.5:1`);
		}
	}
});
