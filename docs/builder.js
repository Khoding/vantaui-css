/* ============================================================
   VantaUI docs: the Builder.

   A live playground: drag semantic blocks onto a real .vui canvas and the
   FRAMEWORK renders them (the canvas is plain DOM + dist CSS, nothing
   simulated). Select anything to tune it with the same helper words the
   compatibility catalog documents; export copy-ready HTML.

   "It only lets you do what's actually possible" is enforced three ways:
     1. Helper toggles come from docs/compat-data.js and respect its mutex
        sets (the "a ↔ b" conflicts + the always-exclusive tone/size/depth
        kinds): enabling one word removes its rivals, they can never stack.
     2. Structurally impossible drops (anything into a <button>/<a>/<label>,
        a second <main> in the frame) are refused with a visible reason.
     3. Everything else is watched by the dev linter (vantaui-css/lint): it
        stamps data-vui-lint on offenders, the dev CSS overlay paints them
        in-canvas, and the Problems panel lists them (click to select).
   ============================================================ */
import { COMPONENTS, KINDS } from './compat-data.js';
import { lint as vuiLint, clear as vuiLintClear } from './js/vantaui-lint.js';

(function () {
  'use strict';

  /* The canvas is a same-origin <iframe>: a real document with its own viewport,
     so the framework's position:fixed docks and width media queries render as
     they would on a consumer's page. `canvas` (the #canvas root), `frameDoc`
     and `frameWin` are filled once the frame loads (onFrameLoad); everything
     that touches canvas content runs after that. Nodes destined for the canvas
     are created with fel()/frameDoc so they belong to the frame document. */
  var frame = null, frameDoc = null, frameWin = null, canvas = null;

  /* Injected into the frame: core + add-ons + dev overlay + the in-canvas cues,
     plus vantaui.js itself so the preview is genuinely live (tabs switch,
     dropdowns/drawers/tooltips behave). vantaui.js auto-inits on the frame
     document, so its DELEGATED behaviours (drawers, menus, tooltips) cover the
     canvas for the whole session; the PER-ELEMENT ones (tabs, toolbar roving)
     are re-run on each edit by initFrameBehaviors(). Relative hrefs resolve
     against this page's base URL (the docs/ folder). */
  var FRAME_SRCDOC =
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=block">' +
    '<link rel="stylesheet" href="dist/vantaui.min.css">' +
    '<link rel="stylesheet" href="dist/ext/stats.min.css">' +
    '<link rel="stylesheet" href="dist/ext/prose.min.css">' +
    '<link rel="stylesheet" href="dist/ext/dev.min.css">' +
    '<link rel="stylesheet" href="builder-frame.css">' +
    '</head><body><div id="canvas" class="vui builder-canvas" aria-label="Your page"></div>' +
    '<script type="module" src="js/vantaui.js"><\/script></body></html>';

  var CMP = {};
  COMPONENTS.forEach(function (c) { CMP[c.id] = c; });

  /* ============================================================
     Palette blocks. Each is real, minimal framework markup; `cmp` links it
     to its compatibility-catalog entry (helpers, knobs, conflicts, docs).
     `slot: true` marks app-frame landmarks that only make sense as direct
     children of the canvas. __ID__/__NAME__ are made unique per insert.
     ============================================================ */
  var BLOCKS = [
    /* ---- App frame ---- */
    { id: 'main', cmp: 'appshell', cat: 'App frame', name: 'Main stage', icon: 'space_dashboard', slot: true,
      html: '<main><h1>Command Center</h1><p>Operational overview · night cycle 02:14</p></main>' },
    { id: 'headerbar', cmp: 'header', cat: 'App frame', name: 'Header bar', icon: 'web_asset', slot: true,
      html: '<header><a href="#">VANTA<b>UI</b></a><nav><a aria-current="page">Overview</a><a>Units</a><a>Cases</a></nav><menu><span class="badge green dot">Online</span></menu></header>' },
    { id: 'rail', cmp: 'navigation', cat: 'App frame', name: 'Side rail', icon: 'dock_to_right', slot: true,
      html: '<nav class="left" aria-label="Rail"><a class="active"><i>space_dashboard</i>Ops</a><a><i>folder</i>Files</a><a><i>handyman</i>Tools</a><span class="max"></span><a><i>settings</i>Setup</a></nav>' },
    { id: 'drawer', cmp: 'drawer', cat: 'App frame', name: 'Drawer sidebar', icon: 'side_navigation', slot: true,
      html: '<aside class="drawer"><header><span>VANTA<b>UI</b></span></header><nav><span class="label">Telemetry</span><a class="active"><i>space_dashboard</i>Overview</a><a><i>radar</i>Scan</a><span class="label">System</span><a><i>settings</i>Setup</a></nav></aside>' },
    { id: 'footerbar', cmp: 'footer', cat: 'App frame', name: 'Footer', icon: 'call_to_action', slot: true,
      html: '<footer><a href="#">VANTA<b>UI</b></a><nav><a>Docs</a><a>Status</a></nav><small>© 2091 KHODTECH</small></footer>' },

    /* ---- Layout ---- */
    { id: 'container', cmp: 'container', cat: 'Layout', name: 'Container', icon: 'crop_free',
      html: '<div class="vui-container"></div>' },
    { id: 'section', cmp: 'section', cat: 'Layout', name: 'Section', icon: 'segment',
      html: '<section><h2>Sector</h2><p class="blurb">A titled zone: hairline divider, generous rhythm.</p></section>' },
    { id: 'row', cmp: 'flex', cat: 'Layout', name: 'Row', icon: 'view_week', html: '<div class="vui-row"></div>' },
    { id: 'stack', cmp: 'flex', cat: 'Layout', name: 'Stack', icon: 'view_agenda', html: '<div class="vui-stack"></div>' },
    { id: 'cluster', cmp: 'flex', cat: 'Layout', name: 'Cluster', icon: 'apps', html: '<div class="vui-cluster"></div>' },
    { id: 'autogrid', cmp: 'autogrid', cat: 'Layout', name: 'Auto grid', icon: 'grid_view',
      html: '<div class="vui-autogrid" style="--vui-min: 12rem"></div>' },
    { id: 'grid', cmp: 'grid', cat: 'Layout', name: 'Grid 6/6', icon: 'window',
      html: '<div class="vui-grid"><div class="vui-s12 vui-m6"></div><div class="vui-s12 vui-m6"></div></div>' },
    { id: 'divider', cmp: 'divider', cat: 'Layout', name: 'Divider', icon: 'horizontal_rule',
      html: '<div class="divider" data-label="SECTOR"></div>' },

    /* ---- Content ---- */
    { id: 'heading', cat: 'Content', name: 'Heading', icon: 'title', html: '<h2>Heading</h2>' },
    { id: 'text', cat: 'Content', name: 'Paragraph', icon: 'notes',
      html: '<p>Write proper HTML, get a tactical UI. Double-click any text to edit it.</p>' },
    { id: 'list', cat: 'Content', name: 'List', icon: 'format_list_bulleted',
      html: '<ul><li>Perimeter secured</li><li>Uplink nominal</li><li>Batcomputer online</li></ul>' },
    { id: 'code', cat: 'Content', name: 'Code block', icon: 'code_blocks',
      html: '<pre><code>npm install vantaui-css</code></pre>' },
    { id: 'icon', cat: 'Content', name: 'Icon', icon: 'bolt', html: '<i>bolt</i>' },
    { id: 'prose', cmp: 'prose', cat: 'Content', name: 'Prose article', icon: 'article',
      html: '<article class="vui-prose"><h2>Field report</h2><p>Long-form copy sits in a readable measure; images and quotes bleed wider.</p><blockquote>The night is darkest just before the dawn.</blockquote><p>Double-click to edit this text.</p></article>' },

    /* ---- Data ---- */
    { id: 'panel', cmp: 'panel', cat: 'Data', name: 'Panel', icon: 'dashboard',
      html: '<article class="vui-panel"><header><h4>Sector status</h4><small>PNL-01</small></header><p>A chamfered plate. Drop more blocks inside it.</p></article>' },
    { id: 'table', cmp: 'table', cat: 'Data', name: 'Table', icon: 'table',
      html: '<div class="scroll"><table><thead><tr><th>Unit</th><th>Status</th><th data-num>Integrity</th></tr></thead><tbody><tr><td>Raven-1</td><td>Online</td><td data-num>98</td></tr><tr class="amber"><td>Raven-2</td><td>Contested</td><td data-num>61</td></tr><tr><td>Raven-3</td><td>Secure</td><td data-num>87</td></tr></tbody></table></div>' },
    { id: 'dl', cmp: 'lists', cat: 'Data', name: 'Description list', icon: 'data_object',
      html: '<dl><dt>Callsign</dt><dd>RAVEN-1</dd><dt>Sector</dt><dd>NE-04</dd><dt>Uplink</dt><dd>42 ms</dd></dl>' },
    { id: 'badge', cmp: 'badge', cat: 'Data', name: 'Badge', icon: 'sell',
      html: '<span class="badge cyan">Signal</span>' },
    { id: 'avatar', cmp: 'avatar', cat: 'Data', name: 'Avatar', icon: 'account_circle',
      html: '<span class="avatar online">VU</span>' },
    { id: 'kv', cmp: 'kv', cat: 'Data', name: 'Key/value row', icon: 'sort',
      html: '<div class="kv"><span>Uplink</span><span>42 ms</span></div>' },
    { id: 'stat', cmp: 'stat', cat: 'Data', name: 'Big stat', icon: 'timer_10_select',
      html: '<div class="stat signal"><b>98.6</b><span>Integrity</span></div>' },
    { id: 'timeline', cmp: 'timeline', cat: 'Data', name: 'Timeline', icon: 'timeline',
      html: '<ol class="timeline"><li><time>02:18</time>Perimeter breach contained.</li><li class="amber"><time>02:14</time>Motion on the east wing.</li><li><time>02:02</time>Patrol cycle started.</li></ol>' },
    { id: 'stepper', cmp: 'stepper', cat: 'Data', name: 'Stepper', icon: 'steppers',
      html: '<ol class="stepper"><li class="done">Brief</li><li aria-current="step">Infiltrate</li><li>Extract</li></ol>' },
    { id: 'tree', cmp: 'tree', cat: 'Data', name: 'Tree', icon: 'account_tree',
      html: '<ul class="tree"><li><details open><summary><i>folder</i>evidence</summary><ul><li><a href="#"><i>draft</i>report.txt</a></li><li><a class="active" href="#"><i>image</i>scan-04.png</a></li></ul></details></li><li><a href="#"><i>draft</i>readme.md</a></li></ul>' },
    { id: 'carousel', cmp: 'carousel', cat: 'Data', name: 'Carousel', icon: 'view_carousel',
      html: '<div class="carousel"><article class="vui-panel"><h4>Slide 1</h4><p>Swipe or use the arrows.</p></article><article class="vui-panel"><h4>Slide 2</h4><p>Scroll-snap filmstrip.</p></article><article class="vui-panel"><h4>Slide 3</h4><p>No JS needed.</p></article></div>' },
    { id: 'rating', cmp: 'rating', cat: 'Data', name: 'Rating', icon: 'star',
      html: '<fieldset class="rating"><legend>Threat level</legend><label><i>star</i></label><input type="radio" name="__NAME__" value="1" aria-label="1 of 5"><label><i>star</i></label><input type="radio" name="__NAME__" value="2" aria-label="2 of 5"><label><i>star</i></label><input type="radio" name="__NAME__" value="3" aria-label="3 of 5" checked><label><i>star</i></label><input type="radio" name="__NAME__" value="4" aria-label="4 of 5"><label><i>star</i></label><input type="radio" name="__NAME__" value="5" aria-label="5 of 5"></fieldset>' },
    { id: 'segmented', cmp: 'segmented', cat: 'Data', name: 'Segmented', icon: 'tune',
      html: '<div class="segmented"><label><input type="radio" name="__NAME__" checked>Map</label><label><input type="radio" name="__NAME__">Feed</label><label><input type="radio" name="__NAME__">Log</label></div>' },

    /* ---- Forms ---- */
    { id: 'form', cmp: 'forms', cat: 'Forms', name: 'Form', icon: 'list_alt', html: '<form class="vui-stack"></form>' },
    { id: 'field', cmp: 'forms', cat: 'Forms', name: 'Text field', icon: 'text_fields',
      html: '<label><span>CALLSIGN</span><input placeholder="e.g. RAVEN-1"><small>Uppercase designators only.</small></label>' },
    { id: 'textarea', cmp: 'forms', cat: 'Forms', name: 'Textarea', icon: 'subject',
      html: '<label><span>DEBRIEF</span><textarea placeholder="What happened out there…"></textarea></label>' },
    { id: 'select', cmp: 'forms', cat: 'Forms', name: 'Select', icon: 'arrow_drop_down_circle',
      html: '<label><span>SECTOR</span><select><option>NE-04</option><option>SW-11</option><option>Docks</option></select></label>' },
    { id: 'checkbox', cmp: 'forms', cat: 'Forms', name: 'Checkbox', icon: 'check_box',
      html: '<label><input type="checkbox" checked> Silent alarms</label>' },
    { id: 'switch', cmp: 'forms', cat: 'Forms', name: 'Switch', icon: 'toggle_on',
      html: '<label><input type="checkbox" role="switch" checked> Detective mode</label>' },
    { id: 'range', cmp: 'forms', cat: 'Forms', name: 'Range', icon: 'sliders',
      html: '<label><span>SIGNAL GAIN</span><input type="range" min="0" max="100" value="60"></label>' },
    { id: 'button', cmp: 'button', cat: 'Forms', name: 'Button', icon: 'buttons_alt',
      html: '<button>Engage</button>' },
    { id: 'submit', cmp: 'button', cat: 'Forms', name: 'Submit (CTA)', icon: 'rocket_launch',
      html: '<button type="submit">Deploy</button>' },
    { id: 'iconbtn', cmp: 'button', cat: 'Forms', name: 'Icon button', icon: 'smart_button',
      html: '<button class="icon" aria-label="Search"><i>search</i></button>' },
    { id: 'group', cmp: 'button', cat: 'Forms', name: 'Button group', icon: 'library_add',
      html: '<menu class="group"><button type="submit">Deploy</button><button>Hold</button><button class="ghost">Abort</button></menu>' },

    /* ---- Feedback ---- */
    { id: 'alert', cmp: 'alert', cat: 'Feedback', name: 'Alert', icon: 'campaign',
      html: '<div role="status"><strong>Signal</strong> Uplink nominal. All stations reporting.</div>' },
    { id: 'toast', cmp: 'toast', cat: 'Feedback', name: 'Toast (static)', icon: 'breakfast_dining',
      html: '<div class="toast secure"><div><strong>Comms</strong>Uplink restored.</div></div>' },
    { id: 'meter', cmp: 'meter', cat: 'Feedback', name: 'Meter', icon: 'speed',
      html: '<div class="meter" style="--value: 72"><span>Power</span><b></b></div>' },
    { id: 'gauge', cmp: 'gauge', cat: 'Feedback', name: 'Gauge', icon: 'data_usage',
      html: '<div class="gauge" style="--value: 87"><b></b><small>%</small><span>Integrity</span></div>' },
    { id: 'progress', cmp: 'meter', cat: 'Feedback', name: 'Progress', icon: 'sliders',
      html: '<progress max="100" value="64"></progress>' },
    { id: 'spinner', cmp: 'spinner', cat: 'Feedback', name: 'Spinner', icon: 'progress_activity',
      html: '<span class="spinner" role="status" aria-label="Working">Scanning</span>' },
    { id: 'skeleton', cmp: 'skeleton', cat: 'Feedback', name: 'Skeleton', icon: 'blur_linear',
      html: '<div class="vui-stack"><span class="skeleton text"></span><span class="skeleton text"></span><span class="skeleton text last"></span></div>' },
    { id: 'empty', cmp: 'empty-state', cat: 'Feedback', name: 'Empty state', icon: 'inbox',
      html: '<div class="empty"><i>radar</i><h4>No contacts</h4><p>The sector scan came back clean.</p></div>' },

    /* ---- Navigation ---- */
    { id: 'breadcrumb', cmp: 'breadcrumb', cat: 'Navigation', name: 'Breadcrumb', icon: 'chevron_right',
      html: '<nav aria-label="Breadcrumb"><ol><li><a href="#">Ops</a></li><li><a href="#">Sectors</a></li><li aria-current="page">NE-04</li></ol></nav>' },
    { id: 'tabs', cmp: 'tabs', cat: 'Navigation', name: 'Tabs', icon: 'tab',
      html: '<div><div role="tablist"><button role="tab" aria-selected="true" aria-controls="__ID__-a">Feed</button><button role="tab" aria-selected="false" aria-controls="__ID__-b">Log <small>12</small></button></div><div role="tabpanel" id="__ID__-a"><p>Live feed panel.</p></div><div role="tabpanel" id="__ID__-b" hidden><p>Log panel.</p></div></div>' },
    { id: 'pagination', cmp: 'pagination', cat: 'Navigation', name: 'Pagination', icon: 'more_horiz',
      html: '<nav class="pagination" aria-label="Pages"><ul><li><a href="#" aria-label="Previous"><i>chevron_left</i></a></li><li><a href="#" aria-current="page">1</a></li><li><a href="#">2</a></li><li><span>…</span></li><li><a href="#">9</a></li><li><a href="#" aria-label="Next"><i>chevron_right</i></a></li></ul></nav>' },
    { id: 'dropdown', cmp: 'menu', cat: 'Navigation', name: 'Dropdown', icon: 'menu_open',
      html: '<details class="dropdown"><summary>Actions <i>expand_more</i></summary><menu><span class="label">Case</span><button><i>visibility</i>Inspect</button><button><i>share</i>Share</button><hr><button class="danger"><i>delete</i>Purge</button></menu></details>' },
    { id: 'toolbar', cmp: 'toolbar', cat: 'Navigation', name: 'Toolbar', icon: 'handyman',
      html: '<div role="toolbar" aria-label="Case tools"><button class="icon" aria-label="Scan"><i>radar</i></button><button class="icon" aria-label="Tag"><i>sell</i></button><hr><span>EVIDENCE</span><span class="max"></span><button class="icon" aria-label="Purge"><i>delete</i></button></div>' },

    /* ---- Extensions (vantaui-css/stats) ---- */
    { id: 'stat-card', cmp: 'stat-card', cat: 'Extensions', name: 'Stat card', icon: 'analytics',
      html: '<div class="vui-stat-card"><small class="vui-stat-label">Notes today</small><strong class="vui-stat-value">1,284</strong><span class="vui-stat-sub">+12 vs. yesterday</span></div>' },
    { id: 'bars', cmp: 'bars', cat: 'Extensions', name: 'Bar chart', icon: 'bar_chart',
      html: '<div class="vui-bars" style="--vui-bars-height: 140px"><div class="vui-bar" style="--v: .55"><b class="vui-bar-value">55</b><i class="vui-bar-fill"></i><small class="vui-bar-label">Mon</small></div><div class="vui-bar" style="--v: .82"><b class="vui-bar-value">82</b><i class="vui-bar-fill"></i><small class="vui-bar-label">Tue</small></div><div class="vui-bar" style="--v: 1"><b class="vui-bar-value">100</b><i class="vui-bar-fill"></i><small class="vui-bar-label">Wed</small></div><div class="vui-bar" style="--v: .38"><b class="vui-bar-value">38</b><i class="vui-bar-fill"></i><small class="vui-bar-label">Thu</small></div><div class="vui-bar" style="--v: .64"><b class="vui-bar-value">64</b><i class="vui-bar-fill"></i><small class="vui-bar-label">Fri</small></div></div>' },
    { id: 'leaderboard', cmp: 'leaderboard', cat: 'Extensions', name: 'Leaderboard', icon: 'social_leaderboard',
      html: '<ol class="vui-leaderboard"><li class="vui-board-row"><span class="vui-board-rank top">1</span><div class="vui-board-main"><div class="vui-board-head"><a class="vui-board-name" href="#">Gordon</a><span class="vui-board-count">128</span></div><div class="vui-board-bar" style="--v: 1"></div></div></li><li class="vui-board-row"><span class="vui-board-rank">2</span><div class="vui-board-main"><div class="vui-board-head"><a class="vui-board-name" href="#">Montoya</a><span class="vui-board-count">96</span></div><div class="vui-board-bar" style="--v: .75"></div></div></li><li class="vui-board-row"><span class="vui-board-rank">3</span><div class="vui-board-main"><div class="vui-board-head"><a class="vui-board-name" href="#">Bullock</a><span class="vui-board-count">54</span></div><div class="vui-board-bar" style="--v: .42"></div></div></li></ol>' },
    { id: 'heatmap', cmp: 'heatmap', cat: 'Extensions', name: 'Heatmap', icon: 'calendar_view_month',
      html: '<div class="vui-heatmap">' + (function () {
        var cells = '';
        for (var i = 0; i < 56; i++) cells += '<i style="--level: ' + (i * 7 % 5) + '"></i>';
        return cells;
      })() + '</div>' },
    { id: 'sparkline', cmp: 'sparkline', cat: 'Extensions', name: 'Sparkline', icon: 'show_chart',
      html: '<svg class="vui-sparkline" viewBox="0 0 100 28" preserveAspectRatio="none" style="block-size: 28px"><polyline class="vui-spark-area" points="0,28 0,18 20,10 40,14 60,4 80,9 100,6 100,28"></polyline><polyline class="vui-spark-line" points="0,18 20,10 40,14 60,4 80,9 100,6"></polyline></svg>' },
    { id: 'donut', cmp: 'donut', cat: 'Extensions', name: 'Donut', icon: 'donut_large',
      html: '<div class="vui-donut-figure"><div class="vui-donut" style="--vui-donut: var(--cyan-400) 0 55%, var(--amber-500) 0 80%, var(--green-500) 0 100%"></div><span class="vui-donut-center">55%</span></div>' },
    { id: 'delta', cmp: 'delta', cat: 'Extensions', name: 'Delta', icon: 'trending_up',
      html: '<span class="vui-delta up">+12.4%</span>' },
    { id: 'legend', cmp: 'legend', cat: 'Extensions', name: 'Legend', icon: 'format_color_fill',
      html: '<ul class="vui-legend"><li class="cyan">Notes</li><li class="amber">Edits</li><li class="green">Replies</li></ul>' },
  ];
  var BLOCK = {};
  BLOCKS.forEach(function (b) { BLOCK[b.id] = b; });

  /* Containers a block may be dropped into (besides the canvas root)… */
  var CONTAINERS = 'main, section, article, div, form, menu, nav, header, footer, aside, fieldset, li, figure';
  /* …minus the widgets whose insides are their own API, not a drop zone. */
  var LEAF = '.vui-donut, .vui-donut-figure, .vui-heatmap, .vui-bars, .vui-bar, .divider, .meter, .gauge, .spinner, .skeleton, .toast, .kv, .stat, .segmented, [role="toolbar"], .toolbar, details.dropdown';
  var INTERACTIVE = 'a, button, summary, label, input, select, textarea';

  var uid = 0;
  function uniquify(html) {
    uid++;
    return html.replaceAll('__ID__', 'vb' + uid).replaceAll('__NAME__', 'vbn' + uid);
  }

  function el(tag, cls, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }

  /* Same as el(), but the node belongs to the frame document (for anything
     inserted into the canvas). */
  function fel(tag, cls, html) {
    var node = frameDoc.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* Minimal HTML syntax highlighter (same .tk-* palette as the gallery's,
     defined in docs-chrome.css). textContent stays the plain source. */
  function tk(cls, text) { return '<span class="tk-' + cls + '">' + esc(text) + '</span>'; }
  function hlAttrs(s) {
    return s.replace(/([\w-]+)(?:(=)("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g, function (_, name, eq, val) {
      var o = tk('attr', name);
      if (eq) o += tk('pun', '=');
      if (val) o += tk('str', val);
      return o;
    });
  }
  function hlHTML(code) {
    var re = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^<>])*?)(\/?>)/g;
    var out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      last = re.lastIndex;
      if (m[1]) out += tk('com', m[1]);
      else out += tk('pun', m[2]) + tk('tag', m[3]) + hlAttrs(m[4]) + tk('pun', m[5]);
    }
    return out + esc(code.slice(last));
  }

  /* ============================================================
     Refusals: the visible "that's not possible" feedback.
     ============================================================ */
  var toastTimer = null;
  function refuse(message) {
    var t = document.querySelector('.builder-toast') || document.body.appendChild(el('div', 'builder-toast'));
    t.textContent = '✕ ' + message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 3200);
  }

  /* A drop/insert is structurally impossible when… */
  function dropProblem(container, block) {
    var inInteractive = container !== canvas && container.closest(INTERACTIVE);
    if (inInteractive) return 'Nothing can nest inside a <' + inInteractive.tagName.toLowerCase() + '>: interactive elements don’t take blocks.';
    if (block.slot) {
      if (container !== canvas) return block.name + ' is an app-frame landmark: it goes directly on the canvas.';
      var tag = { main: 'main', headerbar: 'header', footerbar: 'footer' }[block.id];
      if (tag && canvas.querySelector(':scope > ' + tag)) return 'The frame already has a <' + tag + '>.';
    }
    return null;
  }

  /* Resolve where an insert should land when the user clicks a palette item. */
  function targetContainer(block) {
    if (block.slot) return canvas;
    var t = selected && containerFor(selected);
    if (t) return t;
    return canvas.querySelector(':scope > main') || canvas;
  }

  /* The nearest element (self-first) that accepts children. */
  function containerFor(node) {
    var cur = node;
    while (cur && cur !== canvas) {
      if (cur.matches(CONTAINERS) && !cur.matches(LEAF) && !cur.closest(LEAF)) return cur;
      cur = cur.parentElement;
    }
    return canvas;
  }

  function insertBlock(blockId, container, before) {
    var block = BLOCK[blockId];
    if (!block) return;
    container = container || targetContainer(block);
    var problem = dropProblem(container, block);
    if (problem) { refuse(problem); return; }
    var tpl = frameDoc.createElement('template');
    tpl.innerHTML = uniquify(block.html);
    var root = tpl.content.firstElementChild;
    root.setAttribute('data-b', block.id);
    container.insertBefore(root, before || null);
    select(root);
    commit();
  }

  /* ============================================================
     Selection
     ============================================================ */
  var selected = null;

  function select(node) {
    canvas.querySelectorAll('[data-bsel]').forEach(function (n) { n.removeAttribute('data-bsel'); });
    selected = node && node !== canvas ? node : null;
    if (selected) selected.setAttribute('data-bsel', '');
    renderInspector();
    markTreeSelection();
  }

  /* All canvas pointer + keyboard listeners bind here, once the frame document
     exists (called from onFrameLoad). Keydown binds to BOTH documents: key
     events land in whichever document holds focus, and the user is usually
     focused inside the frame. */
  function wireCanvas() {
    canvas.addEventListener('click', function (e) {
      var t = e.target.closest('#canvas *');
      // keep <summary>/<input> interactive for previewing; block navigation/submit
      if (e.target.closest('a, button')) e.preventDefault();
      select(t);
    });

    canvas.addEventListener('mouseover', function (e) {
      canvas.querySelectorAll('[data-bhover]').forEach(function (n) { n.removeAttribute('data-bhover'); });
      var t = e.target.closest('#canvas *');
      if (t && !t.hasAttribute('data-bsel')) t.setAttribute('data-bhover', '');
    });
    canvas.addEventListener('mouseleave', function () {
      canvas.querySelectorAll('[data-bhover]').forEach(function (n) { n.removeAttribute('data-bhover'); });
    });

    /* ---- Inline text editing ---- */
    canvas.addEventListener('dblclick', function (e) {
      var t = e.target.closest('#canvas *');
      if (!t) return;
      e.preventDefault();
      t.setAttribute('contenteditable', 'true');
      t.draggable = false; // let the caret select text instead of starting a drag
      t.focus();
      var end = function () {
        t.removeAttribute('contenteditable');
        t.draggable = t.hasAttribute('data-b');
        t.removeEventListener('blur', end);
        commit();
      };
      t.addEventListener('blur', end);
    });

    document.addEventListener('keydown', onKeydown);
    frameDoc.addEventListener('keydown', onKeydown);

    wireCanvasDnd();
  }

  function onKeydown(e) {
    if (e.target.isContentEditable || /^(input|textarea|select)$/i.test(e.target.tagName)) {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.key === 'Delete' && selected) { removeSelected(); }
    if (e.key === 'Escape') select(null);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  }

  function removeSelected() {
    if (!selected) return;
    var parent = selected.parentElement;
    selected.remove();
    select(parent === canvas ? null : parent);
    commit();
  }

  /* ============================================================
     Drag & drop
     ============================================================ */
  var dropline = null;     // a frame-owned insertion marker, created in wireCanvasDnd
  var dragBlockId = null;  // a palette block being inserted, or…
  var dragNode = null;     // …an existing canvas element being reparented.

  function clearDropCues() {
    if (dropline) dropline.remove();
    canvas.querySelectorAll('[data-bdrop]').forEach(function (n) { n.removeAttribute('data-bdrop'); });
  }

  /* Every block root is draggable, so existing elements can be moved into
     other elements, not just reordered. Called after any structural change. */
  function markDraggable() {
    canvas.querySelectorAll('[data-b]').forEach(function (n) {
      if (n.getAttribute('contenteditable') !== 'true') n.draggable = true;
    });
  }

  /* ---- Live framework behaviours in the frame ----
     The frame runs its own vantaui.js. Its delegated behaviours (drawers,
     menus, tooltips) were bound once at the frame's auto-init and cover the
     canvas by event bubbling; carousels stay native (Chrome draws CSS controls,
     no DOM to inject). Only the per-element behaviours need re-running when
     blocks are added: tabs() and toolbars() are guarded, so this is idempotent.
     They stamp data-vui-*-ready + roving tabindex on the nodes they touch. */
  function initFrameBehaviors() {
    var v = frameWin && frameWin.vui;
    if (!v) return;
    v.tabs(canvas);
    v.toolbars(canvas);
  }

  /* Those stamps are runtime state, not authored markup. Strip them wherever the
     DOM round-trips through innerHTML / cloneNode (so re-init re-wires a fresh
     copy instead of skipping a guarded-but-listener-less node) and from
     exported / persisted HTML (so it stays clean). */
  var RUNTIME_ATTRS = ['data-vui-tabs-ready', 'data-vui-toolbar-ready', 'tabindex'];

  function stripRuntime(scope, includeSelf) {
    var nodes = Array.prototype.slice.call(scope.querySelectorAll('*'));
    if (includeSelf) nodes.push(scope);
    nodes.forEach(function (n) {
      RUNTIME_ATTRS.forEach(function (a) { n.removeAttribute(a); });
    });
  }

  /* Canvas drag & drop. A move drag (an existing block) starts and lands inside
     the frame; a palette insert starts in this document and crosses the
     same-origin frame boundary, so these listeners live on the frame document.
     Pointer Y and child rects are both frame-viewport coordinates, so the
     dropline math stays consistent. The palette-drop path is a convenience:
     clicking a palette item and dragging rows in the HTML tree both work too. */
  function wireCanvasDnd() {
    dropline = fel('div', 'builder-dropline');

    /* An existing element starts a move drag (palette items start an insert). */
    canvas.addEventListener('dragstart', function (e) {
      var n = e.target.closest('[data-b]');
      if (!n || n.getAttribute('contenteditable') === 'true') return;
      dragNode = n;
      dragBlockId = null;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', n.getAttribute('data-b') || '');
      e.stopPropagation();
    });
    canvas.addEventListener('dragend', function () { dragNode = null; clearDropCues(); });

    canvas.addEventListener('dragover', function (e) {
      if (!dragBlockId && !dragNode) return;
      e.preventDefault();
      var moving = !!dragNode;
      e.dataTransfer.dropEffect = moving ? 'move' : 'copy';
      var slot = dragBlockId ? BLOCK[dragBlockId].slot
        : (BLOCK[dragNode.getAttribute('data-b')] || {}).slot;
      var container = slot ? canvas : containerFor(e.target.closest('#canvas *') || canvas);
      clearDropCues();
      // A node can never land inside itself or its own subtree.
      if (moving && (container === dragNode || dragNode.contains(container))) return;
      if (container !== canvas) container.setAttribute('data-bdrop', '');
      // position the dropline between the container's children by pointer Y
      var kids = Array.prototype.filter.call(container.children, function (k) {
        return k !== dropline && k !== dragNode;
      });
      var beforeNode = null;
      for (var i = 0; i < kids.length; i++) {
        var r = kids[i].getBoundingClientRect();
        if (e.clientY < r.top + r.height / 2) { beforeNode = kids[i]; break; }
      }
      container.insertBefore(dropline, beforeNode);
    });

    canvas.addEventListener('drop', function (e) {
      if (!dragBlockId && !dragNode) return;
      e.preventDefault();
      if (!dropline.parentElement) { clearDropCues(); dragNode = null; dragBlockId = null; return; }
      var container = dropline.parentElement;
      var before = dropline.nextElementSibling;
      clearDropCues();
      if (dragNode) moveNode(dragNode, container, before);
      else insertBlock(dragBlockId, container, before);
      dragNode = null;
      dragBlockId = null;
    });

    canvas.addEventListener('dragleave', function (e) {
      if (e.target === canvas && !canvas.contains(e.relatedTarget)) clearDropCues();
    });
  }

  /* Reparent (or reorder) an existing element. Same "only what's possible"
     rules as a fresh insert: no interactive parents, landmarks stay at root. */
  function moveProblem(container, node) {
    var inInteractive = container !== canvas && container.closest(INTERACTIVE);
    if (inInteractive) return 'Nothing can nest inside a <' + inInteractive.tagName.toLowerCase() + '>: interactive elements don’t take blocks.';
    var b = BLOCK[node.getAttribute('data-b')];
    if (b && b.slot && container !== canvas) return b.name + ' is an app-frame landmark: it stays on the canvas root.';
    return null;
  }

  function moveNode(node, container, before) {
    container = container || canvas;
    if (container === node || node.contains(container)) { refuse('An element can’t go inside itself.'); return; }
    var problem = moveProblem(container, node);
    if (problem) { refuse(problem); return; }
    if (before === node) before = node.nextElementSibling;
    container.insertBefore(node, before || null);
    select(node);
    commit();
  }

  /* ============================================================
     Palette
     ============================================================ */
  function renderPalette() {
    var host = document.getElementById('palette');
    var cats = [];
    BLOCKS.forEach(function (b) { if (cats.indexOf(b.cat) === -1) cats.push(b.cat); });
    cats.forEach(function (cat) {
      var group = el('div', 'palette-group');
      group.appendChild(el('span', 'label', esc(cat)));
      var items = el('div', 'palette-items');
      BLOCKS.filter(function (b) { return b.cat === cat; }).forEach(function (b) {
        var item = el('button', 'palette-item');
        item.type = 'button';
        item.draggable = true;
        item.innerHTML = '<i>' + b.icon + '</i>' + esc(b.name);
        item.title = 'Click to insert' + (b.slot ? ' (frame landmark)' : ' into the selection');
        item.addEventListener('click', function () { insertBlock(b.id); });
        item.addEventListener('dragstart', function (e) {
          dragBlockId = b.id;
          e.dataTransfer.setData('text/plain', b.id);
          e.dataTransfer.effectAllowed = 'copy';
        });
        item.addEventListener('dragend', function () { dragBlockId = null; clearDropCues(); });
        items.appendChild(item);
      });
      group.appendChild(items);
      host.appendChild(group);
    });
  }

  /* ============================================================
     Inspector: the catalog-driven "only what's possible" editor
     ============================================================ */

  /* Mutually-exclusive word sets for a component: its "a ↔ b" conflicts plus
     the kinds the catalog defines as exclusive (tone / size / depth). */
  function mutexSets(cmp) {
    var sets = [];
    (cmp.conflicts || []).forEach(function (c) {
      if (c.indexOf('↔') === -1) return;
      var words = c.split('↔').map(function (s) { return s.trim(); }).filter(function (w) { return /^[\w-]+$/.test(w); });
      if (words.length >= 2) sets.push(words);
    });
    ['tone', 'size', 'depth'].forEach(function (kind) {
      var words = (cmp.helpers || []).filter(function (h) { return h.kind === kind && h.word.indexOf('=') === -1; })
        .map(function (h) { return h.word; });
      if (words.length >= 2) sets.push(words);
    });
    return sets;
  }

  function toggleHelper(root, cmp, h) {
    if (h.word.indexOf('=') !== -1) {
      // attribute helper, e.g. aria-current="page"
      var m = h.word.match(/^([\w-]+)="([^"]*)"$/);
      if (!m) return;
      if (root.getAttribute(m[1]) === m[2]) root.removeAttribute(m[1]);
      else root.setAttribute(m[1], m[2]);
    } else if (root.classList.contains(h.word)) {
      root.classList.remove(h.word);
    } else {
      // the possible-only rule: enabling a word evicts its rivals first
      mutexSets(cmp).forEach(function (set) {
        if (set.indexOf(h.word) === -1) return;
        set.forEach(function (w) { if (w !== h.word) root.classList.remove(w); });
      });
      root.classList.add(h.word);
    }
    commit();
  }

  function helperOn(root, h) {
    if (h.word.indexOf('=') !== -1) {
      var m = h.word.match(/^([\w-]+)="([^"]*)"$/);
      return m ? root.getAttribute(m[1]) === m[2] : false;
    }
    return root.classList.contains(h.word);
  }

  function renderInspector() {
    var host = document.getElementById('inspector');
    host.innerHTML = '';
    if (!selected) {
      host.appendChild(el('span', 'label', 'Inspector'));
      host.appendChild(el('p', 'insp-empty', 'Select anything on the canvas to tune it. Double-click text to edit it. Delete removes the selection.'));
      return;
    }

    var root = selected.closest('[data-b]') || selected;
    var block = BLOCK[root.getAttribute('data-b')] || null;
    var cmp = block && block.cmp ? CMP[block.cmp] : null;

    /* ---- Selected element ---- */
    var title = el('div', 'insp-title');
    title.appendChild(el('span', 'label', 'Selected'));
    title.appendChild(el('code', null, esc('<' + selected.tagName.toLowerCase() + '>')));
    host.appendChild(title);

    var actions = el('div', 'insp-actions');
    [
      ['north_west', 'Select parent', function () { var p = selected.parentElement; if (p && p !== canvas) select(p); }],
      ['arrow_upward', 'Move up', function () { var s = selected.previousElementSibling; if (s) { selected.parentElement.insertBefore(selected, s); commit(); } }],
      ['arrow_downward', 'Move down', function () { var s = selected.nextElementSibling; if (s) { selected.parentElement.insertBefore(s, selected); commit(); } }],
      ['content_copy', 'Duplicate', function () { var c = selected.cloneNode(true); c.removeAttribute('data-bsel'); stripRuntime(c, true); selected.after(c); select(c); commit(); }],
      ['delete', 'Delete', removeSelected],
    ].forEach(function (a) {
      var btn = el('button', 'icon small');
      btn.type = 'button';
      btn.title = a[1];
      btn.setAttribute('aria-label', a[1]);
      btn.innerHTML = '<i>' + a[0] + '</i>';
      btn.addEventListener('click', a[2]);
      actions.appendChild(btn);
    });
    host.appendChild(actions);

    /* classes on the selected element: removable chips + free input */
    var classes = el('div', 'insp-section');
    classes.appendChild(el('span', 'label', 'Classes'));
    var chips = el('div', 'insp-chips');
    Array.prototype.forEach.call(selected.classList, function (w) {
      var chip = el('button', 'insp-chip is-on', esc(w));
      chip.type = 'button';
      chip.title = 'Remove .' + w;
      chip.addEventListener('click', function () { selected.classList.remove(w); commit(); });
      chips.appendChild(chip);
    });
    classes.appendChild(chips);
    var add = el('input');
    add.placeholder = 'add class + Enter (utilities…)';
    add.setAttribute('aria-label', 'Add a class to the selection');
    add.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      add.value.trim().split(/\s+/).filter(Boolean).forEach(function (w) { selected.classList.add(w); });
      add.value = '';
      commit();
    });
    classes.appendChild(add);
    host.appendChild(classes);

    /* ---- Component (from the compatibility catalog) ---- */
    if (cmp) {
      var head = el('div', 'insp-title');
      head.appendChild(el('span', 'label', esc(cmp.name)));
      var links = el('span');
      links.innerHTML = '<a href="' + cmp.doc + '" style="font-size: var(--fs-2xs)">docs</a>';
      head.appendChild(links);
      host.appendChild(head);
      if (root !== selected) {
        host.appendChild(el('p', 'insp-empty', 'Helper words apply to the block root (<' + root.tagName.toLowerCase() + '>).'));
      }

      var classHelpers = (cmp.helpers || []);
      if (classHelpers.length) {
        var hs = el('div', 'insp-section');
        hs.appendChild(el('span', 'label', 'Helper words'));
        var hchips = el('div', 'insp-chips');
        classHelpers.forEach(function (h) {
          var chip = el('button', 'insp-chip', esc(h.word));
          chip.type = 'button';
          chip.dataset.kind = h.kind;
          chip.title = (h.note || h.kind) + (KINDS[h.kind] ? ' · ' + KINDS[h.kind] : '');
          if (helperOn(root, h)) chip.classList.add('is-on');
          chip.addEventListener('click', function () { toggleHelper(root, cmp, h); });
          hchips.appendChild(chip);
        });
        hs.appendChild(hchips);
        host.appendChild(hs);
      }

      if (cmp.knobs && cmp.knobs.length) {
        var ks = el('div', 'insp-section');
        ks.appendChild(el('span', 'label', 'Knobs'));
        cmp.knobs.forEach(function (k) {
          var row = el('label', 'insp-knob');
          row.appendChild(el('code', null, esc(k.name)));
          var input = el('input');
          input.placeholder = k.note || '';
          input.value = root.style.getPropertyValue(k.name) || '';
          input.addEventListener('change', function () {
            if (input.value.trim()) root.style.setProperty(k.name, input.value.trim());
            else root.style.removeProperty(k.name);
            commit();
          });
          row.appendChild(input);
          ks.appendChild(row);
        });
        host.appendChild(ks);
      }
    }
  }

  /* ============================================================
     Problems: the dev linter + builder-specific impossibility checks.
     The linter stamps data-vui-lint (the dev CSS paints it in-canvas);
     the panel lists everything, click a row to select the offender.
     ============================================================ */
  function runChecks() {
    var findings = vuiLint(canvas);

    // Wrapper merged onto a component (the catalog's role rule): a layout
    // wrapper belongs on a NEUTRAL element, never on the component itself.
    canvas.querySelectorAll('.vui-container:not(div, main)').forEach(function (n) {
      var msg = '.vui-container is a layout wrapper: nest the component INSIDE it, don’t merge them on one element.';
      if (!n.getAttribute('data-vui-lint')) n.setAttribute('data-vui-lint', msg);
      findings.push({ node: n, message: msg });
    });
    // Two frame stages make no sense.
    var mains = canvas.querySelectorAll(':scope > main');
    if (mains.length > 1) {
      Array.prototype.slice.call(mains, 1).forEach(function (n) {
        var msg = 'A frame has ONE <main> stage.';
        if (!n.getAttribute('data-vui-lint')) n.setAttribute('data-vui-lint', msg);
        findings.push({ node: n, message: msg });
      });
    }

    var host = document.getElementById('problems');
    host.innerHTML = '';
    host.appendChild(el('span', 'label', 'Problems'));
    if (!findings.length) {
      host.appendChild(el('p', 'problems-clear', '✓ Nothing impossible on the canvas.'));
      return;
    }
    findings.forEach(function (f) {
      var row = el('button', 'problem-row');
      row.type = 'button';
      row.textContent = f.message;
      row.addEventListener('click', function () {
        if (!canvas.contains(f.node)) return;
        select(f.node);
        f.node.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
      host.appendChild(row);
    });
  }

  /* ============================================================
     Commit pipeline: history + persistence + lint + inspector refresh
     ============================================================ */
  var history = [];
  var restoring = false;

  function commit() {
    if (restoring) return;
    markDraggable();
    initFrameBehaviors();
    runChecks();
    renderInspector();
    renderCode();
    try { localStorage.setItem('vui-builder-doc', persistHtml()); } catch (e) {}
    history.push(canvas.innerHTML);
    if (history.length > 60) history.shift();
  }

  function undo() {
    if (history.length < 2) return;
    history.pop(); // current state
    restoring = true;
    canvas.innerHTML = history[history.length - 1];
    restoring = false;
    selected = canvas.querySelector('[data-bsel]');
    // Restored nodes carry guard stamps but lost their listeners: strip the
    // stamps (descendants only; #canvas keeps the delegated behaviours) so the
    // re-init wires a fresh copy.
    stripRuntime(canvas, false);
    markDraggable();
    initFrameBehaviors();
    runChecks();
    renderInspector();
    renderCode();
  }

  /* ============================================================
     Live HTML tree: a draggable, syntax-highlighted outline of the generated
     markup. Rebuilt from the live canvas on every commit; each row keeps a
     reference to its real canvas node, so dragging a row reparents/reorders
     that node (often more precise than aiming inside the canvas).
     ============================================================ */
  var CODE_VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
  var CODE_HIDE = { 'data-b': 1, 'data-bsel': 1, 'data-bhover': 1, 'data-bdrop': 1, 'data-vui-lint': 1, contenteditable: 1, draggable: 1 };

  /* Can this element accept dropped children? (mirrors the canvas rules) */
  function canContain(node) {
    return node !== canvas
      && node.matches(CONTAINERS) && !node.matches(LEAF) && !node.closest(LEAF)
      && !node.matches(INTERACTIVE) && !node.closest(INTERACTIVE);
  }

  function tagText(node, closing) {
    var tag = node.tagName.toLowerCase();
    if (closing) return '</' + tag + '>';
    var attrs = '';
    Array.prototype.forEach.call(node.attributes, function (a) {
      if (CODE_HIDE[a.name]) return;
      attrs += ' ' + a.name + (a.value === '' ? '' : '="' + a.value + '"');
    });
    return '<' + tag + attrs + '>';
  }

  function ctLine(html, closing) {
    var line = el('div', 'ctree-line' + (closing ? ' ctree-close' : ''));
    line.innerHTML = html;
    return line;
  }

  function buildRow(node) {
    var row = el('div', 'ctree-row');
    row.setAttribute('role', 'treeitem');
    row.draggable = true;
    row.__node = node;
    var tag = node.tagName.toLowerCase();
    if (CODE_VOID.test(tag)) {
      row.appendChild(ctLine(hlHTML(tagText(node)), false));
      return row;
    }
    var kids = Array.prototype.filter.call(node.childNodes, function (k) {
      return k.nodeType === 1 || (k.nodeType === 3 && k.textContent.trim());
    });
    var hasEl = kids.some(function (k) { return k.nodeType === 1; });
    if (!hasEl) {
      var text = node.textContent.replace(/\s+/g, ' ').trim();
      row.appendChild(ctLine(hlHTML(tagText(node)) + (text ? esc(text) : '') + hlHTML(tagText(node, true)), false));
      return row;
    }
    row.appendChild(ctLine(hlHTML(tagText(node)), false));
    var box = el('div', 'ctree-children');
    kids.forEach(function (k) {
      if (k.nodeType === 1) { box.appendChild(buildRow(k)); return; }
      var tl = el('div', 'ctree-textline');
      tl.textContent = k.textContent.replace(/\s+/g, ' ').trim();
      box.appendChild(tl);
    });
    row.appendChild(box);
    row.appendChild(ctLine(hlHTML(tagText(node, true)), true));
    return row;
  }

  function rowFor(node) {
    var out = document.getElementById('builder-code-out');
    var rows = out ? out.querySelectorAll('.ctree-row') : [];
    for (var i = 0; i < rows.length; i++) if (rows[i].__node === node) return rows[i];
    return null;
  }

  function markTreeSelection() {
    var out = document.getElementById('builder-code-out');
    if (!out) return;
    out.querySelectorAll('.ctree-row.is-sel').forEach(function (n) { n.classList.remove('is-sel'); });
    if (selected) { var r = rowFor(selected); if (r) r.classList.add('is-sel'); }
  }

  function renderCode() {
    var out = document.getElementById('builder-code-out');
    if (!out) return;
    out.textContent = '';
    var tops = Array.prototype.filter.call(canvas.childNodes, function (n) { return n.nodeType === 1; });
    if (!tops.length) { out.appendChild(ctLine(tk('com', '<!-- empty canvas -->'), false)); return; }
    tops.forEach(function (n) { out.appendChild(buildRow(n)); });
    markTreeSelection();
  }

  /* ---- Tree drag & drop: reorder / reparent the referenced canvas node ---- */
  var treeDrag = null, treeContainer = null, treeBefore = null;

  function clearTreeCues() {
    var out = document.getElementById('builder-code-out');
    if (!out) return;
    out.querySelectorAll('.ct-before, .ct-after, .ct-inside, .ct-bad').forEach(function (n) {
      n.classList.remove('ct-before', 'ct-after', 'ct-inside', 'ct-bad');
    });
  }

  function wireCodeTree() {
    var out = document.getElementById('builder-code-out');
    if (!out) return;

    out.addEventListener('click', function (e) {
      var row = e.target.closest('.ctree-row');
      if (row && row.__node) select(row.__node);
    });
    out.addEventListener('mouseover', function (e) {
      canvas.querySelectorAll('[data-bhover]').forEach(function (n) { n.removeAttribute('data-bhover'); });
      var row = e.target.closest('.ctree-row');
      if (row && row.__node && !row.__node.hasAttribute('data-bsel')) row.__node.setAttribute('data-bhover', '');
    });
    out.addEventListener('mouseleave', function () {
      canvas.querySelectorAll('[data-bhover]').forEach(function (n) { n.removeAttribute('data-bhover'); });
    });

    out.addEventListener('dragstart', function (e) {
      var row = e.target.closest('.ctree-row');
      if (!row || !row.__node) return;
      treeDrag = row.__node;
      dragNode = null;
      dragBlockId = null;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', '');
      e.stopPropagation();
    });
    out.addEventListener('dragend', function () {
      treeDrag = null; treeContainer = null; treeBefore = null; clearTreeCues();
    });

    out.addEventListener('dragover', function (e) {
      if (!treeDrag) return;
      e.preventDefault();
      clearTreeCues();
      treeContainer = null; treeBefore = null;
      var line = e.target.closest('.ctree-line');
      var row = e.target.closest('.ctree-row');
      if (!line || !row || !row.__node) { e.dataTransfer.dropEffect = 'none'; return; }
      var node = row.__node;
      if (node === treeDrag || treeDrag.contains(node)) { e.dataTransfer.dropEffect = 'none'; return; }
      var rect = line.getBoundingClientRect();
      var rel = (e.clientY - rect.top) / rect.height;
      var isClose = line.classList.contains('ctree-close');
      var mode;
      if (isClose) {
        if (canContain(node) && rel < 0.5) { treeContainer = node; treeBefore = null; mode = 'inside'; }
        else { treeContainer = node.parentElement; treeBefore = node.nextElementSibling; mode = 'after'; }
      } else if (canContain(node)) {
        if (rel < 0.28) { treeContainer = node.parentElement; treeBefore = node; mode = 'before'; }
        else if (rel > 0.72) { treeContainer = node.parentElement; treeBefore = node.nextElementSibling; mode = 'after'; }
        else { treeContainer = node; treeBefore = node.firstElementChild; mode = 'inside'; }
      } else if (rel < 0.5) { treeContainer = node.parentElement; treeBefore = node; mode = 'before'; }
      else { treeContainer = node.parentElement; treeBefore = node.nextElementSibling; mode = 'after'; }

      var bad = !treeContainer || treeContainer === treeDrag || treeDrag.contains(treeContainer) || moveProblem(treeContainer, treeDrag);
      e.dataTransfer.dropEffect = bad ? 'none' : 'move';
      if (bad) { row.classList.add('ct-bad'); treeContainer = null; treeBefore = null; return; }
      if (mode === 'inside') row.classList.add('ct-inside');
      else line.classList.add(mode === 'before' ? 'ct-before' : 'ct-after');
    });

    out.addEventListener('drop', function (e) {
      if (!treeDrag) return;
      e.preventDefault();
      var c = treeContainer, b = treeBefore, n = treeDrag;
      clearTreeCues();
      treeDrag = null; treeContainer = null; treeBefore = null;
      if (c) moveNode(n, c, b);
    });
  }

  /* ============================================================
     Export
     ============================================================ */
  function stripped(attrs) {
    var clone = canvas.cloneNode(true);
    clone.querySelectorAll('.builder-dropline').forEach(function (n) { n.remove(); });
    clone.querySelectorAll('*').forEach(function (n) {
      attrs.forEach(function (a) { n.removeAttribute(a); });
    });
    return clone.innerHTML;
  }
  /* Export strips everything builder-owned AND every vantaui.js runtime stamp
     (RUNTIME_ATTRS) so the HTML is exactly what the consumer would author.
     Persistence keeps data-b so the inspector's block-to-component mapping
     survives a reload, and also drops the runtime stamps so the re-init after
     a reload re-wires the restored blocks. */
  function cleanHtml() {
    return stripped(['data-b', 'data-bsel', 'data-bhover', 'data-bdrop', 'data-vui-lint', 'contenteditable', 'draggable'].concat(RUNTIME_ATTRS));
  }
  function persistHtml() {
    return stripped(['data-bsel', 'data-bhover', 'data-bdrop', 'data-vui-lint', 'contenteditable', 'draggable'].concat(RUNTIME_ATTRS));
  }

  function pretty(html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var out = [];
    var VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
    function walk(node, depth) {
      var pad = '  '.repeat(depth);
      if (node.nodeType === 3) {
        var text = node.textContent.replace(/\s+/g, ' ').trim();
        if (text) out.push(pad + text);
        return;
      }
      if (node.nodeType !== 1) return;
      var tag = node.tagName.toLowerCase();
      var attrs = Array.prototype.map.call(node.attributes, function (a) {
        return a.value === '' ? a.name : a.name + '="' + a.value + '"';
      }).join(' ');
      var open = '<' + tag + (attrs ? ' ' + attrs : '') + '>';
      if (VOID.test(tag)) { out.push(pad + open); return; }
      var kids = Array.prototype.slice.call(node.childNodes).filter(function (k) {
        return k.nodeType === 1 || (k.nodeType === 3 && k.textContent.trim());
      });
      var textOnly = kids.every(function (k) { return k.nodeType === 3; });
      if (!kids.length || (textOnly && node.textContent.trim().length < 60)) {
        out.push(pad + open + node.textContent.replace(/\s+/g, ' ').trim() + '</' + tag + '>');
        return;
      }
      out.push(pad + open);
      kids.forEach(function (k) { walk(k, depth + 1); });
      out.push(pad + '</' + tag + '>');
    }
    Array.prototype.forEach.call(tpl.content.childNodes, function (n) { walk(n, 0); });
    return out.join('\n');
  }

  function wireExport() {
    var dialog = document.getElementById('export-dialog');
    var codeEl = document.getElementById('export-code');
    var importsEl = document.getElementById('export-imports');

    document.getElementById('builder-export').addEventListener('click', function () {
      var html = cleanHtml();
      var needs = ['vantaui-css (core)'];
      if (/vui-(stat-card|stat-label|stat-value|bars|bar\b|board|heatmap|spark|donut|delta|legend)/.test(html)) needs.push('vantaui-css/stats');
      if (/vui-prose|vui-bleed/.test(html)) needs.push('vantaui-css/prose');
      importsEl.textContent = 'Wrap it in class="vui". Needs: ' + needs.join(' + ') + '.';
      codeEl.textContent = pretty(html) || '(the canvas is empty)';
      dialog.showModal();
    });
    dialog.querySelectorAll('[data-export-close]').forEach(function (b) {
      b.addEventListener('click', function () { dialog.close(); });
    });
    document.getElementById('export-copy').addEventListener('click', function () {
      navigator.clipboard.writeText(codeEl.textContent).then(function () {
        document.getElementById('export-copy').innerHTML = '<i>check</i> Copied';
        setTimeout(function () {
          document.getElementById('export-copy').innerHTML = '<i>content_copy</i> Copy HTML';
        }, 1400);
      });
    });
  }

  /* ============================================================
     Chrome: clear, undo button, geometry toggle (same as the gallery's)
     ============================================================ */
  function wireChrome() {
    document.getElementById('builder-undo').addEventListener('click', undo);
    document.getElementById('builder-clear').addEventListener('click', function () {
      canvas.innerHTML = '';
      select(null);
      commit();
    });

    var btn = document.getElementById('geo-toggle');
    var label = btn.querySelector('span');
    var KEY = 'vui-geometry';
    function apply(clip) {
      // Toggle on both documents: the chrome (this page) and the canvas (frame).
      document.body.classList.toggle('vui-clip', clip);
      frameDoc.body.classList.toggle('vui-clip', clip);
      btn.setAttribute('aria-pressed', String(clip));
      if (label) label.textContent = clip ? 'Clip' : 'Shape';
    }
    var saved;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    apply(saved === 'clip');
    btn.addEventListener('click', function () {
      var clip = !document.body.classList.contains('vui-clip');
      apply(clip);
      try { localStorage.setItem(KEY, clip ? 'clip' : 'shape'); } catch (e) {}
    });
  }

  /* ============================================================
     Boot: mount the canvas frame, then wire everything once it loads.
     ============================================================ */
  var booted = false;

  function boot() {
    frame = document.getElementById('canvas-frame');
    frame.addEventListener('load', onFrameLoad);
    frame.srcdoc = FRAME_SRCDOC; // triggers the load we wait on
  }

  function onFrameLoad() {
    // Ignore any stray about:blank load; act once, when the real doc is in.
    var doc = frame.contentDocument;
    var root = doc && doc.getElementById('canvas');
    if (!root || booted) return;
    booted = true;
    frameDoc = doc;
    frameWin = frame.contentWindow;
    canvas = root;

    wireCanvas();
    renderPalette();
    wireExport();
    wireChrome();
    wireCodeTree();

    var saved = null;
    try { saved = localStorage.getItem('vui-builder-doc'); } catch (e) {}
    if (saved) canvas.innerHTML = saved; // persisted with data-b intact, stamps stripped
    markDraggable();
    initFrameBehaviors();
    runChecks();
    renderInspector();
    renderCode();
    history.push(canvas.innerHTML);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
