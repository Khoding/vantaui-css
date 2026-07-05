/* ============================================================
   VantaUI docs self-lint: serve docs/ and run the dev linter
   (vantaui-css/lint) on every docs page, headless. The docs must pass
   their own linter with ZERO findings: the scaffold AND the rendered
   demo content both. Exits non-zero on any finding.

     npm run lint:docs

   Claude Generated, verified by hand.
   ============================================================ */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname, join, resolve} from 'node:path';
import {chromium} from 'playwright';

const DOCS = resolve(process.cwd(), 'docs');
const MIME = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2',
};
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  try {
    const body = await readFile(join(DOCS, p));
    res.writeHead(200, {'content-type': MIME[extname(p)] || 'application/octet-stream'});
    res.end(body);
  } catch {
    res.writeHead(404); res.end('nope');
  }
});
await new Promise(r => server.listen(0, r));
const port = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage();
let total = 0;

for (const file of ['index.html', 'extensions.html', 'compat.html', 'builder.html']) {
  await page.goto(`http://localhost:${port}/${file}`, {waitUntil: 'networkidle'});
  await page.waitForTimeout(600);
  const findings = await page.evaluate(async () => {
    const mod = await import('./js/vantaui-lint.js');
    const found = mod.lint(document);
    return found.map(f => {
      const n = f.node;
      const inDemo = !!n.closest('.doc-demo, .doc-play, .dev-pg');
      return {
        msg: f.message,
        tag: n.tagName.toLowerCase(),
        cls: (n.className && String(n.className).slice(0, 60)) || '',
        inDemo,
      };
    });
  });
  const scaffold = findings.filter(f => !f.inDemo);
  const demo = findings.filter(f => f.inDemo);
  total += findings.length;
  console.log(`\n=== ${file}: ${findings.length} findings (${scaffold.length} scaffold, ${demo.length} demo content) ===`);
  for (const f of scaffold) console.log(`  [SCAFFOLD] <${f.tag} class="${f.cls}"> ${f.msg}`);
  for (const f of demo.slice(0, 12)) console.log(`  [demo] <${f.tag}> ${f.msg}`);
  if (demo.length > 12) console.log(`  [demo] ... ${demo.length - 12} more`);
}
await browser.close();
server.close();
if (total) {
  console.error(`\n✗ ${total} finding(s). The docs must pass their own linter.`);
  process.exit(1);
}
console.log('\n✓ all docs pages pass their own linter.');
