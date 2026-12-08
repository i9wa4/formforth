import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Decides whether CI runs the slide footer check (check:slide-footer, about 150 s in headless Chrome).
// CI now calls this only on pushes to main, where the answer is always "run"; the pull request rule below is kept
// but unused by CI. The rule is built to fail safe: the check is skipped only on a pull request, and only when EVERY changed
// file is on the list below of files that cannot change a built deck. Anything else runs the check: a deck,
// the shared deck style (src/content/_chrome), deck images, src/lib, layouts, styles, the build scripts and
// the checks, package.json, the lockfile, the workspace and Astro config, the workflow file, and any path
// that is new or unknown. Pushes to main always run it. No changed files (or a failed git call) also run it.

// Files that cannot change a built deck. Keep this list short; a new kind of file runs the check until it is added here.
export const SKIP_PATTERNS = [
	/^apps\/daikimawatari\/src\/content\/(ja|en)\/articles\//,
	/^apps\/daikimawatari\/src\/pages\/(articles|og|resume|ja\/resume|en\/resume)\//,
	/^apps\/daikimawatari\/src\/pages\/(index\.astro|rss\.xml\.ts)$/,
	/^apps\/daikimawatari\/README\.md$/,
	/^(README|CONTRIBUTING)\.md$/,
	/^docs\//,
	/^zenn\//,
];

export const canSkip = (file) => SKIP_PATTERNS.some((pattern) => pattern.test(file));

// event: the GitHub event name; files: the paths a pull request changes (both sides of a rename).
export const decide = ({ event, files }) => {
	if (event !== 'pull_request') return { run: true, reason: `the event is ${event || 'unknown'}; only pull requests may skip` };
	if (!Array.isArray(files) || files.length === 0) return { run: true, reason: 'no changed files were found' };
	const needed = files.filter((file) => !canSkip(file));
	if (needed.length > 0) {
		const shown = needed.slice(0, 5).join(', ');
		return { run: true, reason: `${needed.length} changed file(s) can affect a deck: ${shown}${needed.length > 5 ? ', ...' : ''}` };
	}
	return { run: false, reason: `all ${files.length} changed file(s) are articles, article pages, resume pages or docs, which cannot change a deck` };
};

// The files a pull request changes, read from the merge commit CI checks out: its first parent is the base.
const changedFiles = () => {
	const parents = execFileSync('git', ['rev-list', '--parents', '-n', '1', 'HEAD'], { encoding: 'utf8' }).trim().split(' ');
	if (parents.length < 3) throw new Error('HEAD is not a merge commit with a base parent');
	const out = execFileSync('git', ['diff', '--name-only', '--no-renames', 'HEAD^1', 'HEAD'], { encoding: 'utf8' });
	return out.split('\n').filter(Boolean);
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const event = process.env.EVENT_NAME;
	let decision;
	if (event !== 'pull_request') {
		decision = decide({ event, files: [] });
	} else {
		try {
			decision = decide({ event, files: changedFiles() });
		} catch (error) {
			decision = { run: true, reason: `could not read the changed files (${error.message.split('\n')[0]})` };
		}
	}
	console.log(`Slide footer check: ${decision.run ? 'run' : 'skipped'} (${decision.reason})`);
	if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `run=${decision.run}\n`);
}
