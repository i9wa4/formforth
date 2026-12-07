import assert from 'node:assert/strict';
import test from 'node:test';
import { badImageTexts } from '../src/lib/slide-captions.mjs';

const figure = (alt, caption = alt) => `<figure><img src="x.png" alt="${alt}"><figcaption>${caption}</figcaption></figure>`;

test('planted failures: each file-name-like form is caught in alt, caption, title and Markdown images', () => {
	for (const bad of ['IMG20240922183711 Trimmed image', 'photo.jpg', 'CleanShot 2025-01-01 at 10.00.00', 'スクリーンショット 2025-05-22 10.00.00', 'a3f9c1d4e5b6a7c8', 'Cursor Settings Chat Msg Size image', 'Gitignore X image', 'Trimmed image', 'my cropped image', 'Resized-image']) {
		assert.ok(badImageTexts(figure(bad)).length > 0, `figure ${bad}`);
		assert.ok(badImageTexts(`![${bad}](a/b.png)`).length > 0, `markdown alt ${bad}`);
		assert.ok(badImageTexts(`![ok](a/b.png "${bad}")`).length > 0, `markdown title ${bad}`);
		assert.ok(badImageTexts(`<img src="x.png" alt="ok" title="${bad}">`).length > 0, `html title ${bad}`);
		assert.ok(badImageTexts(`<figure><img alt="図"><figcaption>${bad}</figcaption></figure>`).length > 0, `caption only ${bad}`);
	}
});

test('human captions and short generic alt text pass', () => {
	for (const good of ['GENDA Creators Blog', '図', 'スクリーンショット', '画像', 'jupyter-databricks-kernel README', '8/5 の記事。今回割愛しますが BigQuery Studio が', 'Logo image', 'GitHub 等で利用しているアイコン']) {
		assert.deepEqual(badImageTexts(figure(good)), [], good);
	}
});

test('file names in fenced code are not captions', () => {
	assert.deepEqual(badImageTexts('```md\n![x](shot.png)\n<figcaption>shot.png</figcaption>\n```'), []);
});

test('markup with entities is decoded before it is checked', () => {
	assert.ok(badImageTexts('<img alt="a &amp; b.png">').length > 0);
});
