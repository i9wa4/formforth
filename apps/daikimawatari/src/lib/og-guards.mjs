import { readFileSync, realpathSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' };

const codePoint = (char) => `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`;

/**
 * Throw if the title has a character the bundled font subset does not cover.
 * @param {string} slug article id, named in the error
 * @param {string} title
 * @param {Set<string>} coverage characters covered by the font
 */
export function assertTitleCovered(slug, title, coverage) {
	const missing = [...new Set(title)].filter((char) => !coverage.has(char));
	if (missing.length === 0) return;
	const listed = missing.map((char) => `"${char}" (${codePoint(char)})`).join(', ');
	throw new Error(`OGP card for "${slug}": title "${title}" has characters outside the bundled font subset: ${listed}`);
}

/**
 * Read an optional background image from `public/` and return it as a data URI.
 * The leading "/" ("/dir/x.png") is enforced by the content schema (src/content.config.ts), not here;
 * this function resolves the path against `publicDir`. It requires a supported extension (any case)
 * and, after resolving symlinks, a file that stays inside `public/`.
 * Errors name the article and print the error code, not the system message (no absolute paths).
 * @param {string} slug
 * @param {string} imagePath
 * @param {string} publicDir
 */
export function readBackgroundDataUri(slug, imagePath, publicDir) {
	const extension = imagePath.slice(imagePath.lastIndexOf('.')).toLowerCase();
	const type = mime[extension];
	if (!type) throw new Error(`OGP card for "${slug}": unsupported background image type: ${imagePath}`);
	const root = resolve(publicDir);
	const lexical = resolve(root, `.${imagePath}`);
	if (!lexical.startsWith(root + sep)) throw new Error(`OGP card for "${slug}": image path leaves public/: ${imagePath}`);
	let real;
	let realRoot;
	try {
		real = realpathSync(lexical);
		realRoot = realpathSync(root);
	} catch (error) {
		throw new Error(`OGP card for "${slug}": cannot read background image public${imagePath} (${error.code ?? 'unknown error'})`);
	}
	if (!real.startsWith(realRoot + sep)) {
		throw new Error(`OGP card for "${slug}": image path resolves outside public/ (symlink): ${imagePath}`);
	}
	let bytes;
	try {
		bytes = readFileSync(real);
	} catch (error) {
		throw new Error(`OGP card for "${slug}": cannot read background image public${imagePath} (${error.code ?? 'unknown error'})`);
	}
	return `data:${type};base64,${bytes.toString('base64')}`;
}
