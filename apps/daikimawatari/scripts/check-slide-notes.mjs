import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

// Published slide decks must carry no talk scripts or speaker notes, in the Markdown
// source or in the built output. Slidev turns an HTML comment on a slide, or a
// `presenterNotes` deck, into presenter-view notes; "note slides" are plain slides
// that hold a script. All of them are rejected here.

const NOTE_WORDS = '発表者ノート|スピーカーノート|speaker\\s*notes?|presenter\\s*notes?';
// Script words count only at the START of a heading ("## スクリプト", "## トークスクリプト（5分）",
// "## 台本: ..."); "## シェルスクリプト" and "## Pythonスクリプト集" are ordinary slides.
const SCRIPT_WORDS = '台本|(?:トーク)?スクリプト|talk\\s*scripts?';
const NOTE_HEADING = new RegExp(`^\\s{0,3}#{1,6}\\s.*(?:${NOTE_WORDS})|^\\s{0,3}#{1,6}\\s*(?:${SCRIPT_WORDS})`, 'i');
const BOLD_NOTE_LINE = new RegExp(`^\\s*(?:\\*\\*|__)\\s*(?:${NOTE_WORDS}|${SCRIPT_WORDS})\\s*[:：]?\\s*(?:\\*\\*|__)\\s*[:：]?\\s*$`, 'i');
// "Note:", "> Note:", "- Note:", "1. Note:", "**Note:**", "**Note**:"
const NOTE_LABEL = /^\s*(?:(?:>|[-*+]|\d+[.)])\s+)*(?:\*\*|__)?\s*notes?\s*(?:\*\*|__)?\s*[:：]/i;
// <aside class="notes">, <div class="notes">, <p class=notes>, also with the attribute on the next line; ::: notes
const NOTE_ELEMENT = /<(?:aside|div|section|p)\b[^>]*\bclass\s*=\s*(?:["'][^"']*\bnotes?\b|notes?\b)/i;
const NOTE_FENCE = /^\s*:{3,}\s*\{?\.?notes?\b/i;

function files(dir, accept) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...files(path, accept));
    else if (accept(path)) found.push(path);
  }
  return found;
}

// Lines of one deck with the front matter, fenced code (``` or ~~~, any length >= 3,
// closed by the same character and at least the same length) and inline code blanked,
// so only prose is checked. Blanked lines keep their line numbers.
export function prose(text) {
  const lines = text.split(/\r?\n/);
  let front = lines[0] === '---';
  let fence = null;
  const frontMatter = [];
  const body = lines.map((line, index) => {
    if (front) {
      if (index > 0 && line === '---') front = false;
      frontMatter.push([index, line]);
      return '';
    }
    const open = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (open && open[1][0] === fence[0] && open[1].length >= fence.length && /^\s{0,3}(`+|~+)\s*$/.test(line)) fence = null;
      return '';
    }
    if (open) { fence = open[1]; return ''; }
    return line.replace(/(`+)[^`]*?\1/g, '');
  });
  return { body, frontMatter };
}

export function findSourceProblems(source) {
  const problems = [];
  for (const file of files(source, (p) => p.endsWith('.md')).sort()) {
    const { body, frontMatter } = prose(readFileSync(file, 'utf8'));
    const name = relative(source, file);
    for (const [index, line] of frontMatter) {
      if (/^presenterNotes\s*:\s*(?!false\b)\S/.test(line)) problems.push(`${name}:${index + 1}: presenterNotes is enabled`);
    }
    body.forEach((line, index) => {
      const where = `${name}:${index + 1}`;
      if (line.includes('<!--')) problems.push(`${where}: HTML comment (Slidev presenter note)`);
      if (NOTE_HEADING.test(line)) problems.push(`${where}: note or script slide heading`);
      if (BOLD_NOTE_LINE.test(line)) problems.push(`${where}: bold note label`);
      if (NOTE_LABEL.test(line)) problems.push(`${where}: "Note:" line`);
      if (NOTE_FENCE.test(line)) problems.push(`${where}: notes block`);
    });
    // elements whose attributes may continue on the next lines
    const joined = body.join('\n');
    for (const match of joined.matchAll(new RegExp(NOTE_ELEMENT.source, 'gi'))) {
      const line = joined.slice(0, match.index).split('\n').length;
      problems.push(`${name}:${line}: notes element`);
    }
  }
  return problems;
}

// Built output: presenter notes live in the bundles as non-empty `note`/`noteHTML` fields,
// and a note slide shows up as a slide title or heading. Ordinary prose that merely
// mentions the words is fine.
const OUTPUT_TITLE = new RegExp(`(?:\\btitle:\`|"title":"|<h[1-6][^>]*>)[^\`"<]*(?:${NOTE_WORDS})`, 'i');

export function findOutputProblems(dist) {
  const problems = [];
  if (!existsSync(dist)) return problems;
  for (const file of files(dist, (p) => /\.(html|js|json)$/.test(p)).sort()) {
    const text = readFileSync(file, 'utf8');
    const where = relative(dist, file);
    if (OUTPUT_TITLE.test(text)) problems.push(`${where}: note slide in built output`);
    if (/\bnote(?:HTML)?:`[^`]/.test(text) || /"note(?:HTML)?":"[^"]/.test(text)) problems.push(`${where}: presenter note text in built output`);
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('check-slide-notes.mjs')) {
  const args = process.argv.slice(2);
  const option = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? resolve(args[i + 1]) : resolve(fallback); };
  const problems = [
    ...(args.includes('--slides') ? [option('--slides', '')] : ['src/content/ja/slides', 'src/content/en/slides'].map((dir) => resolve(dir))).flatMap((dir) => findSourceProblems(dir)),
    ...(args.includes('--dist') ? [option('--dist', '')] : [join('dist', 'ja', 'slides'), join('dist', 'en', 'slides')].map((dir) => resolve(dir))).flatMap((dir) => findOutputProblems(dir)),
  ];
  if (problems.length > 0) {
    console.error(`Slide notes found (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log('No talk scripts or speaker notes in slide sources or built output.');
}
