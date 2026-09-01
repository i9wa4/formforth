import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { validateArticleId } from '../src/content/article-id.mjs';

const width = 1200;
const height = 630;
const articlesRoot = resolve(process.env.OG_ARTICLES_ROOT ?? 'src/content/articles');
const outputRoot = resolve(process.env.OG_OUTPUT_ROOT ?? 'dist/og');

function frontmatter(source, file) {
	const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
	if (!match) throw new Error(`OG image generation requires frontmatter: ${file}`);
	return match[1];
}

function field(header, name, file) {
	const match = header.match(new RegExp(`^${name}:\\s*["']?(.+?)["']?\\s*$`, 'm'));
	if (!match) throw new Error(`OG image generation requires ${name}: ${file}`);
	return match[1];
}

function escapeXml(value) {
	return value.replace(/[<>&'\"]/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[character]);
}

function wrap(text, limit) {
	const words = text.trim().split(/\s+/);
	const lines = [];
	let line = '';
	for (const word of words) {
		if (line && `${line} ${word}`.length > limit) {
			lines.push(line);
			line = word;
		} else line = line ? `${line} ${word}` : word;
	}
	if (line) lines.push(line);
	return lines.slice(0, 4);
}

function svg({ title, description }) {
	const titleLines = wrap(title, 28);
	const descriptionLines = wrap(description, 65);
	const titleText = titleLines.map((line, index) => `<text x="92" y="${210 + index * 78}" class="title">${escapeXml(line)}</text>`).join('');
	const descriptionY = 260 + titleLines.length * 78;
	const descriptionText = descriptionLines.map((line, index) => `<text x="96" y="${descriptionY + index * 38}" class="description">${escapeXml(line)}</text>`).join('');
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><style>.brand{font:600 28px serif;letter-spacing:4px}.title{font:700 64px serif}.description{font:400 28px serif}.rule{stroke:#53645e;stroke-width:3}</style><rect width="1200" height="630" fill="#faf8f2"/><rect x="0" width="28" height="630" fill="#53645e"/><text x="96" y="108" class="brand" fill="#53645e">WORKBENCH</text><line x1="96" y1="140" x2="1104" y2="140" class="rule"/>${titleText}${descriptionText}<text x="96" y="566" class="brand" fill="#53645e">workbench.formforth.com</text></svg>`;
}

const entries = await readdir(articlesRoot, { withFileTypes: true });
await mkdir(outputRoot, { recursive: true });

for (const entry of entries.filter((entry) => entry.isFile() && /\.mdx?$/.test(entry.name))) {
	const id = validateArticleId(entry.name.replace(/\.mdx?$/, ''));
	const source = await readFile(resolve(articlesRoot, entry.name), 'utf8');
	const header = frontmatter(source, entry.name);
	if (/^draft:\s*true\s*$/m.test(header)) continue;
	const title = field(header, 'title', entry.name);
	const description = field(header, 'description', entry.name);
	const png = new Resvg(svg({ title, description }), { font: { loadSystemFonts: true, defaultFontFamily: 'serif' } }).render().asPng();
	if (png.length === 0) throw new Error(`OG image renderer produced an empty PNG: ${entry.name}`);
	await writeFile(resolve(outputRoot, `${id}.png`), png);
}
