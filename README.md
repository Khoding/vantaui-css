# VantaUI CSS v4

> A dark, angular, tactical HUD CSS library built for **dashboards, wikis, and AI-assisted authoring**. Explicit `vui-*` chrome, clean semantic HTML for content and controls, universal `data-*` variants, dynamic OKLCH theming, zero runtime dependencies, framework-agnostic (Vue / Nuxt / vanilla).

![VantaUI CSS preview](docs/preview.png)

## Why v4?

- **Explicit chrome, zero hidden landmines:** App shell (`.vui-shell`), headers (`.vui-header`), sidebars (`.vui-sidebar`), panels (`.vui-panel`), badges (`.vui-badge`), and icons (`.vui-icon`) are explicit `vui-*` classes. Works at any DOM depth, including inside Vue `#app` and Nuxt `#__nuxt`. Bare `<i>` stays italic; bare `<section>` stays neutral; bare `<table>` uses natural `auto` layout.
- **Universal `data-*` variant grammar:** One vocabulary across every component (`data-tone="accent | info | warn | danger | success | muted"`, `data-size="sm | md | lg"`, `data-variant="outline | solid | ghost"`, `data-surface="panel | raised | inset | flat | stage"`, `data-shape="chamfer | notch | square | round | hex"`). Impossible to stack conflicting modifiers, effortless to bind in Vue/Nuxt (`:data-tone="status"`), and 100% predictable for AI agents.
- **Built to go off the rails:** Everything ships inside `@layer vui.*` at zero specificity (`:where()`), and `reset.css` is strictly scoped to `.vui`. Custom classes using VantaUI tokens always win without `!important`.
- **Dynamic OKLCH theming:** Override `--accent` once and every glow, border tint, focus ring, panel tint, and `<select>` chevron updates automatically.
- **Official AI Skill included:** Ships with [skills/vantaui/SKILL.md](skills/vantaui/SKILL.md) so AI assistants can build dashboards, wikis, and custom components in VantaUI on the first try.

---

## Install

```bash
npm i github:Khoding/vantaui-css#v4.0.0
```

```js
import 'vantaui-css';       // core CSS (zero remote @imports, safe for LightningCSS)
import 'vantaui-css/fonts'; // optional Google Fonts (or use Nuxt Fonts / self-host)
import 'vantaui-css/stats'; // optional dashboard charts & KPI widgets
import 'vantaui-css/prose'; // optional wiki & long-form prose layout
import {init} from 'vantaui-css/js'; // optional behaviours
init();
```

---

## Using the Official AI Skill

VantaUI ships an Agent Skill in `skills/vantaui/`. Copy or symlink `skills/vantaui` into your agent's skills directory (for example `~/.agents/skills/vantaui` or `<project>/.agents/skills/vantaui`), then ask your AI assistant:

> "Build a node telemetry panel with a status filter, KPI cards, and a live table using VantaUI."

A single-file reference generated directly from the skill is also available at `docs/llms-full.txt`.

---

## Quick Example (Dashboard Shell)

```html
<div class="vui vui-shell">
  <header class="vui-header" data-glow>
    <a class="vui-brand" href="/">VANTA<b>UI</b></a>
    <nav>
      <a aria-current="page" href="#">Overview</a>
      <a href="#">Nodes</a>
    </nav>
    <menu>
      <span class="vui-badge" data-tone="success" data-dot>Online</span>
    </menu>
  </header>

  <main class="vui-main">
    <div class="vui-container vui-stack">
      <div class="vui-between">
        <h1>Command Center</h1>
        <button data-variant="solid">
          <span class="vui-icon" aria-hidden="true">bolt</span> Deploy
        </button>
      </div>

      <div class="vui-autogrid" style="--vui-min: 14rem">
        <article class="vui-panel">
          <small>Active Nodes</small>
          <data value="42">42</data>
          <small>99.98% uptime</small>
        </article>
        <article class="vui-panel" data-tone="warn" data-glow>
          <small>Warnings</small>
          <data value="3">3</data>
          <small>Check east cluster</small>
        </article>
      </div>
    </div>
  </main>
</div>
```

---

## Vue 3 & Nuxt 3

```js
// Vue 3
import {createApp} from 'vue';
import VantaUI from 'vantaui-css/vue';
import App from './App.vue';

createApp(App).use(VantaUI).mount('#app');
```

```ts
// Nuxt 3 (nuxt.config.ts)
export default defineNuxtConfig({
  modules: ['vantaui-css/nuxt'],
  VantaUI: {css: true, fonts: false, behaviours: true, bodyClass: true},
});
```

---

## Develop

```bash
npm run build          # LightningCSS bundles + skill coverage gate + docs/llms-full.txt generation
npm run lint           # Baseline gate: @eslint/css use-baseline + eslint-plugin-compat
npm run audit:overflow # Playwright viewport overflow check
```

## License

[MIT](LICENSE) © Julien (Khodok).
