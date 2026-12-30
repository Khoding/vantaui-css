/* ============================================================
   VantaUI regression checks: one small page per past bug, asserted in
   Chromium, Firefox and WebKit. Tests dist/, so build first.

     npm run test:regress                   all three engines
     npm run test:regress -- firefox        one engine
     npm run test:regress -- --grep=toast   matching cases only

   Add a case: check(name, html, async (page, run) => {...assert}, options).
   `run` evaluates a function body in the page with the helpers below.
   ============================================================ */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';
import * as playwright from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(resolve(root, f), 'utf8');
const css = ['dist/vantaui.css', 'dist/ext/stats.css', 'dist/ext/prose.css'].map(read).join('\n');
const globalJs = read('js/vantaui.global.js');
const iife = (entry, globalName) =>
  buildSync({
    entryPoints: [resolve(root, entry)],
    bundle: true,
    write: false,
    format: 'iife',
    globalName,
    loader: {'.css': 'empty'},
  }).outputFiles[0].text;
const vueJs = iife('vue/index.js', 'VuiVue');

const HELPERS = `
  const $ = s => document.querySelector(s);
  const css = (s, p) => getComputedStyle(typeof s === 'string' ? $(s) : s, p);
  const box = s => { const r = (typeof s === 'string' ? $(s) : s).getBoundingClientRect();
    return {x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom}; };
  const wait = ms => new Promise(r => setTimeout(r, ms));`;

const cases = [];
const check = (name, html, test, options = {}) => cases.push({name, html, test, options});
const near = (a, b, tolerance, label) =>
  assert.ok(Math.abs(a - b) <= tolerance, `${label}: ${a} should be within ${tolerance} of ${b}`);

/* ---------- Frameworks ---------- */
const TABS = `<div role="tablist"><button role="tab" aria-controls="p1" aria-selected="true">1</button><button role="tab" id="t2" aria-controls="p2">2</button></div><div id="p1" role="tabpanel"></div><div id="p2" role="tabpanel" hidden></div>`;
const vueApp = options => `
  let after; window.app = {config: {globalProperties: {$router: {afterEach: f => (after = f)}}},
    mount() { $('#app').innerHTML = ${JSON.stringify(TABS)}; return {$nextTick: f => f()}; }};
  VuiVue.default.install(app, ${options});
  const early = document.documentElement.classList.contains('vui-js-tips');
  app.mount('#app'); $('#t2').click(); const mounted = !$('#p2').hidden;
  $('#app').innerHTML = ${JSON.stringify(TABS)}; if (after) after(); $('#t2').click();
  return {early, mounted, routed: !$('#p2').hidden};`;
check('vue: behaviours are wired after mount and navigation', '<div id="app"></div>', async (p, run) => {
  assert.deepEqual(await run(vueApp('{}')), {early: false, mounted: true, routed: true});
}, {js: vueJs});
check('vue: behaviours: false is respected', '<div id="app"></div>', async (p, run) => {
  assert.deepEqual(await run(vueApp('{behaviours: false}')), {early: false, mounted: false, routed: false});
}, {js: vueJs});

/* ---------- Tooltips ---------- */
check('tooltip shows above a modal dialog', '<dialog id="d"><div style="padding:60px"><button id="b" data-tip="hello tip">hover</button></div></dialog>', async (p, run) => {
  await run(`$('#d').showModal()`);
  await p.hover('#b');
  // elementFromPoint skips pointer-events:none, so lift that to ask what paints on top
  const r = await run(`await wait(200); $('#vui-tooltip').style.pointerEvents = 'auto';
    const t = box('#vui-tooltip'), a = box('#b');
    return {open: $('#vui-tooltip').matches(':popover-open'), opacity: css('#vui-tooltip').opacity, gap: a.y - t.bottom, dx: (t.x + t.w / 2) - (a.x + a.w / 2)}`);
  assert.equal(r.open, true);
  assert.equal(r.opacity, '1');
  near(r.gap, 8, 2, 'gap above trigger');
  near(r.dx, 0, 2, 'centering');
});
check('data-tip keeps a component ::after', '<div class="vui-meter" data-tip="x" style="--value:50"><span>A</span><b></b></div>', async (p, run) => {
  assert.equal(await run(`return css('.vui-meter', '::after').display`), 'block');
});
check('tooltip survives a body swap and closes on Escape', '<button data-tip="a">a</button>', async (p, run) => {
  await run(`document.body.innerHTML = '<div style="padding:80px"><button id="n" data-tip="fresh">n</button></div>'`);
  await p.hover('#n');
  assert.equal(await run(`return $('#vui-tooltip.is-visible')?.textContent`), 'fresh');
  await p.keyboard.press('Escape');
  assert.equal(await run(`return !!$('#vui-tooltip.is-visible')`), false);
});
check('rich tooltip is scoped when body is not .vui', '<div class="vui">x</div>', async (p, run) => {
  assert.equal(await run(`return css('#vui-tooltip').boxSizing`), 'border-box');
}, {bodyClass: ''});

/* ---------- Dropdowns, dialogs, drawers ---------- */
const DROPDOWN = '<details class="vui-dropdown"><summary>x</summary><menu><button>A fairly long item</button><button>B</button></menu></details>';
check('dropdown stays inside the right edge', `<div style="display:flex;justify-content:flex-end">${DROPDOWN}</div>`, async (p, run) => {
  await p.click('summary');
  const r = await run(`await wait(300); return {right: box('menu').right, vw: innerWidth}`);
  assert.ok(r.right <= r.vw, `menu right ${r.right} > ${r.vw}`);
});
check('dropdown flips above at the bottom edge', `<div style="position:fixed;inset-block-end:10px">${DROPDOWN}</div>`, async (p, run) => {
  await p.click('summary');
  const r = await run(`await wait(300); return {menu: box('menu'), trigger: box('summary')}`);
  assert.ok(r.menu.bottom <= r.trigger.y && r.menu.y >= 0, JSON.stringify(r));
});
check('dropdown opens 6px under its trigger', DROPDOWN, async (p, run) => {
  await p.click('summary');
  const r = await run(`await wait(300); return box('menu').y - box('summary').bottom`);
  near(r, 6, 1, 'gap');
});
check('ul dropdown has no list bullets', '<details class="vui-dropdown"><summary>x</summary><ul><li><a href="#">One</a></li></ul></details>', async (p, run) => {
  assert.equal(await run(`return css('li', '::before').content`), 'none');
});
const DIALOG = '<dialog id="d"><div><input id="i" value="some long text here"></div></dialog>';
check('selecting text out of a dialog keeps it open', DIALOG, async (p, run) => {
  const i = await run(`$('#d').showModal(); return box('#i')`);
  await p.mouse.move(i.x + 60, i.y + 15);
  await p.mouse.down();
  await p.mouse.move(20, 20, {steps: 4});
  await p.mouse.up();
  assert.equal(await run(`await wait(50); return $('#d').open`), true);
  await p.mouse.click(20, 20);
  assert.equal(await run(`await wait(50); return $('#d').open`), false, 'a real backdrop click still closes');
});
check('drawer footer sits at the bottom', '<dialog class="vui-drawer" id="d"><header>H</header><nav><a>1</a></nav><footer>F</footer></dialog>', async (p, run) => {
  assert.equal(await run(`return css('#d').display`), 'none', 'closed drawer is hidden');
  const r = await run(`$('#d').showModal(); await wait(400); return [box('#d footer').bottom, box('#d').bottom]`);
  near(r[0], r[1], 2, 'footer bottom');
});

/* ---------- Shell ---------- */
const SIDEBAR = open => `<button id="o" data-open="s">m</button><aside class="vui-sidebar${open}" id="s"><header><button id="c" data-close>x</button></header><nav><a href="#1">link</a></nav></aside>`;
check('closed mobile sidebar is not focusable, open one is', SIDEBAR(''), async (p, run) => {
  assert.equal(await run(`$('#s a').focus(); return document.activeElement.tagName`), 'BODY');
  await p.click('#o');
  assert.equal(await run(`await wait(300); $('#s a').focus(); return document.activeElement.tagName`), 'A');
}, {width: 400});
check('data-open="false" sidebar still closes', SIDEBAR(' is-open" data-open="false'), async (p, run) => {
  assert.equal(await run(`$('#c').click(); return $('#s').classList.contains('is-open')`), false);
}, {width: 400});
check('columns footer is not pinned over the stage', '<div class="vui-shell"><main class="vui-main"><div style="block-size:3000px"></div></main><footer class="vui-footer" data-layout="columns"><nav><a>1</a></nav></footer></div>', async (p, run) => {
  assert.ok((await run(`return box('footer').y`)) >= 3000);
}, {width: 400});
for (const header of ['', '<header class="vui-header">h</header>'])
  check(`mobile aside stacks between main and footer${header && ' (with header)'}`, `<div class="vui-shell">${header}<main class="vui-main">main</main><aside class="vui-aside">a</aside><footer class="vui-footer">f</footer></div>`, async (p, run) => {
    const r = await run(`return {main: box('main').bottom, y: box('aside').y, bottom: box('aside').bottom, foot: box('footer').y, pad: css('aside').paddingTop}`);
    assert.ok(r.main <= r.y + 1 && r.bottom <= r.foot + 1, JSON.stringify(r));
    assert.equal(r.pad, '16px');
  }, {width: 400});
check('desktop aside is a right column', '<div class="vui-shell"><header class="vui-header">h</header><main class="vui-main">main</main><aside class="vui-aside">a</aside></div>', async (p, run) => {
  const r = await run(`return {main: box('main'), aside: box('aside')}`);
  near(r.aside.y, r.main.y, 1, 'top');
  near(r.aside.x, r.main.right, 1, 'left');
});
check('header nav is reachable beside a sidebar', '<div class="vui-shell" data-layout="inset"><header class="vui-header"><button data-icon data-open="s" class="vui-until-m">m</button><a class="vui-brand">V</a><nav><a>Overview</a></nav></header><aside class="vui-sidebar" id="s"></aside><main class="vui-main"></main></div>', async (p, run) => {
  assert.equal(await run(`return css('header nav').display`), 'flex');
}, {width: 1000});

/* ---------- JS state ---------- */
check('init(subtree) keeps other clocks running', '<b id="k" data-vui-clock></b><div id="sub"><b data-vui-clock></b></div>', async (p, run) => {
  assert.match(await run(`vui.init($('#sub')); $('#k').textContent = 'STALE'; await wait(1300); return $('#k').textContent`), /^\d\d:\d\d:\d\d$/);
});
check('a new setValue replaces the running one', '<div class="vui-gauge" id="g"><b></b></div>', async (p, run) => {
  assert.equal(await run(`vui.setValue($('#g'), 90, 900); await wait(100); vui.setValue($('#g'), 10, 200); await wait(1200); return $('#g').style.getPropertyValue('--value')`), '10');
});
check('init() does not replay data-value', '<div class="vui-gauge" id="g" data-value="70" data-animate><b></b></div>', async (p, run) => {
  const r = await run(`await wait(1000); const v = () => $('#g').style.getPropertyValue('--value'); const first = v();
    vui.setValue($('#g'), 20, 0); vui.init(); await wait(800); const kept = v();
    $('#g').dataset.value = '40'; vui.init(); await wait(1000); return [first, kept, v()]`);
  assert.deepEqual(r, ['70', '20', '40']);
});
check('toasts honour position', '', async (p, run) => {
  const r = await run(`vui.toast('a', {position: 'top-start'}); vui.toast('b', {position: 'bottom-end'}); vui.toast('c');
    return [...document.querySelectorAll('.vui-toaster')].map(e => [e.dataset.position, e.children.length])`);
  assert.deepEqual(r, [['top-start', 1], ['bottom-end', 2]]);
});
check('a toaster placed in the markup is the default', '<div class="vui-toaster" id="mine" data-position="top-end"></div>', async (p, run) => {
  assert.equal(await run(`vui.toast('a'); return $('#mine').children.length`), 1);
});

const MODAL = '<dialog id="d"><div>modal <button id="inner">b</button></div></dialog>';
check('toast raised in a modal shows above it and is clickable', MODAL, async (p, run) => {
  const r = await run(`$('#d').showModal(); vui.toast('hi', {duration: 0}); await wait(300);
    const t = box('.vui-toast'); const hit = document.elementFromPoint(t.x + t.w / 2, t.y + t.h / 2);
    return {hit: !!hit.closest('.vui-toast'), right: innerWidth - t.right, bottom: innerHeight - t.bottom}`);
  assert.equal(r.hit, true, 'toast is topmost');
  near(r.right, 20, 1, 'right offset');
  near(r.bottom, 20, 1, 'bottom offset');
  await p.click('.vui-toast button');
  assert.deepEqual(await run(`await wait(600); return [document.querySelectorAll('.vui-toast').length, $('#d').open]`), [0, true]);
});
check('toasts outlive the modal they were raised in', `<div class="vui-toaster" id="mine" data-position="top-end"></div>${MODAL}`, async (p, run) => {
  const r = await run(`$('#d').showModal(); vui.toast('hi', {duration: 0}); await wait(300);
    const inside = !!$('#d .vui-toast'), y = box('.vui-toast').y;
    $('#d').close(); await wait(100);
    return {inside, y, back: $('#mine').children.length, regions: document.querySelectorAll('.vui-toaster').length}`);
  assert.deepEqual(r, {inside: true, y: 20, back: 1, regions: 1});
});

/* ---------- Content ---------- */
check('pseudo-elements are border-box', '<ol class="vui-stepper"><li>a</li></ol>', async (p, run) => {
  assert.deepEqual(await run(`return [css('li', '::before').boxSizing, css('li', '::before').width]`), ['border-box', '32px']);
});
check('details leaves its direct children alone', '<details open><summary>s</summary><button class="in">Go</button><pre class="in">c</pre><div class="vui-panel in">p</div></details><button class="out">Go</button><pre class="out">c</pre><div class="vui-panel out">p</div>', async (p, run) => {
  const r = await run(`const f = s => [...document.querySelectorAll(s)].map(e => { const c = getComputedStyle(e); return [c.padding, c.color]; }); return [f('.in'), f('.out')]`);
  assert.deepEqual(r[0], r[1]);
});
check('alert keeps inline content on one line', '<div class="vui-alert" id="a">Deploy failed, see <a href="#">the logs</a> for details.</div><div class="vui-alert" id="b"><strong>T</strong><p>body</p><button>Retry</button></div>', async (p, run) => {
  const r = await run(`return {h: box('#a').h, p: box('#b p').x, button: box('#b button').x, strong: box('#b strong').x}`);
  assert.ok(r.h < 55, `one-line alert is ${r.h}px tall`);
  near(r.button, r.p, 1, 'button aligns with text');
  near(r.strong, r.p, 1, 'title aligns with text');
});
check('toast glyph stays in the row', '', async (p, run) => {
  const r = await run(`vui.toast('hello'); return [css('.vui-toast', '::after').position, css('.vui-toaster').backgroundColor]`);
  assert.deepEqual(r, ['static', 'rgba(0, 0, 0, 0)']);
});
const SLIDES = '<div style="block-size:120px">s</div>'.repeat(8);
check('each carousel gets its own arrows', `<div class="vui-carousel" id="c1" style="inline-size:400px;margin-block-end:150px">${SLIDES}</div><div class="vui-carousel" id="c2" style="inline-size:400px">${SLIDES}</div>`, async (p, run) => {
  const {native, y1, y2} = await run(`return {native: CSS.supports('scroll-marker-group: after'), y1: box('#c1').y + 64, y2: box('#c2').y + 64}`);
  if (!native) return assert.equal(await run(`return document.querySelectorAll('.vui-carousel-next').length`), 2);
  for (const [id, y] of [['#c1', y1], ['#c2', y2]]) {
    await p.mouse.click(371, y);
    assert.ok(await run(`await wait(700); return $('${id}').scrollLeft > 0`), `${id} next arrow scrolls it`);
  }
});
check('component bevels reach the clip-path fallback', '<div class="vui-clip"><input type="checkbox" checked><input type="text"><span class="vui-badge">x</span></div>', async (p, run) => {
  const r = await run(`return [css('input').clipPath, css('input', '::before').clipPath, css('[type=text]').clipPath, css('.vui-badge').clipPath]`);
  // Chromium draws these with corner-shape, except the pseudo-element's own bevel
  const want = ['polygon(4px', 'polygon(2px', 'polygon(6px', 'polygon(4px'];
  r.forEach((v, i) => assert.ok(v === 'none' || v.startsWith(want[i]), `${v.slice(0, 30)} should start ${want[i]}`));
});
check('image avatar keeps its size', '<img class="vui-avatar" src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2710%27 height=%2710%27/%3E">', async (p, run) => {
  const r = await run(`return box('img')`);
  assert.deepEqual([r.w, r.h], [40, 40]);
});
check('svg sits inline in a badge', '<span class="vui-badge" id="a"><svg viewBox="0 0 10 10"></svg>Live</span><span class="vui-badge" id="b">Live</span>', async (p, run) => {
  const r = await run(`return [box('#a').h, box('#b').h]`);
  near(r[0], r[1], 3, 'badge height');
});
check('legend swatch stays inside its item', '<ul class="vui-legend"><li>Notes</li></ul>', async (p, run) => {
  assert.equal(await run(`return css('li', '::before').position`), 'static');
});
check('striped even rows still highlight on hover', '<table data-striped><tbody><tr><td>1</td></tr><tr><td>2</td></tr></tbody></table>', async (p, run) => {
  const bg = () => run(`await wait(250); return css('tr:nth-child(2)').backgroundColor`);
  await p.mouse.move(0, 500);
  const rest = await bg();
  await p.hover('tr:nth-child(2)');
  assert.notEqual(await bg(), rest);
});
check('indeterminate checkbox shows a mark', '<input type="checkbox">', async (p, run) => {
  assert.equal(await run(`$('input').indeterminate = true; await wait(250); return css('input', '::before').opacity`), '1');
});
check('native controls are dark', '<input type="submit" value="Send"><iframe></iframe>', async (p, run) => {
  assert.deepEqual(await run(`return [css('input').colorScheme, css('iframe').colorScheme]`), ['dark', 'normal']);
});
check('meter prints a percentage of --max', '<div class="vui-meter" style="--value:100;--max:200"><span>A</span><b></b></div>', async (p, run) => {
  // Computed counter values are not exposed: compare widths with literal text instead
  const r = await run(`const b = $('b'), w = box(b).w; const t = s => { const c = b.cloneNode(); c.textContent = s; b.after(c); const x = box(c).w; c.remove(); return x; }; return [w, t('50%'), t('100%')]`);
  near(r[0], r[1], 0.6, 'width of "50%"');
  assert.ok(Math.abs(r[0] - r[2]) > 2);
});
check('gauge arc and dot share one animated angle', '<div class="vui-gauge" style="--value:10"><b></b></div>', async (p, run) => {
  const r = await run(`$('.vui-gauge').style.setProperty('--value', '90'); await wait(60);
    const m = new DOMMatrix(css('.vui-gauge', '::after').transform);
    return {deg: parseFloat(css('.vui-gauge').getPropertyValue('--_deg')), dot: (Math.atan2(m.b, m.a) * 180 / Math.PI - 225 + 720) % 360}`);
  near(r.dot, r.deg, 0.5, 'dot angle');
});
check('donut takes its size from the figure', '<div class="vui-donut-figure" style="--vui-donut-size:200px"><div class="vui-donut"></div></div>', async (p, run) => {
  assert.equal(await run(`return box('.vui-donut').w`), 200);
});
check('reduced motion does not leak outside .vui', '<div id="q" style="transition:opacity 5s">q</div>', async (p, run) => {
  assert.equal(await run(`return css('#q').transitionDuration`), '5s');
}, {bodyClass: '', reducedMotion: 'reduce', js: ''});

/* ---------- Runner ---------- */
const args = process.argv.slice(2);
const grep = args.find(a => a.startsWith('--grep='))?.slice(7).toLowerCase();
const named = args.filter(a => !a.startsWith('--'));
const engines = named.length ? named : ['chromium', 'firefox', 'webkit'];
const selected = grep ? cases.filter(c => c.name.toLowerCase().includes(grep)) : cases;
if (!selected.length) {
  console.error(`✗ no case matches "${grep}"`);
  process.exit(1);
}
const WORKERS = 4;

async function runEngine(engine) {
  const failures = [];
  const browser = await playwright[engine].launch();
  const queue = [...selected];
  const worker = async () => {
    for (let c; (c = queue.shift()); ) {
      const {bodyClass = 'vui', js = globalJs, width = 900, reducedMotion = 'no-preference'} = c.options;
      const context = await browser.newContext({viewport: {width, height: 600}, reducedMotion});
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(5000);
        await page.setContent(
          `<!doctype html><html><head><style>${css}</style></head><body class="${bodyClass}">${c.html}<script>${js}</script></body></html>`,
        );
        await page.waitForTimeout(80);
        await c.test(page, body => page.evaluate(`(async () => {${HELPERS}\n${body}})()`));
      } catch (err) {
        failures.push(`${c.name}\n      ${err.message.split('\n').slice(0, 6).join('\n      ')}`);
      }
      await context.close();
    }
  };
  await Promise.all(Array.from({length: WORKERS}, worker));
  await browser.close();
  return failures;
}

const results = await Promise.all(
  engines.map(engine => runEngine(engine).catch(err => [`could not run: ${err.message.split('\n')[0]}`])),
);
results.forEach((failures, i) => {
  const ok = selected.length - failures.length;
  console.log(failures.length ? `✗ ${engines[i]}: ${failures.length} failed` : `✓ ${engines[i]}: ${ok} checks passed`);
  failures.forEach(f => console.log(`    ${f}`));
});
if (results.some(f => f.length)) process.exit(1);
