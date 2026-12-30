/* ============================================================
   VantaUI v4 Builder
   Live iframe canvas + universal data-* attribute inspector.
   No runtime linter or compat matrix needed: data-* selects make
   mutually exclusive conflicts impossible by construction.
   ============================================================ */

(function () {
  'use strict';

  const FRAME_SRCDOC =
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<link rel="stylesheet" href="dist/fonts.css">' +
    '<link rel="stylesheet" href="dist/vantaui.min.css">' +
    '<link rel="stylesheet" href="dist/ext/prose.min.css">' +
    '<link rel="stylesheet" href="dist/ext/stats.min.css">' +
    '<link rel="stylesheet" href="builder-frame.css">' +
    '</head><body class="vui"><div id="canvas" class="vui-stack" style="padding:16px;min-block-size:100svh"></div>' +
    '<script type="module" src="js/vantaui.js"><\/script></body></html>';

  const TONES = ['', 'accent', 'info', 'warn', 'danger', 'success', 'muted'];
  const SIZES = ['', 'sm', 'md', 'lg'];
  const VARIANTS = ['', 'outline', 'solid', 'ghost'];
  const SURFACES = ['', 'panel', 'raised', 'inset', 'flat', 'stage'];
  const SHAPES = ['', 'chamfer', 'notch', 'square', 'round', 'hex'];

  const PRESETS = {
    dashboard: `<div class="vui-between">
  <h1>Operations</h1>
  <button data-variant="solid"><span class="vui-icon" aria-hidden="true">bolt</span>Deploy</button>
</div>
<div class="vui-autogrid" style="--vui-min: 12rem">
  <article class="vui-panel"><small>Active Nodes</small><data value="42">42</data><small>99.98% uptime</small></article>
  <article class="vui-panel" data-tone="warn"><small>Warnings</small><data value="3">3</data><small>eu-west-2</small></article>
  <article class="vui-panel" data-tone="success"><small>Throughput</small><data value="1840">1.84k</data><small>req/s</small></article>
</div>
<article class="vui-panel">
  <header><small class="vui-eyebrow">Node Telemetry</small><span class="vui-badge" data-tone="success" data-dot>Live</span></header>
  <div class="vui-table-scroll">
    <table data-density="compact" data-striped>
      <thead><tr><th>Node</th><th>Region</th><th data-num>Latency</th></tr></thead>
      <tbody>
        <tr><td>raven-01</td><td>eu-west</td><td data-num>14 ms</td></tr>
        <tr data-tone="warn"><td>raven-02</td><td>us-east</td><td data-num>182 ms</td></tr>
      </tbody>
    </table>
  </div>
</article>`,
    wiki: `<div class="vui-wiki">
  <article class="vui-prose">
    <h1>System Architecture</h1>
    <p>Readable wiki prose paired with a sticky table of contents rail.</p>
    <div class="vui-alert" role="status" data-tone="info"><strong>Zero-specificity</strong>Custom classes always win without !important.</div>
    <pre><code>import 'vantaui-css';\nimport 'vantaui-css/prose';</code></pre>
  </article>
  <nav class="vui-toc" aria-label="On this page">
    <span class="vui-label vui-mbe-2">On this page</span>
    <ul>
      <li><a href="#" data-active>Architecture</a></li>
      <li><a href="#">API Reference</a></li>
    </ul>
  </nav>
</div>`,
  };

  const BLOCKS = [
    {cat: 'Layout', name: 'Container', icon: 'crop_free', html: '<div class="vui-container vui-stack"></div>'},
    {cat: 'Layout', name: 'Auto Grid', icon: 'grid_view', html: '<div class="vui-autogrid" style="--vui-min: 14rem"></div>'},
    {cat: 'Layout', name: 'Grid 6/6', icon: 'window', html: '<div class="vui-grid"><div class="vui-m6 vui-stack"></div><div class="vui-m6 vui-stack"></div></div>'},
    {cat: 'Layout', name: 'Row', icon: 'view_week', html: '<div class="vui-row" data-stack="sm"></div>'},
    {cat: 'Layout', name: 'Stack', icon: 'view_agenda', html: '<div class="vui-stack"></div>'},
    {cat: 'Layout', name: 'Section', icon: 'segment', html: '<section class="vui-section"><h2>Sector</h2><p>Section content.</p></section>'},
    {cat: 'Surfaces', name: 'Panel', icon: 'dashboard', html: '<article class="vui-panel"><header><small class="vui-eyebrow">Telemetry</small><span class="vui-badge" data-tone="accent">Live</span></header><p>Chamfered panel. Double-click text to edit.</p></article>'},
    {cat: 'Surfaces', name: 'KPI Stat', icon: 'timer_10_select', html: '<article class="vui-panel"><small>Active Nodes</small><data value="42">42</data><small>+4 this hour</small></article>'},
    {cat: 'Surfaces', name: 'Alert', icon: 'warning', html: '<div class="vui-alert" role="status" data-tone="info"><strong>System Notice</strong>All channels nominal.</div>'},
    {cat: 'Surfaces', name: 'Badge', icon: 'sell', html: '<span class="vui-badge" data-tone="accent">Online</span>'},
    {cat: 'Controls', name: 'Button', icon: 'smart_button', html: '<button data-variant="solid">Deploy</button>'},
    {cat: 'Controls', name: 'Form Field', icon: 'text_fields', html: '<label>Callsign<input type="text" placeholder="RAVEN-1"><small>Uppercase ID.</small></label>'},
    {cat: 'Controls', name: 'Switch', icon: 'toggle_on', html: '<label><input type="checkbox" role="switch" checked> Auto-remediate</label>'},
    {cat: 'Data', name: 'Table', icon: 'table', html: '<div class="vui-table-scroll"><table data-striped><thead><tr><th>Node</th><th>Status</th><th data-num>Load</th></tr></thead><tbody><tr><td>raven-01</td><td>Online</td><td data-num>42%</td></tr></tbody></table></div>'},
    {cat: 'Data', name: 'Meter', icon: 'speed', html: '<div class="vui-meter" data-tone="success" style="--value: 78"><span>Integrity</span><b></b></div>'},
    {cat: 'Data', name: 'Gauge', icon: 'donut_large', html: '<div class="vui-gauge" data-tone="accent" style="--value: 72"><b></b><small>%</small><span>Load</span></div>'},
  ];

  let frame, frameDoc, canvas;
  let selected = null;
  const history = [];

  const paletteEl = document.getElementById('palette');
  const inspectorEl = document.getElementById('inspector');
  const codeOutEl = document.getElementById('builder-code-out');
  const exportDlg = document.getElementById('export-dialog');
  const exportCodeEl = document.getElementById('export-code');

  function pushHistory() {
    if (!canvas) return;
    history.push(canvas.innerHTML);
    if (history.length > 40) history.shift();
  }

  function formatHtml(html) {
    return html.replace(/></g, '>\n<').trim();
  }

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function hlHTML(code) {
    const tk = (c, t) => '<span class="tk-' + c + '">' + esc(t) + '</span>';
    const hlAttrs = s =>
      s.replace(/([\w-]+)(?:(=)("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g, (_, n, eq, v) =>
        tk('attr', n) + (eq ? tk('pun', '=') : '') + (v ? tk('str', v) : ''),
      );
    const re = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^<>])*?)(\/?>)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      last = re.lastIndex;
      out += m[1] ? tk('com', m[1]) : tk('pun', m[2]) + tk('tag', m[3]) + hlAttrs(m[4]) + tk('pun', m[5]);
    }
    return out + esc(code.slice(last));
  }

  function getCleanHtml() {
    if (!canvas) return '';
    const clean = canvas.cloneNode(true);
    clean.querySelectorAll('[data-vui-selected]').forEach(el => el.removeAttribute('data-vui-selected'));
    clean.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
    return formatHtml(clean.innerHTML);
  }

  function syncCode() {
    if (!canvas || !codeOutEl) return;
    const raw = getCleanHtml();
    codeOutEl.innerHTML = raw ? hlHTML(raw) : '<span class="tk-com">&lt;!-- Click a block to begin --&gt;</span>';
  }

  function select(el) {
    if (selected) selected.removeAttribute('data-vui-selected');
    selected = el && el !== canvas ? el : null;
    if (selected) selected.setAttribute('data-vui-selected', 'true');
    renderInspector();
  }

  function makeSelect(label, attr, values) {
    const cur = selected.getAttribute(attr) || '';
    const wrap = document.createElement('label');
    wrap.textContent = label;
    const sel = document.createElement('select');
    values.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v || '(default)';
      if (v === cur) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => {
      pushHistory();
      if (sel.value) selected.setAttribute(attr, sel.value);
      else selected.removeAttribute(attr);
      syncCode();
    });
    wrap.appendChild(sel);
    return wrap;
  }

  function makeToggle(label, attr) {
    const wrap = document.createElement('label');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = selected.hasAttribute(attr);
    cb.addEventListener('change', () => {
      pushHistory();
      if (cb.checked) selected.setAttribute(attr, '');
      else selected.removeAttribute(attr);
      syncCode();
    });
    wrap.append(cb, document.createTextNode(' ' + label));
    return wrap;
  }

  function renderInspector() {
    inspectorEl.innerHTML = '';
    if (!selected) {
      inspectorEl.innerHTML =
        '<p class="builder-hint">Select any element on the canvas to configure its <code>data-*</code> attributes, or pick a starter preset in the header.</p>';
      return;
    }

    const box = document.createElement('div');
    box.className = 'vui-stack vui-gap-3';

    const head = document.createElement('div');
    head.className = 'vui-between';
    head.innerHTML = `<span class="vui-label">&lt;${selected.tagName.toLowerCase()}&gt;</span>`;
    const del = document.createElement('button');
    del.type = 'button';
    del.setAttribute('data-tone', 'danger');
    del.setAttribute('data-size', 'sm');
    del.setAttribute('data-variant', 'ghost');
    del.textContent = 'Remove';
    del.addEventListener('click', () => {
      pushHistory();
      const target = selected;
      select(null);
      target.remove();
      syncCode();
    });
    head.appendChild(del);
    box.appendChild(head);

    box.appendChild(makeSelect('Tone (data-tone)', 'data-tone', TONES));
    box.appendChild(makeSelect('Size (data-size)', 'data-size', SIZES));
    box.appendChild(makeSelect('Variant (data-variant)', 'data-variant', VARIANTS));
    box.appendChild(makeSelect('Surface (data-surface)', 'data-surface', SURFACES));
    box.appendChild(makeSelect('Shape (data-shape)', 'data-shape', SHAPES));

    const flags = document.createElement('div');
    flags.className = 'vui-cluster';
    flags.append(
      makeToggle('Glow', 'data-glow'),
      makeToggle('Brackets', 'data-brackets'),
      makeToggle('Dot', 'data-dot'),
      makeToggle('Block', 'data-block'),
    );
    box.appendChild(flags);

    inspectorEl.appendChild(box);
  }

  function insertHtml(html) {
    if (!canvas || !frameDoc) return;
    pushHistory();
    const tmp = frameDoc.createElement('div');
    tmp.innerHTML = html.trim();
    const node = tmp.firstElementChild;
    if (!node) return;
    const container =
      selected && /^(DIV|SECTION|ARTICLE|MAIN|FORM)$/.test(selected.tagName) ? selected : canvas;
    container.appendChild(node);
    select(node);
    syncCode();
  }

  function buildPalette() {
    const groups = {};
    BLOCKS.forEach(b => {
      (groups[b.cat] ||= []).push(b);
    });
    Object.entries(groups).forEach(([cat, items]) => {
      const lbl = document.createElement('span');
      lbl.className = 'vui-label vui-mbs-3 vui-mbe-2';
      lbl.textContent = cat;
      paletteEl.appendChild(lbl);

      const grid = document.createElement('div');
      grid.className = 'vui-stack vui-gap-2';
      items.forEach(item => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-size', 'sm');
        btn.setAttribute('data-variant', 'outline');
        btn.setAttribute('data-block', '');
        btn.innerHTML = `<span class="vui-icon" aria-hidden="true">${item.icon}</span><span>${item.name}</span>`;
        btn.addEventListener('click', () => insertHtml(item.html));
        grid.appendChild(btn);
      });
      paletteEl.appendChild(grid);
    });
  }

  function initFrame() {
    frame = document.getElementById('canvas-frame');
    frame.srcdoc = FRAME_SRCDOC;
    frame.addEventListener('load', () => {
      frameDoc = frame.contentDocument;
      canvas = frameDoc.getElementById('canvas');
      canvas.innerHTML = PRESETS.dashboard;

      const style = frameDoc.createElement('style');
      style.textContent =
        '[data-vui-selected]{outline:2px solid var(--accent)!important;outline-offset:3px}';
      frameDoc.head.appendChild(style);

      canvas.addEventListener('click', e => {
        if (e.target === canvas) {
          select(null);
          return;
        }
        e.preventDefault();
        select(e.target);
      });
      canvas.addEventListener('dblclick', e => {
        if (e.target === canvas) return;
        e.target.contentEditable = 'true';
        e.target.focus();
        e.target.addEventListener(
          'blur',
          () => {
            e.target.removeAttribute('contenteditable');
            syncCode();
          },
          {once: true},
        );
      });

      syncCode();
      renderInspector();
    });
  }

  document.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = PRESETS[btn.dataset.preset];
      if (!preset || !canvas) return;
      pushHistory();
      select(null);
      canvas.innerHTML = preset;
      syncCode();
    });
  });

  document.getElementById('builder-undo')?.addEventListener('click', () => {
    if (!history.length || !canvas) return;
    select(null);
    canvas.innerHTML = history.pop();
    syncCode();
  });

  document.getElementById('builder-clear')?.addEventListener('click', () => {
    if (!canvas) return;
    pushHistory();
    select(null);
    canvas.innerHTML = '';
    syncCode();
  });

  document.getElementById('builder-export')?.addEventListener('click', () => {
    if (!exportDlg || !exportCodeEl) return;
    exportCodeEl.innerHTML = hlHTML(getCleanHtml());
    exportDlg.showModal();
  });

  document.getElementById('export-copy')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(getCleanHtml());
    window.vui?.toast('HTML copied to clipboard', {tone: 'success', title: 'Export'});
  });

  buildPalette();
  initFrame();
})();
