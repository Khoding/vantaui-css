/* ============================================================
   VantaUI v4 Docs Gallery
   100% v4 markup (explicit vui-* chrome, universal data-* variants,
   .vui-icon, dynamic OKLCH tokens). Drives both docs/index.html
   (core) and docs/extensions.html (prose + stats).
   ============================================================ */
(function () {
  'use strict';

  const ICON = name => '<span class="vui-icon" aria-hidden="true">' + name + '</span>';
  const TONE_OPTS = [
    {value: '', label: 'Default (accent)'},
    {value: 'accent', label: 'Accent'},
    {value: 'info', label: 'Info'},
    {value: 'warn', label: 'Warn'},
    {value: 'danger', label: 'Danger'},
    {value: 'success', label: 'Success'},
    {value: 'muted', label: 'Muted'},
  ];

  const INK = ['ink-1000', 'ink-900', 'ink-800', 'ink-700', 'ink-600', 'ink-500', 'ink-400'];
  const TONES = ['tone-accent', 'tone-info', 'tone-warn', 'tone-danger', 'tone-success', 'tone-muted'];
  const SPACE = [
    ['1', '4px'], ['2', '8px'], ['3', '12px'], ['4', '16px'],
    ['5', '20px'], ['6', '24px'], ['8', '32px'], ['10', '40px'], ['12', '48px'],
  ];

  function swatches(list) {
    return (
      '<div class="doc-swatches">' +
      list
        .map(name => {
          const light = /(accent|info|warn|success)/.test(name);
          return (
            '<div class="doc-swatch vui-chamfer" style="background:var(--' + name + ')">' +
            '<span class="doc-swatch__name" style="color:' +
            (light ? 'var(--ink-900)' : 'var(--slate-50)') +
            '">--' + name + '</span></div>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function refChips(list) {
    return (
      '<div class="doc-ref-grid">' +
      list
        .map(it => {
          const name = Array.isArray(it) ? it[0] : it;
          const note = Array.isArray(it) ? it[1] : '';
          return '<div class="doc-ref-item vui-notch"><code>' + name + '</code>' + (note ? '<small>' + note + '</small>' : '') + '</div>';
        })
        .join('') +
      '</div>'
    );
  }

  function attrs(map) {
    return Object.entries(map)
      .filter(([, v]) => v !== false && v !== '' && v != null)
      .map(([k, v]) => (v === true ? ' ' + k : ' ' + k + '="' + v + '"'))
      .join('');
  }

  const SECTIONS = [
    /* ---------------- GETTING STARTED ---------------- */
    {
      group: 'Getting started',
      id: 'philosophy',
      title: 'v4 Architecture',
      blurb:
        'Explicit <code>vui-*</code> classes for chrome and layout, clean semantic HTML for content and controls, and universal <code>data-*</code> attributes (<code>data-tone</code>, <code>data-size</code>, <code>data-variant</code>, <code>data-surface</code>, <code>data-shape</code>) so invalid combinations are impossible. Everything lives inside <code>@layer</code> at zero specificity.',
    },
    {
      group: 'Getting started',
      id: 'install',
      title: 'Install & AI Skill',
      blurb:
        'Core CSS ships with zero remote <code>@import</code> rules so bundlers like LightningCSS and Nuxt Fonts never choke. Opt into Google Fonts with <code>vantaui-css/fonts</code>, and install the official AI Skill from <code>skills/vantaui/</code>.',
      examples: [
        {
          noDemo: true,
          label: 'JS / Bundler',
          code:
            "import 'vantaui-css';       // core CSS (zero remote @imports)\n" +
            "import 'vantaui-css/fonts'; // optional Google Fonts\n" +
            "import 'vantaui-css/stats'; // optional dashboard charts\n" +
            "import 'vantaui-css/prose'; // optional wiki & prose layout\n" +
            "import { init } from 'vantaui-css/js';\n" +
            'init();',
        },
      ],
    },

    /* ---------------- FOUNDATIONS ---------------- */
    {
      group: 'Foundations',
      id: 'color',
      title: 'Color & Dynamic OKLCH',
      blurb:
        'Override <code>--accent</code> once and every glow, focus ring, border tint, panel tint, and <code>&lt;select&gt;</code> chevron updates automatically. Universal tones map to <code>data-tone</code> across all components.',
      render: () =>
        '<p class="doc-tok-h">Surfaces (Ink)</p>' +
        swatches(INK) +
        '<p class="doc-tok-h">Universal Semantic Tones (data-tone)</p>' +
        swatches(TONES),
    },
    {
      group: 'Foundations',
      id: 'typography',
      title: 'Fluid Typography',
      blurb:
        'Driven by the <code>progress()</code> + <code>tan(atan2())</code> fluid modular scale (<code>--fs-1</code> to <code>--fs-5</code>). Use <code>.vui-h1</code>..<code>.vui-h6</code> to detach visual scale from heading outline level.',
      examples: [
        {
          code:
            '<div class="vui-stack vui-gap-2">\n' +
            '  <p class="vui-eyebrow">System Telemetry</p>\n' +
            '  <h3 class="vui-h1">Command Center</h3>\n' +
            '  <p>Body copy scales smoothly with the viewport via fluid tokens.</p>\n' +
            '  <p class="vui-mono">LATENCY: 14.2 ms · UPLINK: NOMINAL</p>\n' +
            '</div>',
        },
      ],
    },
    {
      group: 'Foundations',
      id: 'spacing',
      title: 'Spacing (4px Scale)',
      blurb: 'Standard 4px multiplier across tokens (<code>--space-N</code>) and utilities (<code>vui-p-4</code> = 16px, <code>vui-gap-4</code> = 16px).',
      render: () => refChips(SPACE.map(([n, px]) => ['--space-' + n, px])),
    },
    {
      group: 'Foundations',
      id: 'icons',
      title: 'Icons (.vui-icon)',
      blurb:
        'Bare <code>&lt;i&gt;</code> stays standard italic text. Icons opt in explicitly with <code>.vui-icon</code> (Material Symbols ligatures or inline SVGs). Support <code>data-fill</code> and <code>data-size="sm | lg"</code>.',
      examples: [
        {
          code:
            '<div class="vui-cluster">\n' +
            '  <span class="vui-icon" aria-hidden="true">dashboard</span>\n' +
            '  <span class="vui-icon" data-fill aria-hidden="true">bolt</span>\n' +
            '  <span class="vui-icon" data-size="lg" aria-hidden="true">radar</span>\n' +
            '  <span class="vui-icon" data-size="sm" aria-hidden="true">lock</span>\n' +
            '  <em>Plain italic text works normally too.</em>\n' +
            '</div>',
        },
      ],
    },
    {
      group: 'Foundations',
      id: 'utilities',
      title: 'Layout & Utilities',
      blurb: 'Reach for <code>.vui-autogrid</code>, <code>.vui-grid</code> (s/m/l/xl), <code>.vui-stack</code>, <code>.vui-row[data-stack]</code>, and <code>.vui-between</code>.',
      render: () =>
        refChips([
          ['.vui-shell', 'App frame (nesting-safe)'],
          ['.vui-container', 'data-size="narrow|wide|fluid"'],
          ['.vui-section', 'data-flush, data-surface="inset"'],
          ['.vui-autogrid', '--vui-min, data-fit'],
          ['.vui-grid', 'vui-{s,m,l,xl}1..12'],
          ['.vui-row', 'data-wrap, data-stack="sm|md|lg"'],
          ['.vui-stack', 'Vertical flex rhythm'],
          ['.vui-between', 'Space-between row'],
          ['.vui-p-0..12', '4px multiplier padding'],
          ['.vui-gap-0..12', '4px multiplier gap'],
          ['.vui-dot', 'data-tone, data-idle'],
          ['.vui-signal', 'Emissive accent text'],
        ]),
    },

    /* ---------------- CHROME ---------------- */
    {
      group: 'Chrome',
      id: 'appshell',
      title: 'App Shell (.vui-shell)',
      blurb:
        'Explicit grid shell that works at any DOM depth (including Vue <code>#app</code> and Nuxt <code>#__nuxt</code>). Compose with <code>.vui-header</code>, <code>.vui-rail</code> / <code>.vui-sidebar</code>, <code>.vui-main</code>, <code>.vui-aside</code>, and <code>.vui-footer</code>.',
      examples: [
        {
          frame: true,
          code:
            '<div class="vui vui-shell" style="min-block-size:260px">\n' +
            '  <header class="vui-header" data-glow>\n' +
            '    <a class="vui-brand" href="#">VANTA<b>OPS</b></a>\n' +
            '    <nav><a aria-current="page" href="#">Overview</a><a href="#">Nodes</a></nav>\n' +
            '    <menu><span class="vui-badge" data-tone="success" data-dot>Online</span></menu>\n' +
            '  </header>\n' +
            '  <nav class="vui-rail" aria-label="Demo rail">\n' +
            '    <a aria-current="page" href="#">' + ICON('space_dashboard') + 'Ops</a>\n' +
            '    <a href="#">' + ICON('dns') + 'Nodes</a>\n' +
            '    <a href="#">' + ICON('settings') + 'Setup</a>\n' +
            '  </nav>\n' +
            '  <main class="vui-main">\n' +
            '    <h3>Command Center</h3>\n' +
            '    <p>Nesting-safe stage inside .vui-shell.</p>\n' +
            '  </main>\n' +
            '  <footer class="vui-footer" data-layout="status">\n' +
            '    <span data-signal><b>UPLINK</b> OK</span>\n' +
            '    <span class="vui-spacer"></span>\n' +
            '    <span>42 NODES</span>\n' +
            '  </footer>\n' +
            '</div>',
        },
      ],
    },

    /* ---------------- SURFACES & CONTROLS ---------------- */
    {
      group: 'Components',
      id: 'panel',
      title: 'Panel (.vui-panel)',
      blurb:
        'Chamfered surface container with universal <code>data-surface</code>, <code>data-tone</code>, <code>data-shape</code>, <code>data-glow</code>, and <code>data-brackets</code>.',
      play: {
        state: {surface: '', tone: '', shape: '', glow: false, brackets: false},
        controls: [
          {
            key: 'surface',
            label: 'Surface',
            options: [
              {value: '', label: 'Default'},
              {value: 'raised', label: 'Raised'},
              {value: 'inset', label: 'Inset'},
              {value: 'flat', label: 'Flat'},
              {value: 'stage', label: 'Stage'},
            ],
          },
          {key: 'tone', label: 'Tone', options: TONE_OPTS},
          {
            key: 'shape',
            label: 'Shape',
            options: [
              {value: '', label: 'Chamfer'},
              {value: 'notch', label: 'Notch'},
              {value: 'square', label: 'Square'},
            ],
          },
          {type: 'toggle', key: 'glow', label: 'Glow'},
          {type: 'toggle', key: 'brackets', label: 'Brackets'},
        ],
        render: s =>
          '<article class="vui-panel"' +
          attrs({
            'data-surface': s.surface,
            'data-tone': s.tone,
            'data-shape': s.shape,
            'data-glow': s.glow,
            'data-brackets': s.brackets,
          }) +
          '>\n' +
          '  <header><small class="vui-eyebrow">Diagnostics</small><small>PNL-04</small></header>\n' +
          '  <p>Universal data-* attributes tune elevation, tone, shape, and glow.</p>\n' +
          '  <footer><button data-variant="ghost" data-size="sm">Inspect</button><button data-variant="solid" data-size="sm">Authorize</button></footer>\n' +
          '</article>',
      },
    },
    {
      group: 'Components',
      id: 'button',
      title: 'Buttons (<button> / .vui-btn)',
      blurb:
        'Bare <code>&lt;button&gt;</code> is an outline control; <code>type="submit"</code> defaults to solid. Tune with <code>data-variant</code>, <code>data-tone</code>, <code>data-size</code>, <code>data-icon</code>, and <code>data-block</code>.',
      play: {
        state: {variant: '', tone: '', size: '', iconOnly: false, block: false},
        controls: [
          {
            key: 'variant',
            label: 'Variant',
            options: [
              {value: '', label: 'Outline'},
              {value: 'solid', label: 'Solid'},
              {value: 'ghost', label: 'Ghost'},
            ],
          },
          {key: 'tone', label: 'Tone', options: TONE_OPTS},
          {
            key: 'size',
            label: 'Size',
            options: [
              {value: '', label: 'Medium'},
              {value: 'sm', label: 'Small'},
              {value: 'lg', label: 'Large'},
            ],
          },
          {type: 'toggle', key: 'iconOnly', label: 'Icon only'},
          {type: 'toggle', key: 'block', label: 'Block'},
        ],
        render: s => {
          const a = attrs({
            'data-variant': s.variant,
            'data-tone': s.tone,
            'data-size': s.size,
            'data-icon': s.iconOnly,
            'data-block': s.block,
            'aria-label': s.iconOnly ? 'Deploy' : '',
          });
          return (
            '<button' +
            a +
            '>' +
            ICON('bolt') +
            (s.iconOnly ? '' : ' Deploy') +
            '</button>'
          );
        },
      },
    },
    {
      group: 'Components',
      id: 'badge',
      title: 'Badges (.vui-badge)',
      blurb: 'Status chips using universal <code>data-tone</code>, <code>data-variant="solid"</code>, <code>data-size</code>, and <code>data-dot</code>.',
      play: {
        state: {tone: 'accent', variant: '', size: '', dot: true},
        controls: [
          {key: 'tone', label: 'Tone', options: TONE_OPTS},
          {
            key: 'variant',
            label: 'Variant',
            options: [
              {value: '', label: 'Outline'},
              {value: 'solid', label: 'Solid'},
            ],
          },
          {
            key: 'size',
            label: 'Size',
            options: [
              {value: '', label: 'Medium'},
              {value: 'sm', label: 'Small'},
              {value: 'lg', label: 'Large'},
            ],
          },
          {type: 'toggle', key: 'dot', label: 'Dot'},
        ],
        render: s =>
          '<span class="vui-badge"' +
          attrs({'data-tone': s.tone, 'data-variant': s.variant, 'data-size': s.size, 'data-dot': s.dot}) +
          '>System Online</span>',
      },
    },
    {
      group: 'Components',
      id: 'alert',
      title: 'Alerts (.vui-alert)',
      blurb: 'Inline notices and threat banners driven by universal <code>data-tone</code>.',
      play: {
        state: {tone: 'info'},
        controls: [{key: 'tone', label: 'Tone', options: TONE_OPTS}],
        render: s =>
          '<div class="vui-alert" role="status"' +
          attrs({'data-tone': s.tone}) +
          '>\n  <strong>Telemetry Update</strong>\n  All relays operating within nominal parameters.\n</div>',
      },
    },
    {
      group: 'Components',
      id: 'forms',
      title: 'Forms',
      blurb:
        'Semantic controls with zero classes. Bare <code>&lt;label&gt;</code> text styles automatically, and <code>&lt;select&gt;</code> chevrons dynamically track <code>--accent</code>.',
      examples: [
        {
          code:
            '<form onsubmit="event.preventDefault()">\n' +
            '  <div class="vui-row" data-stack="sm">\n' +
            '    <label>Callsign<input type="text" placeholder="RAVEN-1"><small>Uppercase ID.</small></label>\n' +
            '    <label>Region<select><option>EU-WEST</option><option>US-EAST</option></select></label>\n' +
            '  </div>\n' +
            '  <div class="vui-cluster">\n' +
            '    <label><input type="checkbox" checked> Telemetry</label>\n' +
            '    <label><input type="checkbox" role="switch" checked> Auto-heal</label>\n' +
            '  </div>\n' +
            '</form>',
        },
      ],
    },
    {
      group: 'Components',
      id: 'table',
      title: 'Data Table (<table>)',
      blurb:
        'Default <code>table-layout: auto</code> keeps columns readable. Tune with <code>data-density="compact"</code>, <code>data-striped</code>, <code>data-surface="opaque"</code>, <code>data-nowrap</code>, and row <code>data-tone</code>.',
      play: {
        state: {compact: true, striped: true, opaque: false, nowrap: false},
        controls: [
          {type: 'toggle', key: 'compact', label: 'Compact'},
          {type: 'toggle', key: 'striped', label: 'Striped'},
          {type: 'toggle', key: 'opaque', label: 'Opaque'},
          {type: 'toggle', key: 'nowrap', label: 'Nowrap'},
        ],
        render: s =>
          '<div class="vui-table-scroll">\n' +
          '  <table' +
          attrs({
            'data-density': s.compact ? 'compact' : '',
            'data-striped': s.striped,
            'data-surface': s.opaque ? 'opaque' : '',
            'data-nowrap': s.nowrap,
          }) +
          '>\n' +
          '    <thead><tr><th>Sector</th><th>Status</th><th data-num>Latency</th></tr></thead>\n' +
          '    <tbody>\n' +
          '      <tr><td>EU-West</td><td><span class="vui-badge" data-tone="success">Online</span></td><td data-num>14 ms</td></tr>\n' +
          '      <tr data-tone="warn"><td>US-East</td><td><span class="vui-badge" data-tone="warn">Degraded</span></td><td data-num>182 ms</td></tr>\n' +
          '      <tr data-tone="danger"><td>AP-South</td><td><span class="vui-badge" data-tone="danger" data-variant="solid">Offline</span></td><td data-num>--</td></tr>\n' +
          '    </tbody>\n' +
          '  </table>\n' +
          '</div>',
      },
    },
    {
      group: 'Components',
      id: 'overlay',
      title: 'Dialog, Tooltip, Divider, KV & Stat',
      blurb: 'Native <code>&lt;dialog&gt;</code> modals, <code>[data-tip]</code> tooltips, <code>.vui-divider</code>, <code>.vui-kv</code>, and <code>.vui-stat</code>.',
      examples: [
        {
          code:
            '<div class="vui-stack">\n' +
            '  <div class="vui-cluster">\n' +
            '    <button data-tip="Encrypted channel" data-icon aria-label="Lock">' + ICON('lock') + '</button>\n' +
            '    <button data-size="sm" onclick="window.vui?.toast(\'Uplink restored\', { tone: \'success\', title: \'Comms\' })">Trigger Toast</button>\n' +
            '  </div>\n' +
            '  <div class="vui-divider" data-label="OPERATOR"></div>\n' +
            '  <div class="vui-kv"><span>Operator</span><span>B. Wayne</span></div>\n' +
            '  <div class="vui-stat" data-tone="accent"><b>98.6</b><span>Integrity</span></div>\n' +
            '</div>',
        },
      ],
    },
    {
      group: 'Components',
      id: 'feedback',
      title: 'Meter, Gauge & Spinner',
      blurb: 'Pure CSS telemetry bars (<code>.vui-meter</code>), radial arcs (<code>.vui-gauge</code>), and radar spinners (<code>.vui-spinner</code>).',
      play: {
        state: {value: 74, tone: 'accent', segmented: true},
        controls: [
          {type: 'range', key: 'value', label: 'Value', min: 0, max: 100, suffix: '%'},
          {key: 'tone', label: 'Tone', options: TONE_OPTS},
          {type: 'toggle', key: 'segmented', label: 'Segmented'},
        ],
        render: s =>
          '<div class="vui-row" data-stack="sm">\n' +
          '  <div class="vui-gauge"' + attrs({'data-tone': s.tone}) + ' style="--value:' + s.value + ';--size:7.5rem"><b></b><small>%</small><span>Load</span></div>\n' +
          '  <div class="vui-stack vui-flex-1">\n' +
          '    <div class="vui-meter"' + attrs({'data-tone': s.tone, 'data-segmented': s.segmented}) + ' style="--value:' + s.value + '"><span>Core Power</span><b></b></div>\n' +
          '    <span class="vui-spinner" role="status"' + attrs({'data-tone': s.tone}) + '>Scanning sector</span>\n' +
          '  </div>\n' +
          '</div>',
      },
    },
    {
      group: 'Components',
      id: 'navigation',
      title: 'Tabs, Dropdown, Tree & Stepper',
      blurb: 'Interactive navigation primitives built on native HTML (<code>[role="tablist"]</code>, <code>&lt;details class="vui-dropdown"&gt;</code>, <code>.vui-tree</code>, <code>.vui-stepper</code>).',
      examples: [
        {
          code:
            '<div class="vui-stack">\n' +
            '  <ol class="vui-stepper">\n' +
            '    <li data-state="done">Brief</li>\n' +
            '    <li aria-current="step">Deploy</li>\n' +
            '    <li>Verify</li>\n' +
            '  </ol>\n' +
            '  <div class="vui-cluster">\n' +
            '    <details class="vui-dropdown">\n' +
            '      <summary>Actions ' + ICON('expand_more') + '</summary>\n' +
            '      <menu>\n' +
            '        <button>' + ICON('refresh') + 'Restart</button>\n' +
            '        <hr />\n' +
            '        <button data-tone="danger">' + ICON('delete') + 'Terminate</button>\n' +
            '      </menu>\n' +
            '    </details>\n' +
            '    <div class="vui-segmented" data-tone="accent">\n' +
            '      <label><input type="radio" name="seg-demo" checked>Map</label>\n' +
            '      <label><input type="radio" name="seg-demo">Feed</label>\n' +
            '      <label><input type="radio" name="seg-demo">Log</label>\n' +
            '    </div>\n' +
            '  </div>\n' +
            '</div>',
        },
      ],
    },

    /* ---------------- EXTENSIONS (extensions.html) ---------------- */
    {
      group: 'Extensions',
      id: 'ext-prose',
      title: 'VantaProse & Wiki (.vui-wiki)',
      blurb: 'Import <code>vantaui-css/prose</code> for readable long-form copy (<code>.vui-prose</code>) and two-column Wiki layouts with a sticky table of contents (<code>.vui-wiki</code> + <code>.vui-toc</code>).',
      examples: [
        {
          code:
            '<div class="vui-wiki">\n' +
            '  <article class="vui-prose">\n' +
            '    <h3>Field Architecture</h3>\n' +
            '    <p>Prose caps line length for comfortable reading while code blocks and callouts bleed wider.</p>\n' +
            '    <blockquote>Color is rare and always means something.</blockquote>\n' +
            '  </article>\n' +
            '  <nav class="vui-toc" aria-label="On this page">\n' +
            '    <span class="vui-label vui-mbe-2">Contents</span>\n' +
            '    <ul><li><a href="#" data-active>Architecture</a></li><li><a href="#">API</a></li></ul>\n' +
            '  </nav>\n' +
            '</div>',
        },
      ],
    },
    {
      group: 'Extensions',
      id: 'ext-stats',
      title: 'VantaStats (Dashboard Charts)',
      blurb: 'Import <code>vantaui-css/stats</code> for pure-CSS KPI cards, bar charts, leaderboards, heatmaps, sparklines, and donuts driven by universal <code>data-tone</code>.',
      play: {
        state: {tone: 'accent'},
        controls: [{key: 'tone', label: 'Tone', options: TONE_OPTS}],
        render: s =>
          '<div class="vui-autogrid" style="--vui-min: 14rem">\n' +
          '  <div class="vui-stat-card"' + attrs({'data-tone': s.tone}) + '>\n' +
          '    <small>Requests / s</small>\n' +
          '    <strong>1,842</strong>\n' +
          '    <span><span class="vui-delta up">+14.2%</span> vs last hour</span>\n' +
          '  </div>\n' +
          '  <div class="vui-bars"' + attrs({'data-tone': s.tone}) + ' style="--vui-bars-height: 110px">\n' +
          '    <div class="vui-bar" style="--v:.45"><b class="vui-bar-value">45</b><i class="vui-bar-fill"></i><small class="vui-bar-label">M</small></div>\n' +
          '    <div class="vui-bar" style="--v:.82"><b class="vui-bar-value">82</b><i class="vui-bar-fill"></i><small class="vui-bar-label">T</small></div>\n' +
          '    <div class="vui-bar" style="--v:.64"><b class="vui-bar-value">64</b><i class="vui-bar-fill"></i><small class="vui-bar-label">W</small></div>\n' +
          '    <div class="vui-bar" style="--v:.95"><b class="vui-bar-value">95</b><i class="vui-bar-fill"></i><small class="vui-bar-label">T</small></div>\n' +
          '  </div>\n' +
          '</div>',
      },
    },
  ];

  /* ---- Syntax highlighter ---- */
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function tk(cls, text) {
    return '<span class="tk-' + cls + '">' + esc(text) + '</span>';
  }
  function hlAttrs(s) {
    return s.replace(/([\w-]+)(?:(=)("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g, (_, name, eq, val) => {
      let o = tk('attr', name);
      if (eq) o += tk('pun', '=');
      if (val) o += tk('str', val);
      return o;
    });
  }
  function hlHTML(code) {
    const re = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^<>])*?)(\/?>)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      last = re.lastIndex;
      out += m[1] ? tk('com', m[1]) : tk('pun', m[2]) + tk('tag', m[3]) + hlAttrs(m[4]) + tk('pun', m[5]);
    }
    return out + esc(code.slice(last));
  }
  function hlJS(code) {
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(import|from|export|const|let|var|function|return)\b/g;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      last = re.lastIndex;
      if (m[1]) out += tk('com', m[1]);
      else if (m[2]) out += tk('str', m[2]);
      else out += tk('kw', m[3]);
    }
    return out + esc(code.slice(last));
  }
  function highlight(code) {
    return /<[a-z!/]/i.test(code) ? hlHTML(code) : hlJS(code);
  }

  /* ---- Code Drawer ---- */
  const CodePanel = (function () {
    let root, titleEl, codeEl, copyBtn, owner = null, ready = false;
    function ensure() {
      if (ready) return;
      root = document.getElementById('doc-codepanel');
      if (!root) return;
      titleEl = root.querySelector('.doc-codepanel__title');
      codeEl = root.querySelector('.doc-codepanel__pre code');
      copyBtn = root.querySelector('.doc-codepanel__copy');
      copyBtn?.addEventListener('click', () => {
        navigator.clipboard?.writeText(codeEl.textContent || '');
        const ic = copyBtn.querySelector('.vui-icon');
        if (ic) {
          ic.textContent = 'check';
          setTimeout(() => (ic.textContent = 'content_copy'), 1200);
        }
      });
      ready = true;
    }
    return {
      open(id, title, getCode) {
        ensure();
        if (!root) return;
        owner = id;
        titleEl.textContent = title;
        codeEl.innerHTML = highlight(getCode());
        if (!root.open) root.showModal();
      },
      refresh(id, title, getCode) {
        if (!ready || !root || !root.open || owner !== id) return;
        titleEl.textContent = title;
        codeEl.innerHTML = highlight(getCode());
      },
    };
  })();

  function el(tag, cls) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  function controlNode(ctrl, state, onChange) {
    if (ctrl.type === 'toggle') {
      const lab = el('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = !!state[ctrl.key];
      box.addEventListener('change', () => {
        state[ctrl.key] = box.checked;
        onChange();
      });
      lab.append(box, document.createTextNode(' ' + ctrl.label));
      return lab;
    }
    if (ctrl.type === 'range') {
      const rlab = el('label');
      const span = el('span');
      span.innerHTML = ctrl.label + ' <b class="vui-text-accent vui-font-hud">' + state[ctrl.key] + (ctrl.suffix || '') + '</b>';
      const val = span.querySelector('b');
      const range = document.createElement('input');
      range.type = 'range';
      range.min = ctrl.min;
      range.max = ctrl.max;
      range.value = state[ctrl.key];
      range.addEventListener('input', () => {
        state[ctrl.key] = Number(range.value);
        val.textContent = range.value + (ctrl.suffix || '');
        onChange();
      });
      rlab.append(span, range);
      return rlab;
    }
    const slab = el('label');
    slab.textContent = ctrl.label;
    const sel = document.createElement('select');
    ctrl.options.forEach(o => {
      const op = document.createElement('option');
      op.value = o.value;
      op.textContent = o.label;
      if (String(state[ctrl.key]) === String(o.value)) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener('change', () => {
      state[ctrl.key] = sel.value;
      onChange();
    });
    slab.appendChild(sel);
    return slab;
  }

  function makeActions(id, title, getCode) {
    const actions = el('div', 'doc-play__actions');
    const copy = el('button');
    copy.type = 'button';
    copy.setAttribute('data-icon', '');
    copy.setAttribute('data-size', 'sm');
    copy.setAttribute('aria-label', 'Copy code');
    copy.innerHTML = ICON('content_copy');
    copy.addEventListener('click', () => {
      navigator.clipboard?.writeText(getCode());
      const ic = copy.querySelector('.vui-icon');
      if (ic) {
        ic.textContent = 'check';
        setTimeout(() => (ic.textContent = 'content_copy'), 1200);
      }
    });

    const view = el('button');
    view.type = 'button';
    view.setAttribute('data-size', 'sm');
    view.setAttribute('data-variant', 'ghost');
    view.innerHTML = ICON('code') + '<span>View code</span>';
    view.addEventListener('click', () => CodePanel.open(id, title, getCode));

    actions.append(copy, view);
    return actions;
  }

  function playgroundNode(sec) {
    const play = sec.play;
    const state = Object.assign({}, play.state);
    const wrap = el('article', 'vui-panel doc-play vui-bleed');
    wrap.setAttribute('data-surface', 'stage');
    const stage = el('div', 'doc-demo doc-play__stage');
    const panel = el('footer', 'doc-play__panel');
    const controls = el('div', 'doc-play__controls');

    const getCode = () => play.render(state);
    const paint = () => {
      stage.innerHTML = getCode();
      window.vui?.init(stage);
      CodePanel.refresh(sec.id, sec.title, getCode);
    };
    play.controls.forEach(c => controls.appendChild(controlNode(c, state, paint)));
    panel.append(controls, makeActions(sec.id, sec.title, getCode));
    wrap.append(stage, panel);
    paint();
    return wrap;
  }

  let exUid = 0;
  function exampleNode(ex, sec) {
    if (ex.noDemo) {
      const snippet = el('div', 'doc-example vui-bleed vui-chamfer');
      snippet.innerHTML =
        (ex.label ? '<footer class="doc-example__foot"><span class="doc-example__label">' + ex.label + '</span></footer>' : '') +
        '<div class="doc-code">' +
        '<button data-icon data-size="sm" class="doc-copy" type="button" aria-label="Copy code">' + ICON('content_copy') + '</button>' +
        '<pre><code>' + highlight(ex.code) + '</code></pre>' +
        '</div>';
      return snippet;
    }
    const wrap = el('article', 'vui-panel doc-example vui-bleed');
    wrap.setAttribute('data-surface', 'stage');
    const demo = el('div', 'doc-demo' + (ex.frame ? ' doc-demo--frame' : ''));
    demo.innerHTML = ex.demo || ex.code;
    const foot = el('footer', 'doc-example__foot');
    if (ex.label) {
      const l = el('span', 'doc-example__label');
      l.textContent = ex.label;
      foot.appendChild(l);
    }
    foot.appendChild(makeActions('ex' + ++exUid, sec.title, () => ex.code));
    wrap.append(demo, foot);
    return wrap;
  }

  function render() {
    const main = document.getElementById('doc-main');
    const nav = document.getElementById('doc-nav');
    if (!main || !nav) return;
    const isExtPage = document.body.dataset.docPage === 'extensions';
    const sections = SECTIONS.filter(sec => (sec.group === 'Extensions') === isExtPage);
    const groups = {}, order = [];
    const doc = document.createElement('article');
    main.appendChild(doc);

    sections.forEach(sec => {
      const s = el('section', 'vui-section vui-prose');
      s.id = sec.id;
      s.innerHTML = '<h2>' + esc(sec.title) + '</h2>' + (sec.blurb ? '<p>' + sec.blurb + '</p>' : '');
      if (sec.render) {
        const custom = el('div', 'doc-tokens vui-bleed');
        custom.innerHTML = sec.render();
        s.appendChild(custom);
      }
      if (sec.play) s.appendChild(playgroundNode(sec));
      (sec.examples || []).forEach(ex => s.appendChild(exampleNode(ex, sec)));
      doc.appendChild(s);

      if (!groups[sec.group]) {
        groups[sec.group] = [];
        order.push(sec.group);
      }
      groups[sec.group].push(sec);
    });

    order.forEach(g => {
      const label = el('span', 'vui-label');
      label.textContent = g;
      nav.appendChild(label);
      groups[g].forEach(sec => {
        const a = document.createElement('a');
        a.href = '#' + sec.id;
        a.dataset.target = sec.id;
        a.textContent = sec.title;
        nav.appendChild(a);
      });
    });
  }

  function wireCopy() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('.doc-copy');
      if (!btn) return;
      const codeNode = btn.parentNode.querySelector('code');
      if (!codeNode) return;
      navigator.clipboard?.writeText(codeNode.textContent || '');
      const ic = btn.querySelector('.vui-icon');
      if (ic) {
        ic.textContent = 'check';
        setTimeout(() => (ic.textContent = 'content_copy'), 1200);
      }
    });
  }

  function wireSpy() {
    const links = [...document.querySelectorAll('.vui-sidebar nav a')];
    const map = {};
    links.forEach(l => (map[l.dataset.target] = l));
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            links.forEach(l => l.removeAttribute('data-active'));
            map[en.target.id]?.setAttribute('data-active', '');
          }
        });
      },
      {rootMargin: '-12% 0px -78% 0px', threshold: 0},
    );
    document.querySelectorAll('#doc-main section').forEach(s => io.observe(s));
  }

  function wireSearch() {
    const input = document.getElementById('doc-search-input');
    const results = document.getElementById('doc-search-results');
    if (!input || !results) return;
    const toolbar = input.closest('[role="toolbar"]');
    const isExtPage = document.body.dataset.docPage === 'extensions';
    const strip = html => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&[^;]+;/g, ' ');
    const items = SECTIONS.filter(sec => (sec.group === 'Extensions') === isExtPage).map(sec => ({
      id: sec.id,
      title: strip(sec.title).trim(),
      group: sec.group,
      hay: (sec.title + ' ' + sec.group + ' ' + strip(sec.blurb)).toLowerCase(),
    }));

    let matches = [], active = -1;
    const place = () => {
      if (!toolbar) return;
      const r = toolbar.getBoundingClientRect();
      results.style.insetInlineStart = r.left + 'px';
      results.style.inlineSize = r.width + 'px';
      results.style.insetBlockEnd = window.innerHeight - r.top + 8 + 'px';
    };
    const close = () => {
      results.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      active = -1;
    };
    const go = id => {
      close();
      input.value = '';
      input.blur();
      document.getElementById(id)?.scrollIntoView({behavior: 'smooth', block: 'start'});
    };
    const open = raw => {
      const q = raw.trim().toLowerCase();
      if (!q) return close();
      matches = items.filter(it => it.hay.includes(q)).slice(0, 8);
      results.innerHTML = matches.length
        ? matches
            .map(
              (m, i) =>
                '<li class="doc-search__opt" role="option" id="doc-search-opt-' + i + '" data-target="' + m.id + '">' +
                '<span class="doc-search__opt-title">' + esc(m.title) + '</span>' +
                '<span class="doc-search__opt-group">' + esc(m.group) + '</span></li>',
            )
            .join('')
        : '<li class="doc-search__empty">No matching section</li>';
      results.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      place();
    };
    input.addEventListener('input', () => open(input.value));
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
      else if (e.key === 'Enter' && matches.length) {
        e.preventDefault();
        go(matches[Math.max(0, active)].id);
      }
    });
    results.addEventListener('mousedown', e => {
      const opt = e.target.closest('.doc-search__opt');
      if (opt) {
        e.preventDefault();
        go(opt.dataset.target);
      }
    });
    document.addEventListener('click', e => {
      if (!results.hidden && !e.target.closest('.doc-search, #doc-search-results')) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const a = document.activeElement;
      if (a === input || (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable))) return;
      e.preventDefault();
      input.focus();
    });
  }

  function wireGeometry() {
    const btn = document.getElementById('geo-toggle');
    if (!btn) return;
    const label = btn.querySelector('.vui-from-s');
    const KEY = 'vui-geometry';
    const apply = clip => {
      document.body.classList.toggle('vui-clip', clip);
      btn.setAttribute('aria-pressed', String(clip));
      if (label) label.textContent = clip ? 'Clip' : 'Shape';
    };
    let saved;
    try { saved = localStorage.getItem(KEY); } catch {}
    apply(saved === 'clip');
    btn.addEventListener('click', () => {
      const clip = !document.body.classList.contains('vui-clip');
      apply(clip);
      try { localStorage.setItem(KEY, clip ? 'clip' : 'shape'); } catch {}
    });
  }

  function boot() {
    render();
    wireCopy();
    wireSpy();
    wireSearch();
    wireGeometry();
    window.vui?.init(document);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})();
