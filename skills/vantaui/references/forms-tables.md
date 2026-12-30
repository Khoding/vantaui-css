# VantaUI v4: Forms & Tables

## Forms

Native controls inside `.vui` style automatically with zero classes.

```html
<form>
  <div class="vui-row" data-stack="sm">
    <label>
      Callsign
      <input type="text" placeholder="RAVEN-1" required />
      <small>Uppercase alphanumeric ID.</small>
    </label>
    <label>
      Sector
      <select>
        <option>EU-WEST</option>
        <option>US-EAST</option>
      </select>
    </label>
  </div>

  <label>
    Access Token
    <input type="text" aria-invalid="true" aria-describedby="tok-err" />
    <small id="tok-err" data-tone="danger">Token expired.</small>
  </label>

  <fieldset>
    <legend>Permissions</legend>
    <label><input type="checkbox" checked /> Read telemetry</label>
    <label><input type="checkbox" role="switch" checked /> Auto-remediate</label>
  </fieldset>

  <label>
    Threshold
    <input type="range" min="0" max="100" value="75" />
    <output>75%</output>
  </label>

  <footer>
    <button type="button" data-variant="ghost">Cancel</button>
    <button type="submit">Save Changes</button>
  </footer>
</form>
```

- **Field wrapper**: Either `<label>Title <input></label>`, `<label><span>Title</span><input></label>`, or `<div class="vui-field">` with `<label for="id">`.
- **Search form**: `<form role="search">` lays out inline (input + button).
- **Combobox**: Pair `<input role="combobox">` with `<ul popover="manual" class="vui-listbox" role="listbox"><li role="option">...</li></ul>` and position via `VantaUI.placePopover(list, input, { matchWidth: true })`.

## Tables

Tables default to `table-layout: auto` so columns size naturally to their content. Wrap wide tables in `.vui-table-scroll` for chamfered horizontal scrolling.

```html
<div class="vui-table-scroll">
  <table data-density="compact" data-striped>
    <thead>
      <tr>
        <th>Service</th>
        <th>Status</th>
        <th data-num>CPU</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>api-gateway</td>
        <td><span class="vui-badge" data-tone="success">Healthy</span></td>
        <td data-num>18%</td>
      </tr>
      <tr data-tone="danger">
        <td>ingest-worker</td>
        <td><span class="vui-badge" data-tone="danger">Down</span></td>
        <td data-num>0%</td>
      </tr>
    </tbody>
  </table>
</div>
```

- `<table>` attributes: `data-layout="fixed"`, `data-density="compact"`, `data-nowrap`, `data-surface="opaque"`, `data-striped`.
- `<tr>` attribute: `data-tone="accent | info | warn | danger | success | muted"`.
- `<th>` / `<td>` attribute: `data-num` (right-aligned tabular numbers).
