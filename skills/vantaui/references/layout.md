# VantaUI v4: Layout, Shell & Utilities

## App Shell (`.vui-shell`)

Works at any DOM depth (body, Vue `#app`, Nuxt `#__nuxt`, or nested demo boxes).

```html
<div class="vui vui-shell" data-layout="inset" data-backdrop="grid">
  <header class="vui-header">...</header>
  <aside class="vui-sidebar">...</aside>   <!-- or <nav class="vui-rail"> -->
  <main class="vui-main">...</main>
  <aside class="vui-aside">...</aside>     <!-- optional right inspector; stacks under main on phones -->
  <footer class="vui-footer">...</footer>  <!-- or <nav class="vui-bottombar"> -->
</div>
```

- `data-layout="inset"`: Full-height sidebar/rail beside the header on `m` (768px) and up.
- `data-backdrop="grid | vignette | none"`: Stage backdrop (default `grid`).
- Width knobs: `--sidebar-width` (default `16.5rem`), `--aside-width` (default `16.5rem`), `--frame-header-h` (`60px`, `76px` for tall header).

## Containers & Sections

- `.vui-container`: Centered max-width wrapper (`data-size="narrow | wide | fluid"`).
- `.vui-section`: Banded content zone with hairline divider and scroll-margin (`data-flush` removes top border, `data-surface="inset"` adds recessed background). Bare `<section>` is untouched.

## Flex Composites

- `.vui-stack`: Vertical flex (`gap: var(--space-4)`).
- `.vui-row`: Horizontal flex (`align-items: center`, `gap: var(--space-4)`).
  - `data-wrap`: Enables wrapping.
  - `data-stack="sm | md | lg"`: Automatically stacks vertically below that breakpoint.
- `.vui-cluster`: Wrapping horizontal flex (`gap: var(--space-3)`).
- `.vui-between`: Space-between wrapping row (`gap: var(--space-4)`).
- `.vui-center`: Centered CSS Grid (`place-items: center`).
- `.vui-spacer`: `flex: 1 1 auto`.

## Grids

### Auto Grid (reach for this first)
```html
<div class="vui-autogrid" style="--vui-min: 16rem">...</div>
<div class="vui-autogrid" data-fit style="--vui-min: 14rem">...</div>
```

### 12-Column Grid (asymmetric dashboard splits)
Breakpoints: `s` (36rem/576px), `m` (48rem/768px), `l` (64rem/1024px), `xl` (80rem/1280px).
Children default to 12 columns on mobile; override with `vui-s1..12`, `vui-m1..12`, `vui-l1..12`, `vui-xl1..12`.

```html
<div class="vui-grid">
  <article class="vui-panel vui-m6 vui-l8 vui-xl9">Primary chart</article>
  <article class="vui-panel vui-m6 vui-l4 vui-xl3">Sidebar metrics</article>
</div>
```

## Visibility & Spacing Utilities

- Responsive show/hide: `.vui-from-{s,m,l,xl}`, `.vui-until-{s,m,l,xl}`.
- Spacing (4px multiplier: `0, 1, 2, 3, 4, 5, 6, 8, 10, 12`):
  - `vui-gap-{N}`
  - `vui-p-{N}`, `vui-pi-{N}`, `vui-pb-{N}`
  - `vui-m-{N}`, `vui-m-auto`, `vui-mi-auto`, `vui-mis-auto`, `vui-mie-auto`
  - `vui-mb-{N}`, `vui-mbs-{N}`, `vui-mbe-{N}`
- Display/flex: `vui-block`, `vui-flex`, `vui-inline-flex`, `vui-grid-d`, `vui-hidden`, `vui-sr-only`, `vui-flex-row`, `vui-flex-col`, `vui-wrap`, `vui-flex-1`, `vui-items-*`, `vui-justify-*`, `vui-w-full`, `vui-h-full`, `vui-min-w-0`.
- Typography: `vui-h1..h6`, `vui-display`, `vui-title`, `vui-heading`, `vui-mono`, `vui-readout`, `vui-label`, `vui-eyebrow`, `vui-signal`, `vui-text-{primary,secondary,muted,faint,accent,info,warn,danger,success}`, `vui-text-{2xs..5xl}`, `vui-truncate`.
- Surfaces & shapes: `vui-bg-{void,base,raised,panel,inset,grid,scan,hud}`, `vui-border`, `vui-border-strong`, `vui-border-accent`, `vui-chamfer`, `vui-notch`, `vui-brackets`, `vui-rule`.
