/* ============================================================
   VantaUI build — bundle src/vantaui.css into dist/ with LightningCSS.
   Inlines the local @import graph, keeps cascade layers, adds vendor
   prefixes for the browserslist targets, and emits both a readable
   bundle and a minified one.

   The remote Google Fonts @import can't be inlined (it isn't a local
   file), so we strip it from a temporary entry before bundling and
   re-insert it after the leading @layer statement — the one spot where
   @import is still valid.
     node scripts/build.mjs

     Claude Generated because it's good at it, verified by hand and it's okay.
   ============================================================ */

import {bundle} from 'lightningcss';
import {buildSync as esbuild} from 'esbuild';
import {mkdirSync, writeFileSync, readFileSync, rmSync, copyFileSync, readdirSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, resolve, basename} from 'node:path';
import {scanUniverse, catalogNames} from './lib/css-universe.mjs';
import {genLintRules} from './gen-lint-rules.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const srcDir = resolve(root, 'src');
const entry = resolve(srcDir, 'vantaui.css');
const tmpEntry = resolve(srcDir, '__vantaui_build_entry.css');
const outDir = resolve(root, 'dist');
const docsDir = resolve(root, 'docs');
const docsDistDir = resolve(docsDir, 'dist');

// ============================================================
// Docs coverage gate — every shipping component must be documented.
//
// The LLM docs in docs/ are hand-curated prose and silently drift from src/
// (a third of the library once shipped undocumented). This makes that a build
// error: each src/components/*.css must (a) have an entry here mapping it to
// the term(s) the docs use for it — a filename ≠ the user-facing name (e.g.
// `appshell` → "App frame") — and (b) be findable by at least one of those
// terms in BOTH a topic file (docs/llms-<topic>.txt) and the single-file
// docs/llms-full.txt. Adding a new component with no entry here fails the
// build, forcing you to document it. See CLAUDE.md.
// ============================================================
const DOC_TERMS = {
  alert: ['alert', '[role="status"]'],
  appshell: ['app frame'],
  // Not a component: the shared corner-shape @supports enhancement (the
  // per-component blocks merged into one file). Documented with theming.
  'corner-shape': ['corner-shape'],
  avatar: ['avatar'],
  badge: ['badge'],
  button: ['button'],
  carousel: ['carousel'],
  'empty-state': ['empty state', '.empty'],
  footer: ['footer'],
  forms: ['field', '<input>', 'checkbox'],
  gauge: ['gauge'],
  header: ['app bar', 'header'],
  lists: ['description list', '<dl>'],
  menu: ['dropdown', 'action menu'],
  meter: ['meter'],
  navigation: ['side rail', 'breadcrumb', 'drawer'],
  overlay: ['modal', 'key/value', 'divider', 'tooltip'],
  pagination: ['pagination'],
  panel: ['panel'],
  rating: ['rating'],
  segmented: ['segmented'],
  skeleton: ['skeleton'],
  spinner: ['spinner'],
  stepper: ['stepper'],
  table: ['table'],
  tabs: ['tab strip', 'role="tab"'],
  timeline: ['timeline'],
  toast: ['toast'],
  toolbar: ['toolbar'],
  tree: ['tree'],
};

// Same guarantee for opt-in add-ons (src/ext/**). Each add-on component must
// be findable by one of its terms in a topic file AND in llms-full.txt — the
// add-ons are documented in docs/llms-extensions.txt. Pure @import manifests
// (e.g. stats.css) carry no rules of their own, so they are skipped.
const EXT_DOC_TERMS = {
  dev: ['dev linter', 'data-vui-lint'],
  prose: ['prose'],
  'stat-card': ['stat card'],
  bars: ['bar chart'],
  leaderboard: ['leaderboard'],
  heatmap: ['heatmap'],
  sparkline: ['sparkline'],
  donut: ['donut'],
  delta: ['delta'],
  legend: ['legend'],
};
const EXT_MANIFESTS = new Set(['stats']); // entry files that only re-export parts
const EXT_DIRS = ['ext/dev', 'ext/prose', 'ext/stats'];

function checkDocsCoverage() {
  const components = readdirSync(resolve(srcDir, 'components'))
    .filter(f => f.endsWith('.css'))
    .map(f => basename(f, '.css'));

  const docFiles = readdirSync(docsDir).filter(f => /^llms.*\.txt$/.test(f));
  const read = f => readFileSync(resolve(docsDir, f), 'utf8').toLowerCase();
  const topicText = docFiles
    .filter(f => f !== 'llms.txt' && f !== 'llms-full.txt')
    .map(read)
    .join('\n');
  const fullText = docFiles.includes('llms-full.txt') ? read('llms-full.txt') : '';

  const hit = (terms, hay) => terms.some(t => hay.includes(t.toLowerCase()));
  const problems = [];

  for (const name of components) {
    const terms = DOC_TERMS[name];
    if (!terms) {
      problems.push(
        `• "${name}" (src/components/${name}.css) has no DOC_TERMS entry — document it in docs/llms-*.txt, then add a mapping in scripts/build.mjs.`,
      );
      continue;
    }
    if (!hit(terms, topicText))
      problems.push(
        `• "${name}" not found in any topic file (docs/llms-<topic>.txt). Expected one of: ${terms.join(', ')}`,
      );
    if (fullText && !hit(terms, fullText))
      problems.push(
        `• "${name}" missing from docs/llms-full.txt. Expected one of: ${terms.join(', ')}`,
      );
  }

  // A stale mapping (term for a component that no longer exists) is also a smell.
  for (const name of Object.keys(DOC_TERMS)) {
    if (!components.includes(name))
      problems.push(
        `• DOC_TERMS has "${name}" but src/components/${name}.css does not exist — remove the stale mapping.`,
      );
  }

  // Add-on (src/ext/**) coverage — same rules, mapped via EXT_DOC_TERMS.
  const extComponents = EXT_DIRS.flatMap(d =>
    readdirSync(resolve(srcDir, d))
      .filter(f => f.endsWith('.css'))
      .map(f => basename(f, '.css'))
      .filter(name => !EXT_MANIFESTS.has(name)),
  );
  for (const name of extComponents) {
    const terms = EXT_DOC_TERMS[name];
    if (!terms) {
      problems.push(
        `• ext "${name}" (src/ext/**/${name}.css) has no EXT_DOC_TERMS entry — document it in docs/llms-extensions.txt, then add a mapping in scripts/build.mjs.`,
      );
      continue;
    }
    if (!hit(terms, topicText))
      problems.push(
        `• ext "${name}" not found in any topic file (expected docs/llms-extensions.txt). One of: ${terms.join(', ')}`,
      );
    if (fullText && !hit(terms, fullText))
      problems.push(`• ext "${name}" missing from docs/llms-full.txt. One of: ${terms.join(', ')}`);
  }

  if (problems.length) {
    throw new Error(`Docs coverage check failed (${problems.length}):\n${problems.join('\n')}`);
  }
  console.log(
    `✔ docs coverage   ${components.length} components + ${extComponents.length} add-on parts documented`,
  );
}

// ============================================================
// Catalog name-gate — the cheap half of the compat reconciliation.
//
// docs/compat-data.js names helper classes and --knobs. This fails the build
// when one of those names no longer exists in the source CSS (a class renamed
// without updating the catalog, or a documented knob that is never defined or
// read = dead). It is static (no browser), so it runs on every build. The
// behavioural half — verifying mutual-exclusion groups by actually rendering —
// lives in `npm run verify:compat` (probe + reconcile), too slow for here.
// ============================================================
async function checkCatalogNames() {
  const {COMPONENTS} = await import(pathToFileURL(resolve(docsDir, 'compat-data.js')).href);
  const {cssClasses, cssPropDefs, cssPropReads} = await scanUniverse(srcDir);
  const {classes, knobs} = catalogNames(COMPONENTS);
  const classSet = new Set(cssClasses);
  const propSet = new Set([...cssPropDefs, ...cssPropReads]);
  const problems = [];
  for (const c of classes)
    if (!classSet.has(c))
      problems.push(
        `• catalog helper class ".${c}" is not defined in any src CSS — rename/remove it in docs/compat-data.js (dead reference).`,
      );
  for (const k of knobs)
    if (!propSet.has(k))
      problems.push(
        `• catalog knob "${k}" is never defined or read in src CSS — fix docs/compat-data.js (dead knob).`,
      );
  if (problems.length) {
    throw new Error(`Catalog name-gate failed (${problems.length}):\n${problems.join('\n')}`);
  }
  console.log(
    `✔ catalog names   ${classes.length} helper classes + ${knobs.length} knobs resolve to real CSS`,
  );
}

// LightningCSS targets (major << 16 | minor << 8). This is the real feature
// floor for the library: oklch, color-mix, :has(), cascade layers, mask and
// conic-gradient all shipped together (~2023). Targeting it keeps OKLCH native
// (the hand-written hex fallbacks in src remain for anyone building older).
const targets = {
  chrome: 111 << 16,
  edge: 111 << 16,
  firefox: 121 << 16,
  safari: (16 << 16) | (4 << 8),
};

const REMOTE_IMPORT = /@import\s+url\(\s*["']https?:\/\/[^)]+["']\s*\)[^;]*;/g;
const LOCAL_FONTS_IMPORT = /@import\s+url\(\s*["'][^"']*fonts\.css["']\s*\)[^;]*;/g;

mkdirSync(outDir, {recursive: true});

// The remote Google Fonts @import lives inside tokens/fonts.css, which the
// entry pulls in locally. LightningCSS can't resolve a remote @import from
// disk, so we (a) drop the local fonts.css import from a temp entry, and
// (b) grab the remote @import out of fonts.css to re-inject into the bundle.
const entryText = readFileSync(entry, 'utf8');
const fontsCss = readFileSync(resolve(srcDir, 'tokens/fonts.css'), 'utf8');
const fontImports = fontsCss.match(REMOTE_IMPORT) || [];
// The temp entry is written inside the try below (not here) so that a gate
// failure before the try can never orphan it past the finally cleanup.

// The canonical cascade-layer order, taken straight from the entry so it can
// never drift from src/vantaui.css.
const LAYER_ORDER = (entryText.match(/@layer[^{}]*?;/) || [''])[0].trim();

// Re-assert the layer order + font @import at the very TOP of the bundle.
// Why this is needed: LightningCSS drops our leading `@layer …;` ordering
// statement, and because `vui.ext` is an empty (reserved) layer it re-emits it
// as a trailing `@layer vui.ext;` at the END of the file. That broke two things:
//   1. the cascade order — ext ended up ranked AFTER utilities (it must sit
//      between components and utilities), and
//   2. the font @import — anchored to that trailing statement, it landed after
//      every rule, which is invalid (@import must precede all rules).
// Prepending the explicit order statement fixes (1); putting the @import right
// after it (a legal leading position, before any rule) fixes (2). The trailing
// `@layer vui.ext;` LightningCSS still emits then becomes a harmless re-declare.
function withHeader(code, {fonts}) {
  const head = [];
  if (LAYER_ORDER) head.push(LAYER_ORDER);
  if (fonts && fontImports.length) head.push(...fontImports);
  return head.length ? `${head.join('\n')}\n${code}` : code;
}

function build({entry, minify, outFile, fonts = false}) {
  const {code} = bundle({filename: entry, minify, targets});
  const out = withHeader(code.toString(), {fonts});
  const dest = resolve(outDir, outFile);
  mkdirSync(dirname(dest), {recursive: true});
  writeFileSync(dest, out);
  console.log(`✔ ${outFile.padEnd(20)} ${(out.length / 1024).toFixed(1)} kB`);
}

// Opt-in add-ons. Each is a standalone entry that re-declares the core
// cascade-layer order and bundles into dist/ext/. They carry no remote font
// @import, so they skip the font-strip dance the core entry needs.
const ADDONS = [
  {name: 'dev', entry: resolve(srcDir, 'ext/dev/dev.css')},
  {name: 'prose', entry: resolve(srcDir, 'ext/prose/prose.css')},
  {name: 'stats', entry: resolve(srcDir, 'ext/stats/stats.css')},
];

// Generate the classic-script build from the ES module. js/vantaui.js is the
// single source of truth; the module already auto-inits and assigns window.vui,
// so an ESM→IIFE conversion is all the plain-<script> / file:// build needs.
// (Same browser floor as the CSS targets above.)
// IIFE build of an ES module for plain-<script> / file:// use (same browser
// floor as the CSS targets). Both module sources already assign their window
// global, so the conversion is all the classic build needs.
function buildGlobalFrom(srcName, destName, note) {
  const destJs = resolve(root, 'js', destName);
  const banner =
    `/* GENERATED from js/${srcName} by scripts/build.mjs — do not edit by hand.\n   ${note} */`;
  esbuild({
    entryPoints: [resolve(root, 'js', srcName)],
    outfile: destJs,
    bundle: true,
    format: 'iife',
    target: ['chrome111', 'edge111', 'firefox121', 'safari16.4'],
    banner: {js: banner},
    legalComments: 'inline',
  });
  console.log(`✔ ${('js/' + destName).padEnd(16)} ${(readFileSync(destJs).length / 1024).toFixed(1)} kB`);
}

function buildGlobal() {
  buildGlobalFrom(
    'vantaui.js',
    'vantaui.global.js',
    'Classic-script build: <script src="vantaui.global.js"> (works over file:// too).\n   Exposes window.vui and auto-inits. The CSS works without it.',
  );
  // Dev linter, classic build. Opt-in only (window.vuiLint); never auto-runs.
  buildGlobalFrom(
    'vantaui-lint.js',
    'vantaui-lint.global.js',
    'DEV-ONLY dev linter: <script src="vantaui-lint.global.js"> exposes window.vuiLint.\n   Never ship to production. Pair with the dev CSS layer (dist/ext/dev.css).',
  );
}

console.log('VantaUI — building dist/ …');
checkDocsCoverage();
await checkCatalogNames();
await genLintRules(); // regenerate js/vantaui-lint-rules.js from the catalog
try {
  writeFileSync(tmpEntry, entryText.replace(LOCAL_FONTS_IMPORT, ''));
  build({entry: tmpEntry, minify: false, outFile: 'vantaui.css', fonts: true});
  build({entry: tmpEntry, minify: true, outFile: 'vantaui.min.css', fonts: true});
  for (const a of ADDONS) {
    build({entry: a.entry, minify: false, outFile: `ext/${a.name}.css`});
    build({entry: a.entry, minify: true, outFile: `ext/${a.name}.min.css`});
  }
  buildGlobal();
  mkdirSync(docsDistDir, {recursive: true});
  copyFileSync(resolve(outDir, 'vantaui.min.css'), resolve(docsDistDir, 'vantaui.min.css'));
  console.log('✔ docs/dist/vantaui.min.css');
  // Mirror the add-on bundles into docs so the live demos can load them.
  mkdirSync(resolve(docsDistDir, 'ext'), {recursive: true});
  for (const a of ADDONS) {
    copyFileSync(
      resolve(outDir, `ext/${a.name}.min.css`),
      resolve(docsDistDir, 'ext', `${a.name}.min.css`),
    );
    console.log(`✔ docs/dist/ext/${a.name}.min.css`);
  }
  const docsJsDir = resolve(root, 'docs', 'js');
  mkdirSync(docsJsDir, {recursive: true});
  copyFileSync(resolve(root, 'js', 'vantaui.js'), resolve(docsJsDir, 'vantaui.js'));
  console.log('✔ docs/js/vantaui.js');
  // The dev linter (module + its generated rules) for the docs dev playground.
  copyFileSync(resolve(root, 'js', 'vantaui-lint.js'), resolve(docsJsDir, 'vantaui-lint.js'));
  copyFileSync(resolve(root, 'js', 'vantaui-lint-rules.js'), resolve(docsJsDir, 'vantaui-lint-rules.js'));
  console.log('✔ docs/js/vantaui-lint.js (+ rules)');
  console.log('Done.');
} finally {
  rmSync(tmpEntry, {force: true});
}
