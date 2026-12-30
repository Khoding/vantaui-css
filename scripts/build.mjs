/* ============================================================
   VantaUI v4 build: bundle src/vantaui.css into dist/ with LightningCSS.
   - Core dist/vantaui.css + dist/vantaui.min.css ship ZERO remote @imports.
   - Opt-in dist/fonts.css carries the Google Fonts @import rules.
   - Opt-in add-ons bundle to dist/ext/{prose,stats}.css (+ .min.css).
   - Generates js/vantaui.global.js via esbuild.
   - Generates docs/llms-full.txt directly from skills/vantaui/ (single
     source of truth) and verifies every component is documented there.
   ============================================================ */

import {bundle} from 'lightningcss';
import {buildSync as esbuild} from 'esbuild';
import {mkdirSync, writeFileSync, readFileSync, copyFileSync, readdirSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, resolve, basename} from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const srcDir = resolve(root, 'src');
const entry = resolve(srcDir, 'vantaui.css');
const outDir = resolve(root, 'dist');
const docsDir = resolve(root, 'docs');
const docsDistDir = resolve(docsDir, 'dist');
const skillDir = resolve(root, 'skills', 'vantaui');

// ============================================================
// Skill & AI Docs Gate: every component in src/ must be documented
// in skills/vantaui/. docs/llms-full.txt is generated directly from
// skills/vantaui/ so there is one single source of truth.
// ============================================================
const SKILL_TERMS = {
  alert: ['vui-alert', 'role="alert"'],
  appshell: ['vui-shell'],
  avatar: ['vui-avatar'],
  badge: ['vui-badge'],
  button: ['vui-btn', '<button'],
  carousel: ['vui-carousel'],
  'corner-shape': ['corner-shape', 'vui-clip'],
  'empty-state': ['vui-empty'],
  footer: ['vui-footer'],
  forms: ['vui-field', 'vui-listbox'],
  gauge: ['vui-gauge'],
  header: ['vui-header'],
  lists: ['<dl'],
  menu: ['vui-dropdown', 'vui-menu'],
  meter: ['vui-meter'],
  navigation: ['vui-sidebar', 'vui-drawer', 'vui-rail', 'vui-breadcrumb'],
  overlay: ['vui-divider', 'vui-kv', 'vui-stat', 'data-tip'],
  pagination: ['vui-pagination'],
  panel: ['vui-panel'],
  rating: ['vui-rating'],
  segmented: ['vui-segmented'],
  skeleton: ['vui-skeleton'],
  spinner: ['vui-spinner'],
  stepper: ['vui-stepper'],
  table: ['vui-table-scroll', '<table'],
  tabs: ['vui-tabs', 'role="tablist"'],
  timeline: ['vui-timeline'],
  toast: ['vui-toast'],
  toolbar: ['vui-toolbar'],
  tree: ['vui-tree'],
};

const EXT_TERMS = {
  prose: ['vui-prose', 'vui-wiki'],
  'stat-card': ['vui-stat-card'],
  bars: ['vui-bars'],
  leaderboard: ['vui-leaderboard'],
  heatmap: ['vui-heatmap'],
  sparkline: ['vui-sparkline'],
  donut: ['vui-donut'],
  delta: ['vui-delta'],
  legend: ['vui-legend'],
};
const EXT_MANIFESTS = new Set(['stats']);
const EXT_DIRS = ['ext/prose', 'ext/stats'];

function buildSkillAndCheckCoverage() {
  if (!existsSync(resolve(skillDir, 'SKILL.md'))) {
    throw new Error('Missing skills/vantaui/SKILL.md');
  }
  const skillMain = readFileSync(resolve(skillDir, 'SKILL.md'), 'utf8');
  const refsDir = resolve(skillDir, 'references');
  const refFiles = existsSync(refsDir)
    ? readdirSync(refsDir)
        .filter(f => f.endsWith('.md'))
        .sort()
    : [];
  const refContents = refFiles.map(f => readFileSync(resolve(refsDir, f), 'utf8'));

  // Emit docs/llms-full.txt as a generated superset of the skill
  const fullDoc = [skillMain.trim(), ...refContents.map(c => c.trim())].join('\n\n---\n\n') + '\n';
  writeFileSync(resolve(docsDir, 'llms-full.txt'), fullDoc);

  const hay = fullDoc.toLowerCase();
  const hit = terms => terms.some(t => hay.includes(t.toLowerCase()));
  const problems = [];

  const components = readdirSync(resolve(srcDir, 'components'))
    .filter(f => f.endsWith('.css'))
    .map(f => basename(f, '.css'));

  for (const name of components) {
    const terms = SKILL_TERMS[name];
    if (!terms) {
      problems.push(`• "${name}" (src/components/${name}.css) has no SKILL_TERMS entry.`);
      continue;
    }
    if (!hit(terms)) {
      problems.push(`• "${name}" not documented in skills/vantaui/ (expected one of: ${terms.join(', ')}).`);
    }
  }

  const extComponents = EXT_DIRS.flatMap(d =>
    readdirSync(resolve(srcDir, d))
      .filter(f => f.endsWith('.css'))
      .map(f => basename(f, '.css'))
      .filter(name => !EXT_MANIFESTS.has(name)),
  );
  for (const name of extComponents) {
    const terms = EXT_TERMS[name];
    if (!terms) {
      problems.push(`• ext "${name}" has no EXT_TERMS entry.`);
      continue;
    }
    if (!hit(terms)) {
      problems.push(`• ext "${name}" not documented in skills/vantaui/ (expected one of: ${terms.join(', ')}).`);
    }
  }

  if (problems.length) {
    throw new Error(`Skill coverage check failed (${problems.length}):\n${problems.join('\n')}`);
  }
  console.log(
    `✔ skill coverage  ${components.length} components + ${extComponents.length} add-on parts documented (docs/llms-full.txt generated)`,
  );
}

const targets = {
  chrome: 111 << 16,
  edge: 111 << 16,
  firefox: 121 << 16,
  safari: (16 << 16) | (4 << 8),
};

const entryText = readFileSync(entry, 'utf8');
const LAYER_ORDER = (entryText.match(/@layer[^{}]*?;/) || [''])[0].trim();

function withHeader(code) {
  return LAYER_ORDER ? `${LAYER_ORDER}\n${code}` : code;
}

function buildCss({entry: file, minify, outFile}) {
  const {code} = bundle({filename: file, minify, targets});
  const out = withHeader(code.toString());
  const dest = resolve(outDir, outFile);
  mkdirSync(dirname(dest), {recursive: true});
  writeFileSync(dest, out);
  console.log(`✔ ${outFile.padEnd(22)} ${(out.length / 1024).toFixed(1)} kB`);
}

const ADDONS = [
  {name: 'prose', entry: resolve(srcDir, 'ext/prose/prose.css')},
  {name: 'stats', entry: resolve(srcDir, 'ext/stats/stats.css')},
];

function buildGlobalJs() {
  const destJs = resolve(root, 'js', 'vantaui.global.js');
  const banner =
    '/* GENERATED from js/vantaui.js by scripts/build.mjs. Do not edit by hand.\n' +
    '   Classic-script build: <script src="vantaui.global.js"> exposes window.vui and auto-inits. */';
  esbuild({
    entryPoints: [resolve(root, 'js', 'vantaui.js')],
    outfile: destJs,
    bundle: true,
    format: 'iife',
    target: ['chrome111', 'edge111', 'firefox121', 'safari16.4'],
    banner: {js: banner},
    legalComments: 'inline',
  });
  console.log(`✔ ${'js/vantaui.global.js'.padEnd(22)} ${(readFileSync(destJs).length / 1024).toFixed(1)} kB`);
}

console.log('VantaUI v4: building dist/ ...');
mkdirSync(outDir, {recursive: true});
buildSkillAndCheckCoverage();

buildCss({entry, minify: false, outFile: 'vantaui.css'});
buildCss({entry, minify: true, outFile: 'vantaui.min.css'});

// Opt-in remote fonts bundle (copied directly since it contains remote @imports)
copyFileSync(resolve(srcDir, 'tokens/fonts-remote.css'), resolve(outDir, 'fonts.css'));
console.log(`✔ ${'fonts.css'.padEnd(22)} ${(readFileSync(resolve(outDir, 'fonts.css')).length / 1024).toFixed(1)} kB`);

for (const a of ADDONS) {
  buildCss({entry: a.entry, minify: false, outFile: `ext/${a.name}.css`});
  buildCss({entry: a.entry, minify: true, outFile: `ext/${a.name}.min.css`});
}

buildGlobalJs();

// Mirror bundles into docs/
mkdirSync(resolve(docsDistDir, 'ext'), {recursive: true});
copyFileSync(resolve(outDir, 'vantaui.min.css'), resolve(docsDistDir, 'vantaui.min.css'));
copyFileSync(resolve(outDir, 'fonts.css'), resolve(docsDistDir, 'fonts.css'));
for (const a of ADDONS) {
  copyFileSync(resolve(outDir, `ext/${a.name}.min.css`), resolve(docsDistDir, 'ext', `${a.name}.min.css`));
}
const docsJsDir = resolve(root, 'docs', 'js');
mkdirSync(docsJsDir, {recursive: true});
for (const f of ['vantaui.js', 'behaviours.js']) copyFileSync(resolve(root, 'js', f), resolve(docsJsDir, f));
console.log('✔ docs/dist/ + docs/js/ synced');
console.log('Done.');
