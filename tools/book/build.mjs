#!/usr/bin/env node
// Render the book (Markdown chapters + Mermaid diagrams) to HTML, PDF and EPUB.
// No LLM calls: only mermaid-cli, pandoc and headless Chromium.
//
// Usage (from repo root):
//   ./build-book.sh                        # all formats, book/en -> build/book/
//   ./build-book.sh --formats html,pdf     # pick formats
//   ./build-book.sh --hide-notes           # drop [AUTHOR NOTE]/[LAB TODO] blocks (reader preview)
//   ./build-book.sh --lang zh              # Chinese edition: book/zh -> build/book-zh/
//   ./build-book.sh --lang all             # both editions
//   ./build-book.sh --src DIR --out DIR --title "..."   # any other chapter folder
//
// Diagrams are cached by content hash in assets/diagrams/, so only changed diagrams re-render.

import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');

// ---------- args ----------
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};
const flag = (name) => args.includes(`--${name}`);
if (flag('help')) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split("\n").slice(1, 14).join('\n'));
  process.exit(0);
}
const LANGS = {
  en: { src: 'book/en', out: 'build/book', lang: 'en', title: 'The Software Factory: Rebuilding Legacy Systems with AI Agents' },
  zh: { src: 'book/zh', out: 'build/book-zh', lang: 'zh-Hans', title: '软件工厂：用 AI Agent 重建遗留系统' },
};
const LANG = opt('lang', 'en');
if (LANG === 'all') {
  // Build each edition in turn by re-running this script.
  const rest = args.filter((a, i) => a !== '--lang' && args[i - 1] !== '--lang');
  for (const l of Object.keys(LANGS)) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--lang', l, ...rest], { stdio: 'inherit' });
    if (r.status !== 0) process.exit(r.status ?? 1);
  }
  process.exit(0);
}
if (!LANGS[LANG]) {
  console.error(`ERROR: unknown --lang ${LANG} (use en, zh or all)`);
  process.exit(1);
}
const L = LANGS[LANG];
const SRC = path.resolve(ROOT, opt('src', L.src));
const OUT = path.resolve(ROOT, opt('out', L.out));
const TITLE = opt('title', L.title);
// Diagrams from non-English editions get a prefix so they don't overwrite the English ones.
const DIAG_PREFIX = path.basename(SRC) === 'en' ? '' : `${path.basename(SRC)}--`;
const FORMATS = opt('formats', 'html,pdf,epub').split(',').map((s) => s.trim());
const HIDE_NOTES = flag('hide-notes');
const DIAG = path.join(ROOT, 'assets', 'diagrams');
const CACHE_FILE = path.join(DIAG, '.render-cache.json');

const t0 = Date.now();
const log = (...m) => console.log(...m);
const die = (m) => { console.error(`\nERROR: ${m}`); process.exit(1); };

// ---------- browser ----------
function findChrome() {
  for (const p of [process.env.PUPPETEER_EXECUTABLE_PATH, process.env.CHROME_PATH, '/opt/pw-browsers/chromium']) {
    if (p && fs.existsSync(p)) return p;
  }
  return undefined; // fall back to puppeteer's own download
}
const CHROME = findChrome();
const BROWSER_ARGS = ['--no-sandbox', '--disable-setuid-sandbox'];

// ---------- checks ----------
if (!fs.existsSync(SRC)) die(`source folder not found: ${SRC}`);
const needPandoc = FORMATS.some((f) => ['html', 'pdf', 'epub'].includes(f));
if (needPandoc && spawnSync('pandoc', ['--version']).status !== 0) {
  die('pandoc is not installed (macOS: brew install pandoc; Debian/Ubuntu: apt-get install pandoc)');
}

// ---------- collect chapters ----------
const chapters = fs.readdirSync(SRC).filter((f) => f.endsWith('.md')).sort();
if (!chapters.length) die(`no .md files in ${SRC}`);
log(`Source: ${path.relative(ROOT, SRC)} (${chapters.length} files)`);

// ---------- mermaid ----------
fs.mkdirSync(path.join(DIAG, 'src'), { recursive: true });
fs.mkdirSync(path.join(DIAG, 'svg'), { recursive: true });
const cache = fs.existsSync(CACHE_FILE) ? JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')) : {};
const mmdc = path.join(HERE, 'node_modules', '.bin', 'mmdc');
if (!fs.existsSync(mmdc)) die('dependencies missing: run `npm install` in tools/book (build-book.sh does this for you)');
const ppConfig = path.join(OUT, '.puppeteer.json');
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(ppConfig, JSON.stringify({ ...(CHROME ? { executablePath: CHROME } : {}), args: BROWSER_ARGS }));

let rendered = 0, reused = 0;
function renderDiagram(name, code) {
  const hash = createHash('sha256').update(code).digest('hex').slice(0, 16);
  const svg = path.join(DIAG, 'svg', `${name}.svg`);
  if (cache[name] === hash && fs.existsSync(svg)) { reused++; return svg; }
  const src = path.join(DIAG, 'src', `${name}.mmd`);
  fs.writeFileSync(src, code);
  const r = spawnSync(mmdc, ['-p', ppConfig, '-i', src, '-o', svg, '-q'], { encoding: 'utf8' });
  if (r.status !== 0) die(`diagram ${name} failed to render:\n${(r.stderr || r.stdout || '').slice(0, 1500)}`);
  cache[name] = hash;
  rendered++;
  return svg;
}

// Remove "> [AUTHOR NOTE ...]" / "> [LAB TODO ...]" blockquotes (the whole quote paragraph).
function stripNotes(md) {
  const out = [];
  let skipping = false;
  for (const line of md.split('\n')) {
    if (/^>\s*\[(AUTHOR NOTE|LAB TODO)/.test(line)) { skipping = true; continue; }
    if (skipping && line.startsWith('>')) continue;
    skipping = false;
    out.push(line);
  }
  return out.join('\n');
}

let combined = '';
for (const file of chapters) {
  const stem = file.replace(/\.md$/, '');
  let md = fs.readFileSync(path.join(SRC, file), 'utf8');
  // Drop the language-switcher line (it links between repo pages, not book pages).
  md = md.split('\n').filter((l) => !l.includes('<!-- lang-switch -->')).join('\n');
  let n = 0;
  md = md.replace(/```mermaid\n([\s\S]*?)```/g, (_, code) => {
    n++;
    const svg = renderDiagram(`${DIAG_PREFIX}${stem}--${n}`, code);
    return `![](${svg})`;
  });
  if (HIDE_NOTES) md = stripNotes(md);
  combined += md.trim() + '\n\n';
}
fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2) + '\n');
log(`Diagrams: ${rendered} rendered, ${reused} unchanged (cached)`);

const bookMd = path.join(OUT, 'book.md');
fs.writeFileSync(bookMd, combined);

// ---------- pandoc ----------
const css = path.join(HERE, 'style.css');
// GitHub-flavoured Markdown without TeX math, so dollar amounts stay literal.
const FROM = 'gfm-tex_math_dollars' + (spawnSync('pandoc', ['--list-extensions=gfm']).stdout.toString().includes('tex_math_gfm') ? '-tex_math_gfm' : '');
const meta = ['--metadata', `title=${TITLE}`, '--metadata', `lang=${L.lang}`,
  '--metadata', `date=${new Date().toISOString().slice(0, 10)}`];
const pandoc = (a) => {
  try { execFileSync('pandoc', a, { stdio: ['ignore', 'inherit', 'inherit'] }); }
  catch { die(`pandoc failed: pandoc ${a.join(' ')}`); }
};

const htmlOut = path.join(OUT, 'book.html');
if (FORMATS.includes('html') || FORMATS.includes('pdf')) {
  pandoc([bookMd, '-f', FROM, '-t', 'html5', '-s', '--toc', '--toc-depth=2',
    '--embed-resources', '--css', css, ...meta, '-o', htmlOut]);
  log(`HTML:  ${path.relative(ROOT, htmlOut)}`);
}

if (FORMATS.includes('epub')) {
  const epubOut = path.join(OUT, 'book.epub');
  pandoc([bookMd, '-f', FROM, '-t', 'epub3', '--toc', '--toc-depth=2', '--split-level=1',
    '--css', css, ...meta, '--resource-path', ROOT, '-o', epubOut]);
  log(`EPUB:  ${path.relative(ROOT, epubOut)}`);
}

// ---------- pdf ----------
if (FORMATS.includes('pdf')) {
  const { default: puppeteer } = await import('puppeteer');
  const browser = await puppeteer.launch({ headless: true, executablePath: CHROME, args: BROWSER_ARGS });
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlOut).href, { waitUntil: 'load', timeout: 120000 });
  const pdfOut = path.join(OUT, 'book.pdf');
  await page.pdf({
    path: pdfOut, format: 'A4', printBackground: true,
    margin: { top: '20mm', bottom: '20mm', left: '18mm', right: '18mm' },
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  });
  await browser.close();
  log(`PDF:   ${path.relative(ROOT, pdfOut)}`);
}

fs.rmSync(ppConfig, { force: true });
log(`Done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
