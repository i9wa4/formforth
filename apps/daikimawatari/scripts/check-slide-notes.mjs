import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

// Published slide decks must carry no talk scripts or speaker notes, in the Markdown
// source or in the built output. Slidev turns an HTML comment on a slide, or a
// `presenterNotes` deck, into presenter-view notes; "note slides" are plain slides
// that hold a script. All of them are rejected here.

const NOTE_HEADING = /^#{1,6}\s.*(発表者ノート|スピーカーノート|speaker\s*notes?|presenter\s*notes?)/i;
const NOTE_LABEL = /^\s*notes?\s*[:：]/i;
const NOTE_BLOCK = /<aside\b[^>]*notes|^\s*:{3,}\s*\{?\.?notes/i;

function files(dir, accept) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...files(path, accept));
    else if (accept(path)) found.push(path);
  }
  return found;
}

export function findSourceProblems(source) {
  const problems = [];
  for (const file of files(source, (p) => p.endsWith('.md')).sort()) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    let fence = false;
    let frontMatter = lines[0] === '---';
    lines.forEach((line, index) => {
      const where = `${relative(source, file)}:${index + 1}`;
      if (frontMatter) {
        if (index > 0 && line === '---') frontMatter = false;
        if (/^presenterNotes\s*:\s*(?!false\b)\S/.test(line)) problems.push(`${where}: presenterNotes is enabled`);
        return;
      }
      if (/^\s*(```|~~~)/.test(line)) { fence = !fence; return; }
      if (fence) return;
      const text = line.replace(/`[^`]*`/g, '');
      if (text.includes('<!--')) problems.push(`${where}: HTML comment (Slidev presenter note)`);
      if (NOTE_HEADING.test(line)) problems.push(`${where}: note slide heading`);
      if (NOTE_LABEL.test(line)) problems.push(`${where}: "Note:" line`);
      if (NOTE_BLOCK.test(line)) problems.push(`${where}: notes block`);
    });
  }
  return problems;
}

export function findOutputProblems(dist) {
  const problems = [];
  if (!existsSync(dist)) return problems;
  for (const file of files(dist, (p) => /\.(html|js|json)$/.test(p)).sort()) {
    const text = readFileSync(file, 'utf8');
    const where = relative(dist, file);
    if (/発表者ノート|スピーカーノート/.test(text)) problems.push(`${where}: note slide text in built output`);
    if (/\bnote(?:HTML)?:`[^`]/.test(text) || /"note(?:HTML)?":"[^"]/.test(text)) problems.push(`${where}: presenter note text in built output`);
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('check-slide-notes.mjs')) {
  const args = process.argv.slice(2);
  const option = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? resolve(args[i + 1]) : resolve(fallback); };
  const problems = [
    ...findSourceProblems(option('--slides', 'src/content/slides')),
    ...findOutputProblems(option('--dist', join('dist', 'slides'))),
  ];
  if (problems.length > 0) {
    console.error(`Slide notes found (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log('No talk scripts or speaker notes in slide sources or built output.');
}
