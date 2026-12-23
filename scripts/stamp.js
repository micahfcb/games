// Stamps index.html so a phone never mixes old and new files after a deploy.
//
// Why: GitHub Pages lets browsers cache each file for 10 minutes. Right after a
// deploy, a phone could run a new script against an old stylesheet, or mix old
// and new modules. With stamps, each version of a file has its own URL, so the
// page loads one consistent set.
//
// What it writes between the assets:start and assets:end markers in index.html:
// - <meta name="build">: one id for this build. The app shows it as its build
//   label, and the publish script waits until the live page carries it.
// - an import map that points every module in js/ and vendor/ at its stamped
//   URL. Modules import each other by plain relative paths ("./store.js").
// - the stylesheet, a modulepreload for each module, and the entry module.
//
// Stamps are content hashes, not timestamps: running the script twice gives the
// same output, so a test can tell stale stamps apart, and an unchanged file keeps
// its URL and its cached copy.
//
// Run `npm run stamp` after any change. `npm test` fails when stamps are stale or
// when something loads without a stamp.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const START = '<!-- assets:start (written by scripts/stamp.js: run npm run stamp) -->';
const END = '<!-- assets:end -->';
const ENTRY = 'js/main.js';
const STYLESHEET = 'styles.css';
const MODULE_DIRS = ['js', 'vendor'];
// The one remote stylesheet allowed: the Google Fonts fallback.
const ALLOWED_REMOTE_CSS = /^https:\/\/fonts\.googleapis\.com\//;

const read = (path) => readFileSync(join(ROOT, path));
const hash = (data) => createHash('sha256').update(data).digest('hex');
const fileHash = (path) => hash(read(path)).slice(0, 10);

/** Every module file, as a root-relative posix path, sorted. */
export function modules() {
  const out = [];
  const walk = (dir) => {
    if (!existsSync(join(ROOT, dir))) return;
    for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
      const path = posix.join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.m?js$/.test(entry.name)) out.push(path);
    }
  };
  MODULE_DIRS.forEach(walk);
  return out.sort();
}

function stripBlock(html) {
  const from = html.indexOf(START);
  const to = html.indexOf(END);
  if (from < 0 || to < 0 || to < from) throw new Error(`index.html must contain the markers\n${START}\n${END}`);
  return { before: html.slice(0, from), after: html.slice(to + END.length) };
}

/** The build id: a hash of index.html (without its stamp block), every stamped file, and the manifest. */
export function buildId(html = read('index.html').toString()) {
  const { before, after } = stripBlock(html);
  const parts = [before, after, ...[STYLESHEET, ...modules()].map((p) => `${p}:${fileHash(p)}`)];
  if (existsSync(join(ROOT, 'manifest.webmanifest'))) parts.push(read('manifest.webmanifest').toString());
  return hash(parts.join('\n')).slice(0, 8);
}

/** The stamp block for index.html's <head>. */
export function assetBlock(html = read('index.html').toString()) {
  const stamped = (path) => `./${path}?v=${fileHash(path)}`;
  const js = modules();
  if (!js.includes(ENTRY)) throw new Error(`Missing entry module ${ENTRY}`);
  const imports = Object.fromEntries(js.map((path) => [`./${path}`, stamped(path)]));
  return [
    START,
    `<meta name="build" content="${buildId(html)}">`,
    '<script type="importmap">',
    JSON.stringify({ imports }, null, 2),
    '</script>',
    `<link rel="stylesheet" href="${stamped(STYLESHEET)}">`,
    ...js.filter((path) => path !== ENTRY).map((path) => `<link rel="modulepreload" href="${stamped(path)}">`),
    `<script type="module" src="${stamped(ENTRY)}"></script>`,
    END,
  ].join('\n');
}

/** index.html with a fresh stamp block. */
export function stampedIndex(html = read('index.html').toString()) {
  const { before, after } = stripBlock(html);
  return before + assetBlock(html) + after;
}

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1] ?? null;
const isRemote = (url) => /^(https?:)?\/\//i.test(url);

/** Problems in index.html outside the stamp block: files that would load without a stamp. */
export function unversionedRefs(html = read('index.html').toString()) {
  const { before, after } = stripBlock(html);
  const outside = before + after;
  const problems = [];
  for (const tag of outside.match(/<script\b[^>]*>/gi) ?? []) {
    const src = attr(tag, 'src');
    if (src) problems.push(`index.html loads script ${src} outside the stamp block. Put local code in js/ and remote code in vendor/.`);
  }
  for (const tag of outside.match(/<link\b[^>]*>/gi) ?? []) {
    const rel = (attr(tag, 'rel') ?? '').toLowerCase();
    const href = attr(tag, 'href') ?? '';
    if (rel === 'modulepreload') problems.push(`index.html has a modulepreload for ${href} outside the stamp block.`);
    if (rel === 'stylesheet' && !ALLOWED_REMOTE_CSS.test(href)) {
      problems.push(`index.html loads stylesheet ${href} outside the stamp block. Keep all CSS in ${STYLESHEET}.`);
    }
  }
  for (const m of outside.matchAll(/\s(?:src|href)\s*=\s*["'](\/[^"']*)["']/gi)) {
    problems.push(`index.html uses the root path ${m[1]}. Use a relative path: a project site lives under /<repo>/.`);
  }
  const css = read(STYLESHEET).toString();
  for (const m of css.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/gi)) {
    if (!ALLOWED_REMOTE_CSS.test(m[1])) problems.push(`${STYLESHEET} imports ${m[1]}, which loads without a stamp. Keep all CSS in ${STYLESHEET}.`);
  }
  return problems;
}

const IMPORT_RE = /\b(?:import|export)\s[^'"`;]*?\bfrom\s*["']([^"']+)["']|\bimport\s*["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;

/** Problems in the module graph: imports that skip the stamps, point at missing files, or load from a CDN. */
export function importProblems() {
  const known = new Set(modules());
  const problems = [];
  for (const path of known) {
    const source = read(path).toString();
    for (const m of source.matchAll(IMPORT_RE)) {
      const spec = m[1] ?? m[2] ?? m[3];
      if (isRemote(spec)) { problems.push(`${path} imports ${spec} from the network. Save one pinned file in vendor/ instead.`); continue; }
      if (spec.startsWith('/')) { problems.push(`${path} imports ${spec} by root path. Use a relative path.`); continue; }
      if (!spec.startsWith('./') && !spec.startsWith('../')) { problems.push(`${path} imports the bare name ${spec}. Use a relative path to a file in js/ or vendor/.`); continue; }
      if (spec.includes('?')) { problems.push(`${path} imports ${spec} with a query. Drop the query: the import map adds the stamp.`); continue; }
      const target = posix.normalize(posix.join(posix.dirname(path), spec));
      if (!existsSync(join(ROOT, target))) problems.push(`${path} imports ${spec}, but ${target} does not exist.`);
      else if (!known.has(target)) problems.push(`${path} imports ${target}, which is outside js/ and vendor/, so it has no stamp. Move it into js/.`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = stampedIndex();
  writeFileSync(join(ROOT, 'index.html'), html);
  console.log(`Stamped index.html: build ${buildId(html)}`);
  const problems = [...unversionedRefs(html), ...importProblems()];
  if (problems.length) {
    console.error(`\n${problems.length} problem(s) that npm test will fail on:\n- ${problems.join('\n- ')}`);
    process.exitCode = 1;
  }
}
