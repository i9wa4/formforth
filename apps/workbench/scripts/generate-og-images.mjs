import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { validateArticleId } from '../src/content/article-id.mjs';
import { parseArticleMetadata } from '../src/content/article-metadata.mjs';

const width = 1200;
const height = 630;
const articlesRoot = resolve(process.env.OG_ARTICLES_ROOT ?? 'src/content/articles');
const outputRoot = resolve(process.env.OG_OUTPUT_ROOT ?? 'dist/og');
const ogFontFiles = [
	resolve('src/assets/fonts/DejaVuSerif-Regular.ttf'),
	resolve('src/assets/fonts/DejaVuSerif-Bold.ttf'),
];
const ogFontFamily = 'DejaVu Serif';

async function articleSourceFiles(directory = articlesRoot) {
	const entries = await readdir(directory, { withFileTypes: true });
	const files = await Promise.all(entries.map(async (entry) => {
		const path = resolve(directory, entry.name);
		if (entry.isDirectory()) return articleSourceFiles(path);
		return entry.isFile() && /\.mdx?$/.test(entry.name) ? [path] : [];
	}));
	return files.flat();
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
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><style>.brand{font:600 28px '${ogFontFamily}';letter-spacing:4px}.title{font:700 64px '${ogFontFamily}'}.description{font:400 28px '${ogFontFamily}'}.rule{stroke:#53645e;stroke-width:3}</style><rect width="1200" height="630" fill="#faf8f2"/><rect x="0" width="28" height="630" fill="#53645e"/><text x="96" y="108" class="brand" fill="#53645e">WORKBENCH</text><line x1="96" y1="140" x2="1104" y2="140" class="rule"/>${titleText}${descriptionText}<text x="96" y="566" class="brand" fill="#53645e">workbench.formforth.com</text></svg>`;
}

const articles = await Promise.all((await articleSourceFiles()).map(async (path) => {
	const file = relative(articlesRoot, path).replaceAll(sep, '/');
	const id = validateArticleId(file.replace(/\.mdx?$/, ''));
	const metadata = parseArticleMetadata(await readFile(path, 'utf8'), file);
	return {
		file,
		metadata,
		id,
	};
}));

await mkdir(outputRoot, { recursive: true });

for (const { file, id, metadata } of articles) {
	if (metadata.draft) continue;
	const { title, description } = metadata;
	const png = new Resvg(svg({ title, description }), {
		font: {
			fontFiles: ogFontFiles,
			loadSystemFonts: false,
			defaultFontFamily: ogFontFamily,
		},
	}).render().asPng();
	if (png.length === 0) throw new Error(`OG image renderer produced an empty PNG: ${file}`);
	await writeFile(resolve(outputRoot, `${id}.png`), png);
}
