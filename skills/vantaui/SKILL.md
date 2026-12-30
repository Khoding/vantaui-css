---
name: vantaui
description: Build dashboards, wikis, and tactical HUD interfaces using VantaUI CSS v4. Use whenever creating, styling, or modifying UI components, layouts, forms, tables, or data visualizations with VantaUI (vanilla HTML, Vue 3, or Nuxt 3).
---

# VantaUI CSS v4

A dark, angular, tactical HUD CSS framework built for **dashboards, wikis, and custom apps**. Zero runtime dependencies, cascade-layered (`@layer`), zero specificity (`:where()`), dynamic OKLCH theming.

## The 5 Rules

1. **Opt in with `.vui`**: Add `class="vui"` to `<body>` or your app root. Outside `.vui`, only `:root` tokens exist.
2. **Explicit `vui-*` for chrome & layout, clean semantic HTML for content/controls**:
   - **Chrome & widgets are always `vui-*`**: `.vui-shell`, `.vui-header`, `.vui-sidebar`, `.vui-rail`, `.vui-main`, `.vui-aside`, `.vui-footer`, `.vui-panel`, `.vui-section`, `.vui-badge`, `.vui-alert`, `.vui-icon`, `.vui-btn`, `.vui-modal`, etc.
   - **Semantic HTML works directly inside `.vui`**: `h1`-`h6`, `p`, `a`, `code`, `pre`, `blockquote`, `hr`, `ul`/`ol`/`dl`, `<button>`, `<input>`, `<textarea>`, `<select>`, checkboxes/radios/switches/ranges, `<fieldset>`, `<table>` (`table-layout: auto`), `<details>`, `<meter>`, `<progress>`, `<dialog>`.
   - Bare `<i>` is normal italic text. Always use `<span class="vui-icon" aria-hidden="true">name</span>` for Material Symbols icons.
3. **Universal `data-*` attributes for variants** (mutually exclusive by construction, ideal for Vue/Nuxt bindings like `:data-tone="status"`):
   - `data-tone="accent | info | warn | danger | success | muted"`
   - `data-size="sm | md | lg"`
   - `data-variant="outline | solid | ghost"`
   - `data-surface="panel | raised | inset | flat | stage"`
   - `data-shape="chamfer | notch | square | round | hex"`
   - Boolean flags: `data-glow`, `data-brackets`, `data-block`, `data-icon`, `data-dot`, `data-interactive`, `data-active`
4. **4px spacing multiplier**: `--space-1` = 4px, `--space-2` = 8px, `--space-3` = 12px, `--space-4` = 16px, `--space-6` = 24px, `--space-8` = 32px. Utilities mirror this (`vui-p-4`, `vui-gap-4`, `vui-mbe-4`).
5. **Going off the rails is first-class**: Every VantaUI rule is inside `@layer vui.*` at `:where()` zero specificity. Write any normal custom CSS class using VantaUI tokens (`var(--surface-panel)`, `var(--hairline)`, `var(--accent)`, `var(--space-4)`) and your styles always win with zero `!important`.

## Quick Install

```bash
npm i github:Khoding/vantaui-css#v4.0.0
```

```js
import 'vantaui-css';       // core CSS (zero remote @imports, safe for LightningCSS)
import 'vantaui-css/fonts'; // optional Google Fonts (or use Nuxt Fonts / self-host)
import 'vantaui-css/stats'; // optional dashboard charts & KPI widgets
import 'vantaui-css/prose'; // optional wiki & long-form prose layout
import { init } from 'vantaui-css/js'; // optional interactive behaviours
init();
```

## Starter Pattern: Dashboard

Works inside `<body>`, Vue `<div id="app">`, or Nuxt `<div id="__nuxt">`:

```html
<div class="vui vui-shell">
  <header class="vui-header" data-glow>
    <button data-icon data-open="side" class="vui-until-m" aria-label="Menu">
      <span class="vui-icon" aria-hidden="true">menu</span>
    </button>
    <a class="vui-brand" href="/">VANTA<b>OPS</b></a>
    <nav>
      <a aria-current="page" href="#">Overview</a>
      <a href="#">Nodes</a>
    </nav>
    <menu>
      <span class="vui-badge" data-tone="success" data-dot>Online</span>
    </menu>
  </header>

  <aside class="vui-sidebar" id="side">
    <nav>
      <span class="vui-label">Telemetry</span>
      <a aria-current="page" href="#"><span class="vui-icon" aria-hidden="true">dashboard</span>Overview</a>
      <a href="#"><span class="vui-icon" aria-hidden="true">dns</span>Clusters</a>
    </nav>
  </aside>

  <main class="vui-main">
    <div class="vui-container vui-stack">
      <div class="vui-between">
        <h1>Operations</h1>
        <button data-variant="solid"><span class="vui-icon" aria-hidden="true">add</span>Deploy</button>
      </div>

      <div class="vui-autogrid" style="--vui-min: 14rem">
        <article class="vui-panel">
          <small>Active Nodes</small>
          <data value="42">42</data>
          <small>99.98% uptime</small>
        </article>
        <article class="vui-panel" data-tone="warn">
          <small>Alerts</small>
          <data value="3">3</data>
          <small>2 degraded</small>
        </article>
      </div>

      <article class="vui-panel">
        <header>
          <small class="vui-eyebrow">Node Telemetry</small>
          <span class="vui-badge" data-tone="info">Live</span>
        </header>
        <div class="vui-table-scroll">
          <table>
            <thead><tr><th>Node</th><th>Region</th><th data-num>Latency</th></tr></thead>
            <tbody>
              <tr><td>raven-01</td><td>eu-west</td><td data-num>14 ms</td></tr>
              <tr data-tone="warn"><td>raven-02</td><td>us-east</td><td data-num>182 ms</td></tr>
            </tbody>
          </table>
        </div>
      </article>
    </div>
  </main>
</div>
```

## Starter Pattern: Wiki / Docs

Requires `vantaui-css/prose`:

```html
<div class="vui vui-shell">
  <header class="vui-header">...</header>
  <aside class="vui-sidebar">
    <ul class="vui-tree">
      <li><details open><summary><span class="vui-icon" aria-hidden="true">folder</span>Guides</summary>
        <ul><li><a aria-current="page" href="#">Architecture</a></li></ul>
      </details></li>
    </ul>
  </aside>
  <main class="vui-main">
    <div class="vui-container vui-wiki">
      <article class="vui-prose">
        <h1>Architecture</h1>
        <p>Long-form wiki content sits in an optimal reading measure.</p>
      </article>
      <nav class="vui-toc" aria-label="On this page">
        <span class="vui-label vui-mbe-2">On this page</span>
        <ul><li><a href="#overview" data-active>Overview</a></li></ul>
      </nav>
    </div>
  </main>
</div>
```

## Detailed References

Load only the reference file needed for your task:
- `references/layout.md`: `.vui-shell`, grids (`.vui-autogrid`, `.vui-grid`), flex composites (`.vui-row[data-stack]`, `.vui-stack`, `.vui-between`), spacing & utilities.
- `references/components.md`: Panels, buttons, badges, alerts, tabs, dropdowns, modals, drawers, toolbars, pagination, timelines, steppers, trees, carousels, meters, gauges, spinners, skeletons, toasts.
- `references/forms-tables.md`: Semantic forms, validation, switches, ranges, combobox `.vui-listbox`, tables & `.vui-table-scroll`.
- `references/extensions.md`: `vantaui-css/prose` (`.vui-prose`, `.vui-wiki`, `.vui-toc`) and `vantaui-css/stats` (stat cards, bars, leaderboards, heatmaps, sparklines, donuts, deltas, legends).
- `references/theming-js.md`: Dynamic OKLCH theming (`--accent`, `--tone-*`), `corner-shape` / `.vui-clip`, `vantaui-css/fonts`, JS behaviours (`init`, `toast`, `setValue`, `placePopover`), Vue 3 & Nuxt 3.
