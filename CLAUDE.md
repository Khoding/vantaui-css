# VantaUI v4 Contributor Guide

VantaUI is a dark, angular, tactical HUD CSS library built for dashboards, wikis, and AI-assisted authoring. Source lives in `src/`, builds to `dist/`, optional behaviours live in `js/`, framework adapters in `vue/` and `nuxt/`, the official AI skill in `skills/vantaui/`, and the docs site + Builder in `docs/`.

## Single Source of Truth for AI Docs

`skills/vantaui/SKILL.md` and `skills/vantaui/references/*.md` are the single source of truth for AI documentation. `npm run build` automatically generates `docs/llms-full.txt` from `skills/vantaui/` and verifies that every component in `src/components/` and `src/ext/` is documented there.

Whenever you add, rename, remove, or change a component, `data-*` attribute, token, or JS API, update `skills/vantaui/` in the same change.

## v4 Architecture Invariants

- **Explicit `vui-*` chrome, clean semantic content:** Structural chrome and widgets are explicit `vui-*` classes (`.vui-shell`, `.vui-header`, `.vui-sidebar`, `.vui-panel`, `.vui-badge`, `.vui-icon`, etc.). Bare HTML inside `.vui` styles typography, links, code, buttons, form controls, `<table>` (`table-layout: auto`), `<details>`, `<meter>`, `<progress>`, and `<dialog>`. Never hijack `<i>`, `<section>`, or bare `<article>`.
- **Universal `data-*` variant grammar:** Mutually exclusive variants use data attributes (`data-tone`, `data-size`, `data-variant`, `data-surface`, `data-shape`, `data-side`, `data-layout`, `data-align`, `data-orientation`, `data-density`). Universal tones are `accent | info | warn | danger | success | muted` mapped once in `src/tokens/colors.css`.
- **Zero specificity & cascade layers:** Author component styles inside `:where(.vui ...)` in `vui.{tokens,reset,base,layout,components,ext,utilities}`. Keep `reset.css` strictly scoped to `.vui`.
- **Dynamic OKLCH theming:** Derive glows, borders, focus rings, and tints from `--accent` and `--_tone` via `color-mix(in oklch, ...)`. Never hardcode cyan hex/rgba values in components.
- **No remote `@import` in core:** Remote Google Fonts live exclusively in `src/tokens/fonts-remote.css` (`dist/fonts.css`, exported as `vantaui-css/fonts`).
- **4px spacing scale + fluid type:** Spacing uses `--space-1` (4px) through `--space-24` (96px). Typography uses the `progress()` + `tan(atan2())` fluid scale (`--fs-1` to `--fs-5`) in `src/tokens/typography.css`.

## Writing Voice

- **No em-dashes.** Never use the em-dash in docs, comments, commit messages, or replies. Use periods, commas, colons, or parentheses instead.
- Write concisely and directly.

## Build & Checks

- `npm run build`: Bundles `src/` to `dist/` with LightningCSS, generates `js/vantaui.global.js`, generates `docs/llms-full.txt` from `skills/vantaui/`, verifies skill coverage, and syncs `docs/dist/` + `docs/js/`.
- `npm run lint`: Baseline gate (`@eslint/css` `use-baseline` + `eslint-plugin-compat`).
- `npm run audit:overflow`: Playwright overflow check across viewports.
