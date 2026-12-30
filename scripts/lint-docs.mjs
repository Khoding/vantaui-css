/* ============================================================
   VantaUI docs lint: every vui-* class and --vui-* knob named in the
   skill, README or docs site must exist in src/. Catches docs that
   describe something the CSS never had, or no longer has.

     npm run lint:docs
   ============================================================ */
import {readFile, readdir} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {scanUniverse} from './lib/css-universe.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const {cssClasses, cssPropDefs, cssPropReads} = await scanUniverse(join(root, 'src'));
const classes = new Set(cssClasses);
const knobs = new Set([...cssPropDefs, ...cssPropReads]);

// Not classes: docs-only ids, data attributes and prose that share the prefix.
const IGNORE = new Set(['vui-clock', 'vui-geometry']);

const refs = (await readdir(join(root, 'skills/vantaui/references'))).map(f => `skills/vantaui/references/${f}`);
const files = [
  'README.md',
  'skills/vantaui/SKILL.md',
  ...refs,
  ...['index.html', 'extensions.html', 'recipes.html', 'builder.html', 'gallery.js', 'builder.js'].map(f => `docs/${f}`),
];

const problems = [];
for (const file of files) {
  const lines = (await readFile(join(root, file), 'utf8')).split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const m of line.matchAll(/(?<![\w@/-])(--)?(vui-[a-z0-9]+(?:-[a-z0-9]+)*)(?![\w-]|\{)/g)) {
      const [, dashes, name] = m;
      const known = dashes ? knobs.has(`--${name}`) : classes.has(name) || IGNORE.has(name);
      if (!known) problems.push(`${file}:${i + 1}  ${dashes ? '--' : '.'}${name}`);
    }
  });
}

if (problems.length) {
  console.error(`✗ ${problems.length} name(s) in the docs do not exist in src/:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ every vui-* name in ${files.length} docs files exists in src/`);
