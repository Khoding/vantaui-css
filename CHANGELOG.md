# Changelog

## 4.0.0 (2026-12-30)

Explicit chrome, one variant grammar. Structural widgets are now named `vui-*`
classes, variants are `data-*` attributes, and bare HTML inside `.vui` only
styles content and controls. Layouts work at any DOM depth, including Vue
`#app` and Nuxt `#__nuxt`.

### Breaking

| v3.x wrote | v4.0 writes |
| --- | --- |
| `.vui` with a direct `<main>` (implicit app frame) | `<div class="vui vui-shell">` with `<main class="vui-main">` |
| bare `<header>` / `<footer>` as chrome | `.vui-header` / `.vui-footer`, brand link `.vui-brand` |
| `<aside class="drawer">` | `<aside class="vui-sidebar">` |
| `<nav class="left">`, `<nav class="bottom">` | `.vui-rail`, `.vui-bottombar` |
| `<dialog class="left">` / `right` | `<dialog class="vui-drawer" data-side="left">` / `right` |
| `<i>menu</i>` icons | `<span class="vui-icon" aria-hidden="true">menu</span>` (bare `<i>` is italic text) |
| header `<button><i>menu</i></button>` burger | `<button data-icon data-nav-toggle data-open="drawer-id">` with a `.vui-icon` |
| `.badge.green.dot` | `.vui-badge` with `data-tone="success" data-dot` |
| `.vui-panel.amber.raised.glow.brackets` | `.vui-panel` with `data-tone="warn" data-surface="raised" data-glow data-brackets` |
| tone words `cyan`, `amber`, `red`, `green`, `neutral` | `data-tone="info"` (or `accent`), `warn`, `danger`, `success`, `muted` |
| button words `fill`, `ghost`, `small`, `large`, `block`, `icon` | `data-variant="solid"` / `"ghost"`, `data-size="sm"` / `"lg"`, `data-block`, `data-icon` |
| `.scroll` around a table, `table.opaque`, `table.nowrap` | `.vui-table-scroll`, `data-surface="opaque"`, `data-nowrap` |
| `.label` | `.vui-label` |
| `--space-*` and `vui-p-*` / `vui-gap-*` on the old scale (`--space-4` = 12px) | 4px multiplier: `--space-4` = 16px. Same pixels: old 2, 3, 4, 5 are now 1, 2, 3, 4 |

- Core has no remote font `@import`. Load `vantaui-css/fonts`, or bring your own.
- `<table>` defaults to `table-layout: auto`. Use `data-layout="fixed"` for even columns.
- `reset.css` only applies inside `.vui`.
- Removed the runtime DOM linter (`vantaui-css/lint`) and `vantaui-css/dev`.

### Added

- Official AI skill in `skills/vantaui/`, also generated as `docs/llms-full.txt`.
- Glows, borders, focus rings and tints derive from `--accent` in OKLCH.
- `vantaui-css/fonts`: opt-in Google Fonts.
- `.vui-wiki` + `.vui-toc` in `vantaui-css/prose`, `.vui-row[data-stack]`, and `vui-xl1..12` grid spans.
- Fluid type scale `--fs-1` to `--fs-5`, working in Firefox too.
- Recipes page and a rebuilt Builder in the docs.
- `vantaui-css/js/core`: the behaviours without auto-init, for SSR and frameworks.
- `npm run test:regress` (Chromium, Firefox, WebKit) and `npm run lint:docs`.
- Spacing utilities `vui-m-{10,12}`, `vui-mbs-{5,10,12}`, `vui-mbe-{5,10,12}`.

### Fixed

- The Vue plugin and Nuxt module import the right package name (`vantaui-css`).
- **Vue / Nuxt:** the Vue plugin wires behaviours after `mount()` and after route changes, `behaviours: false` is respected, and Nuxt no longer touches the DOM before hydration.
- **Tooltips** show above modal dialogs, close on Escape, and no longer remove a component's own `::after` (meter bars, gauge dots).
- **Dropdowns** flip and shift to stay inside the viewport. `<ul>` menus lose their stray bullets.
- **Dialogs** stay open when a text selection ends on the backdrop. The drawer footer sits at the bottom.
- **`<details>`** no longer strips the padding, colour and font of its direct children.
- **Alerts** keep inline links and extra children in the text flow.
- **Carousels:** each one gets its own arrows when a page has several.
- **Bevel sizes** set by a component now apply in the `clip-path` fallback (Firefox, Safari).
- **Shell:** the closed mobile sidebar leaves the tab order, `data-layout="columns"` footers are not sticky, `.vui-aside` stacks under main on phones, and the header nav stays reachable beside a sidebar.
- **JS state:** `init(subtree)` keeps other clocks running, a new `setValue` replaces the running one, `init()` does not replay finished values, toasts honour `position` and show above an open modal, and `data-open="false"` sidebars close.
- **Visuals:** image avatars, SVGs in badges, legend swatches, toaster background, striped row hover, indeterminate checkboxes, meter percentage with `--max`, gauge dot sync, donut size on its figure, dark native controls.
- The reduced-motion rule is scoped to `.vui`.
- **Reset:** `::before` / `::after` are `border-box` as intended. Bordered decorations (meter bars, stepper markers, panel brackets) are 2px smaller, matching their declared sizes.

## 3.0.2 (2026-07-06)

### Fixed

- **App frame no longer forces a scrollbar on short pages.** The stage backdrop
  (the HUD texture on the frame's `::before`/`::after`) was a sticky, in-flow grid
  item sized `block-size: 100svh`. On a page whose content was shorter than the
  viewport it inflated the `1fr` main row to a full screen, leaving the frame
  header+footer taller than the viewport: a dead scrollbar with ~68px of empty
  scroll on a page that should have fit. The backdrop is now absolutely positioned
  (`inset: 0` on a `position: relative` frame), so it covers its frame without
  taking part in track sizing. Note: it now covers and scrolls with the frame
  rather than pinning to the viewport, so with the opt-in `.vignette`/scanlines the
  atmospheric overlay sits at the frame edges instead of holding still against the
  screen. The default hex grid looks identical.

## 3.0.0 (2026-07-06)

The semantics release: spec-conforming HTML is never punished, chrome you must
ask for is a named word, and the dev linter teaches the rest. Full rationale in
the docs; the short version: `article` = panel was the one place VantaUI's
component meaning diverged from the element's WHATWG meaning, and the carve-out
list (`:not(.vui-prose)`...) only ever grew. v3.0 inverts it once, for good.

### Breaking

| v2.x wrote | v3.0 writes |
| --- | --- |
| `<article>` (wanted a panel) | `<article class="vui-panel">` (the word works on any element; all helper words unchanged: `raised`, `glow`, `notch`, tones...) |
| `<article><data>...` stat card | `<article class="vui-panel"><data>...` (same structure, plus the word) |
| `<article class="vui-prose">` | unchanged (bare articles are neutral now; prose and panel stay exclusive) |
| `.vui-panel` primitive (plain-specificity escape hatch) | absorbed by the panel component: one name, one meaning, now inside a `.vui` scope like every component |
| `<h6>` group captions (drawer/menu/footer columns) | `<span class="label">` preferred; ANY heading level also works (no hook is level-pinned anymore) |
| `<header>` with a `<nav>`, anywhere | app bar only directly on the `.vui` root, as the frame top bar, or as a `body.vui` child; nested headers never trigger |
| `<footer>` outside article/dialog/form | same positive scoping as the header |
| section sub-zone under `<article>` | sub-zone under `.vui-panel` (a neutral article owns no padding to lighten under) |

Migration is mechanical: add `vui-panel` where a bare `<article>` wanted the
plate. Run the dev linter (`vantaui-css/lint`): it flags every spot (a panel
word without `.vui-panel`, the old `<data>` stat-card pattern) with the fix in
the message.

(Housekeeping: commit a8e8c47's title mentioned a `<sections>` element; none
ever shipped in current source. Nothing to migrate.)

### Added

- **Flow rhythm**: a bare conforming document (`main > article > section >
  h2/p/ul...`) reads with vertical rhythm, zero classes. Sibling-driven, so a
  lone `<p>` inside a component picks up nothing.
- **`.label`** works anywhere in a `.vui` scope: the non-outline group caption.
- **`vui-h1`...`vui-h6`**: the heading LOOK detached from the outline level
  (`<h2 class="vui-h4">` reads as h2, renders as h4).
- **Detached `label[for]`** gets the field-label eyebrow voice, so the
  accessible pattern for un-nestable controls looks right.
- **Invoker Commands are the documented-first open/close API**: write
  `<button commandfor="id" command="show-modal|close|toggle-popover">`
  everywhere; native engines handle it, `drawers()` polyfills it below support,
  `data-open`/`data-close` stay wired forever as the classic fallback.
- **Dev linter, grown from 5 to 15 checks**: unlabeled controls, dangling
  `label[for]`, `aria-invalid` without a description, fake buttons, nested
  interactive elements, stray list children, unnamed dialogs, dead trigger
  refs, prose in a bare `<i>`, catalog-derived sole-host words, the v2
  stat-card pattern. `npm run lint:docs` renders every docs page headless and
  fails on any finding; all four pages pass with zero.
- Forms docs spell out the WCAG 2.2 accessible field (label association,
  `aria-describedby` wiring, `aria-invalid` + error id pairing); the rating
  component's canonical markup now associates and names its radios.

### Docs

- The gallery reference is one neutral `<article>` of bare `<section>`s with a
  sequential outline; rendered demos of full-page patterns demote their
  headings via `vui-h*` while the copyable code keeps the real levels.
- Compatibility catalog: panel is a class-role trigger, plates no longer own
  the panel surface, NESTINGS and ROLES rewritten; `compat-facts.json`
  regenerated (0 hard drift).

## 2.x

See the git history and GitHub releases.
