import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as yaml from 'js-yaml';
import { decide } from './slide-check-needed.mjs';

const pr = (...files) => decide({ event: 'pull_request', files });
const app = 'apps/daikimawatari/';

test('a pull request that changes only articles, article pages, resume pages or docs skips the check', () => {
	assert.equal(pr(`${app}src/content/ja/articles/2026-12-01-a.md`).run, false);
	assert.equal(pr(`${app}src/content/en/articles/2026-12-01-a.md`, `${app}src/content/ja/articles/2026-12-01-b.md`).run, false);
	assert.equal(pr(`${app}src/pages/articles/[...slug].astro`, `${app}src/pages/og/articles/[...slug].png.ts`).run, false);
	assert.equal(pr(`${app}src/pages/ja/resume/index.md`, `${app}src/pages/en/resume/index.md`, `${app}src/pages/resume/index.astro`).run, false);
	assert.equal(pr(`${app}src/pages/index.astro`, `${app}src/pages/rss.xml.ts`).run, false);
	assert.equal(pr(`${app}README.md`, 'docs/github-actions-run-time.md', 'zenn/articles/a.md', 'CONTRIBUTING.md').run, false);
});

test('every kind of change that can affect a deck runs the check', () => {
	const mustRun = {
		'a deck': `${app}src/content/ja/slides/2026-01-01-deck.md`,
		'an English deck': `${app}src/content/en/slides/2026-02-13-databricks-cfp-demo.md`,
		'the shared deck style': `${app}src/content/_chrome/global-bottom.vue`,
		'the deck addon package': `${app}src/content/_chrome/package.json`,
		'deck images': `${app}src/content/ja/assets/common/icon_hhkb3.png`,
		'a shared library': `${app}src/lib/content-files.mjs`,
		'a layout': `${app}src/layouts/ContentIndex.astro`,
		'a style': `${app}src/styles/global.css`,
		'a shared asset': `${app}src/assets/fonts/OFL.txt`,
		'a public file': `${app}public/favicon.svg`,
		'the slide list page': `${app}src/pages/slides/ja/index.astro`,
		'the collection config': `${app}src/content.config.ts`,
		'package.json': `${app}package.json`,
		'the lockfile': `${app}pnpm-lock.yaml`,
		'the workspace file': `${app}pnpm-workspace.yaml`,
		'the Astro config': `${app}astro.config.mjs`,
		'the deck build script': `${app}scripts/build-slides.mjs`,
		'the footer check': `${app}scripts/check-slide-footer-room.mjs`,
		'this gate': `${app}scripts/slide-check-needed.mjs`,
		'the workflow file': '.github/workflows/daikimawatari-build.yml',
		'another workflow': '.github/workflows/deploy.yml',
		'an unknown new path': `${app}something/new.txt`,
	};
	for (const [name, file] of Object.entries(mustRun)) assert.equal(pr(file).run, true, `${name} must run the check`);
});

test('one file that can affect a deck is enough, even next to articles', () => {
	assert.equal(pr(`${app}src/content/ja/articles/a.md`, `${app}src/content/ja/slides/b.md`).run, true);
	assert.equal(pr('docs/a.md', `${app}package.json`).run, true);
});

test('a file moved out of the decks counts as a deck change (both paths are listed)', () => {
	assert.equal(pr(`${app}src/content/ja/slides/old.md`, `${app}src/content/ja/articles/old.md`).run, true);
});

test('only pull requests can skip', () => {
	assert.equal(decide({ event: 'push', files: [`${app}src/content/ja/articles/a.md`] }).run, true);
	assert.equal(decide({ event: 'workflow_dispatch', files: [`${app}src/content/ja/articles/a.md`] }).run, true);
	assert.equal(decide({ event: undefined, files: [`${app}src/content/ja/articles/a.md`] }).run, true);
});

test('no changed files, or a missing list, runs the check', () => {
	assert.equal(pr().run, true);
	assert.equal(decide({ event: 'pull_request', files: undefined }).run, true);
});

test('the reason names the files that made the check run', () => {
	assert.match(pr(`${app}src/content/ja/slides/b.md`).reason, /src\/content\/ja\/slides\/b\.md/);
});

// The wiring: the gate and the check must stay connected, or the check could be skipped for good or run for nothing.
const workflow = yaml.load(readFileSync(new URL('../../../.github/workflows/daikimawatari-build.yml', import.meta.url), 'utf8'));
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const steps = workflow.jobs.build.steps;

test('check:page no longer runs the footer check; its own script does', () => {
	assert.ok(!pkg.scripts['check:page'].includes('check-slide-footer-room'), 'check:page must not run the footer check');
	assert.equal(pkg.scripts['check:slide-footer'], 'node scripts/check-slide-footer-room.mjs');
	assert.ok(pkg.scripts['check:page'].includes('scripts/slide-check-needed.test.mjs'), 'check:page must run the gate tests');
});

test('the workflow runs the gate, then the footer check on pushes only, and only when the gate says run', () => {
	const gate = steps.find((step) => step.id === 'slides');
	assert.ok(gate, 'a step with id slides must exist');
	assert.match(gate.run, /slide-check-needed\.mjs/);
	assert.equal(gate.env.EVENT_NAME, '${{ github.event_name }}');
	assert.equal(gate.if, "github.event_name == 'push'", 'the gate runs on pushes only');
	const footer = steps.filter((step) => /check:slide-footer/.test(step.run || ''));
	assert.equal(footer.length, 1, 'exactly one step runs check:slide-footer');
	assert.equal(footer[0].if, "github.event_name == 'push' && steps.slides.outputs.run == 'true'", 'the footer check runs on pushes only, and only when the gate says run');
	assert.ok(steps.indexOf(gate) < steps.indexOf(footer[0]), 'the gate must come before the footer check');
	assert.ok(steps.some((step) => /pnpm .*build$/.test((step.run || '').trim())), 'the build step must still run for every run');
});

test('the checkout keeps the base commit for the diff', () => {
	const checkout = steps.find((step) => /actions\/checkout@/.test(step.uses || ''));
	assert.equal(checkout.with['fetch-depth'], 2);
	assert.equal(checkout.with['persist-credentials'], false);
});
