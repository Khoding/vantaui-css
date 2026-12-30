# VantaUI v4: Theming, Fonts, JS & Frameworks

## Dynamic OKLCH Theming

Every glow, border tint, focus ring, selection, panel tint, and `<select>` chevron derives from `--accent` and `--tone-*`. Override them on `:root` in your unlayered CSS. Derived tokens (`--accent-hi`, `--hairline-accent`, glows) resolve there, so setting `--accent` on `.vui` or a subtree only re-themes part of the HUD:

```css
:root {
  --accent: oklch(78% 0.189 154.4); /* re-theme the entire HUD to emerald */
  --bevel-md: 12px;
  --container-max: 90rem;
}
```

### Corner Geometry (`corner-shape` vs `.vui-clip`)
Modern Chromium (139+) uses `corner-shape: bevel` so popovers/dropdowns never clip on chamfered panels. Other browsers fall back to `clip-path`. Add `.vui-clip` to any element or ancestor to force `clip-path`.

### Fluid Type Scale
Typography uses a viewport-fluid modular scale (`--fs-1` through `--fs-5`, aliased to `--fs-base`..`--fs-3xl`) controlled by `--fluid-min`, `--fluid-max`, `--base-min`, `--base-max`, `--scale-min`, `--scale-max`.

## Fonts

Core `vantaui-css` ships **zero remote `@import` rules** (only local zero-CLS metric-matched fallbacks). Choose one:
1. Quickest: `import 'vantaui-css/fonts';`
2. Nuxt: use `@nuxt/fonts` for Chakra Petch, Rajdhani, Share Tech Mono, and Material Symbols Outlined (or set `VantaUI: { fonts: true }`).
3. Plain HTML: link `dist/fonts.css` or self-host the 4 font families.

## Optional JavaScript (`vantaui-css/js`)

```js
import { init, toast, setValue, placePopover } from 'vantaui-css/js';
init(); // boots tabs, animated [data-value][data-animate] meters/gauges, [data-vui-clock], drawers/modals, tooltips, menus, toolbars, carousel fallback

toast('Deployment complete', { tone: 'success', title: 'Cluster EU', position: 'bottom-end' });
setValue(document.querySelector('#cpu-gauge'), 84);
```

- **Entries**: `vantaui-css/js` also auto-inits on import. `vantaui-css/js/core` has the same API with no import side effects: use it in SSR/hydrated apps and call `init()` after mount. `init()` is safe to call again after rendering new content.
- **Modals & Drawers**: Use native Invoker Commands (`<button commandfor="dlg" command="show-modal">`) or `data-open="id"` / `data-close`. Both work across all supported browsers.

## Vue 3 & Nuxt 3

```js
// Vue 3
import VantaUI from 'vantaui-css/vue';
app.use(VantaUI); // options: { behaviours: true, bodyClass: true, root }
```

Behaviours are wired after `mount()` and after each Vue Router navigation. For content rendered later (`v-if`, async data), call `$VantaUI.init()` in `nextTick`.

```ts
// Nuxt 3 (nuxt.config.ts)
export default defineNuxtConfig({
  modules: ['vantaui-css/nuxt'],
  VantaUI: { css: true, fonts: false, behaviours: true, bodyClass: true },
});
```
