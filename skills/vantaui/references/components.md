# VantaUI v4: Components Reference

Every component supports the universal `data-tone="accent | info | warn | danger | success | muted"` attribute where color applies.

## Chrome & Navigation

### Header (`.vui-header`)
Attributes: `data-sticky`, `data-glow`, `data-variant="bare | float"`, `data-size="tall"`, `data-align="center"`.
- Brand: `.vui-brand` (or first direct `<a>`).
- Nav: `<nav>` with `<a aria-current="page">` or `[data-active]`.
- Actions: `<menu>` (pushed to trailing edge).
- Mobile burger: `<button data-icon data-nav-toggle data-open="drawer-id">` replaces the inline nav whenever the header itself is narrower than 52rem. Without a `data-nav-toggle`, the nav hides only on phones, so pair a `.vui-sidebar` with a `.vui-until-m` burger.

### Footer (`.vui-footer`)
Attributes: `data-layout="status | columns"`, `data-glow`, `data-surface="base"`.
- `data-layout="status"`: IDE/HUD telemetry bar; mark accented cells with `data-signal` and push apart with `.vui-spacer`.
- `data-layout="columns"`: Multi-column sitemap (never sticky in a shell); optional `.vui-footer-bottom` base row.

### Sidebar (`.vui-sidebar`), Side Rail (`.vui-rail`), Drawer (`<dialog class="vui-drawer">`), Bottom Bar (`.vui-bottombar`)
- `data-side="left | right"` on `.vui-rail`, `.vui-sidebar`, and `dialog.vui-drawer`.
- `.vui-sidebar`: Persistent on `m`+, off-canvas on mobile (toggle with `data-open="id"`).
- `dialog.vui-drawer`: Native top-layer modal drawer (open via `commandfor="id" command="show-modal"` or `data-open="id"`).
- `.vui-bottombar`: Mobile command bar (`data-fixed` to pin to viewport floor).
- `.vui-breadcrumb`: `<nav class="vui-breadcrumb"><ol><li><a href="#">Home</a></li><li aria-current="page">Node</li></ol></nav>`.

### Tabs (`[role="tablist"]` / `.vui-tabs`) & Disclosure (`<details>`)
```html
<div role="tablist" class="vui-tabs">
  <button role="tab" aria-selected="true" aria-controls="p1">Logs <small>12</small></button>
  <button role="tab" aria-selected="false" aria-controls="p2">Metrics</button>
</div>
<div role="tabpanel" id="p1">...</div>
<div role="tabpanel" id="p2" hidden>...</div>
```
Native `<details><summary>Title</summary><p>Body</p></details>` animates open automatically where supported.

### Dropdown & Popover Menu (`.vui-dropdown`, `[popover].vui-menu`)
```html
<details class="vui-dropdown" data-align="end">
  <summary>Actions <span class="vui-icon" aria-hidden="true">expand_more</span></summary>
  <menu>
    <span class="vui-label">Node</span>
    <button><span class="vui-icon" aria-hidden="true">refresh</span>Restart</button>
    <hr />
    <button data-tone="danger"><span class="vui-icon" aria-hidden="true">delete</span>Terminate</button>
  </menu>
</details>
```

### Toolbar (`.vui-toolbar` / `[role="toolbar"]`)
Attributes: `data-orientation="vertical"`, `data-floating`. Use `<hr>` as a divider and `.vui-spacer` to push controls apart.

### Pagination (`.vui-pagination`)
`<nav class="vui-pagination" data-size="sm"><ul><li><a aria-current="page">1</a></li><li><a href="#">2</a></li></ul></nav>`

---

## Surfaces & Buttons

### Panel (`.vui-panel`)
Attributes: `data-surface="panel | raised | inset | flat | stage"`, `data-tone`, `data-tint="dim | default | vivid"`, `data-shape="chamfer | notch | square"`, `data-glow`, `data-brackets`, `data-interactive`.
Direct `<header>` and `<footer>` auto-divide edge-to-edge. A direct `<data>` child formats as a KPI stat card.

### Buttons (`<button>`, `.vui-btn`, `.vui-btn-group`)
Attributes: `data-tone`, `data-variant="outline | solid | ghost"`, `data-size="sm | md | lg"`, `data-shape="chamfer | notch | square"`, `data-block`, `data-icon`.
`<button type="submit">` defaults to solid unless `data-variant` is explicitly set.

---

## Data Display & Feedback

- **Badge (`.vui-badge`)**: `data-tone`, `data-variant="outline | solid"`, `data-size="sm | md | lg"`, `data-dot`.
- **Alert (`.vui-alert`, `[role="alert"]`, `[role="status"]`)**: `data-tone` (`[role="alert"]` defaults to `danger`). Override glyph with `--vui-alert-glyph`.
- **Toast (`.vui-toaster`, `.vui-toast`)**: Raise via `VantaUI.toast('Saved', { tone: 'success', title: 'Deploy', position: 'bottom-end' })`. Each `position` gets its own region. Raised while a modal is open, a toast shows above it.
- **Status Dot (`.vui-dot`)**: `data-tone` (defaults to `success`), `data-idle`.
- **Avatar (`.vui-avatar`, `.vui-avatar-group`)**: `data-size="sm | md | lg"`, `data-shape="chamfer | round | hex"`, `data-status="online | busy | idle | offline"`.
- **Key/Value (`.vui-kv`) & Description List (`<dl>`)**: `<div class="vui-kv"><span>Key</span><span>Val</span></div>`; `<dl data-layout="stacked">`.
- **Big Stat (`.vui-stat`)**: `<div class="vui-stat" data-tone="accent"><b>98.6</b><span>Integrity</span></div>`.
- **Divider (`.vui-divider`)**: `<div class="vui-divider" data-label="SECTOR 04"></div>`.
- **Modal (`<dialog>`)**: Native `<dialog>` (not `.vui-drawer`) with `<header>`, body `<div>`, and `<footer>`.
- **Tooltip (`[data-tip]` or `.vui-tip` + `.vui-tip-content`)**: Plain text via `data-tip="Hint"`, rich HTML via hidden `.vui-tip-content` child; supports `data-tone`.
- **Meter (`.vui-meter`, `<meter>`, `<progress>`)**: `<div class="vui-meter" data-tone="success" data-segmented style="--value: 78"><span>CPU</span><b></b></div>`. An empty `<b>` prints the percentage of `--max`.
- **Radial Gauge (`.vui-gauge`)**: `<div class="vui-gauge" data-tone="accent" style="--value: 72"><b></b><small>%</small><span>Load</span></div>` (knobs: `--size`, `--thickness`, `--max`).
- **Spinner (`.vui-spinner`)**: `<span class="vui-spinner" role="status" data-tone="accent" data-size="sm | lg" data-block>Loading</span>`.
- **Skeleton (`.vui-skeleton`)**: `data-shape="block | text | circle"`, `data-short`.
- **Empty State (`.vui-empty`)**: Centered icon (`.vui-icon`), heading, `<p>`, and `<menu>` actions.
- **Timeline (`.vui-timeline`)**: `<ol class="vui-timeline" data-density="compact"><li data-tone="warn"><time>02:14</time>Event</li></ol>`.
- **Stepper (`.vui-stepper`)**: `<ol class="vui-stepper" data-orientation="vertical"><li data-state="done">Init</li><li aria-current="step">Sync</li><li>Done</li></ol>`.
- **Tree (`.vui-tree`)**: Nested `<ul>` with `<details><summary>` branches and `<a aria-current="page">` leaves.
- **Carousel (`.vui-carousel`)**: Horizontal scroll-snap track; `data-layout="peek | full"`, `data-clean`, `data-no-arrows`, `data-no-dots`, knob `--vui-slide`.
- **Rating (`.vui-rating`)**: `<fieldset class="vui-rating" data-tone="warn" data-readonly>` with `<label>` + `<input type="radio">` pairs.
- **Segmented (`.vui-segmented`)**: `<div class="vui-segmented" data-tone="accent" data-size="sm | lg">` wrapping `<label><input type="radio">Opt</label>`.
