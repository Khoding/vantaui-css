# VantaUI v4: Opt-In Extensions (`prose` & `stats`)

Extensions are standalone CSS-only bundles that slot into VantaUI's cascade layers.

## VantaProse (`vantaui-css/prose`)

Built for wikis, technical docs, and long-form articles.

```js
import 'vantaui-css/prose';
```

- **`.vui-prose`**: Grid-based readable measure (`--prose-width: 65ch`, `--bleed-width: 85ch`). Images, figures, blockquotes, and `<pre>` bleed wider automatically. Use `.vui-bleed` or `.vui-bleed-full` on any child.
- **`.vui-wiki` + `.vui-toc`**: Two-column wiki layout (`1fr` content + `15rem` sticky TOC rail from `l`/1024px up).

```html
<div class="vui-wiki">
  <article class="vui-prose">
    <h1 id="intro">System Architecture</h1>
    <p>Readable wiki copy with automatic rhythm and bleeding diagrams.</p>
    <figure><img src="arch.png" alt="Diagram" /><figcaption>Fig 1. Topology</figcaption></figure>
  </article>
  <nav class="vui-toc" aria-label="On this page">
    <span class="vui-label vui-mbe-2">Contents</span>
    <ul>
      <li><a href="#intro" data-active>System Architecture</a></li>
      <li><a href="#api">API Endpoints</a></li>
    </ul>
  </nav>
</div>
```

## VantaStats (`vantaui-css/stats`)

Pure-CSS dashboard visualizations driven by custom properties and universal `data-tone`.

```js
import 'vantaui-css/stats';
```

- **Stat Card (`.vui-stat-card`)**: Standalone KPI plate (`<small>` label, `<strong>`/`<data>` value, `<span>` footnote). Supports `data-tone`.
- **Bar Chart (`.vui-bars`)**: Vertical bars (`--vui-bars-height`, each `.vui-bar` sets `--v: 0..1` with `.vui-bar-value`, `.vui-bar-fill`, `.vui-bar-label`). Supports `data-tone`.
- **Leaderboard (`.vui-leaderboard`)**: Ranked `<ol>` of `.vui-board-row` items (`.vui-board-rank`, `.vui-board-main`, `.vui-board-head`, `.vui-board-name`, `.vui-board-count`, `.vui-board-bar` with `--v: 0..1`). Supports `data-tone`.
- **Activity Heatmap (`.vui-heatmap`)**: 7-row GitHub-style calendar grid (`--vui-cell`, `--vui-cell-gap`, children set `--level: 0..4`). Supports `data-tone`.
- **Sparkline (`.vui-sparkline`)**: Inline `<svg>` styling `.vui-spark-area`, `.vui-spark-line`, `.vui-spark-flat`. Supports `data-tone`.
- **Donut (`.vui-donut`)**: Conic-gradient ring (`--vui-donut`, `--vui-donut-size`, `--vui-donut-hole`). For a centered readout, wrap it: `<div class="vui-donut-figure"><div class="vui-donut"></div><b class="vui-donut-center">72%</b></div>`; `--vui-donut-size` can then be set on the figure.
- **Delta (`.vui-delta`)**: Trend badge (`.up`, `.down`, `.flat`).
- **Legend (`.vui-legend`)**: Swatch caption list; tone each `<li>` with `data-tone`.
