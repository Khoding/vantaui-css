/* ============================================================
   VantaUI dev linter — live "bad HTML / bad combination" hints.

   A DEVELOPMENT-ONLY companion: it walks the rendered DOM and flags the
   mistakes VantaUI's semantic-first design can't style its way out of.
   Structural / a11y (universal HTML): two <h1>, a skipped heading level,
   an <img> with no alt, a stray [role="tab"], an unlabeled form control, a
   dangling label[for], aria-invalid without a resolvable description, a
   div/span acting as a button, interactive elements nested in each other,
   stray list children, a <dialog> with no accessible name, a trigger
   pointing at a missing id, prose written into a bare <i> (an icon slot).
   VantaUI-specific (catalog-derived): helper-word conflicts (two mutually
   exclusive words on one element, e.g. `fill ghost`) and sole-host words
   missing their trigger class (e.g. `raised` on an <article> without
   .vui-panel, the classic v2 to v3 migration slip).

   It is the JS half of the dev tooling; the CSS half (vantaui-css/dev) paints
   the flags. Each offender gets `data-vui-lint="<message>"` (which the dev CSS
   outlines + labels) and a `console.warn(message, node)` you can click to the
   live element. Nothing here runs automatically and nothing ships in the core
   `init()` — you opt in:

     import {lint} from 'vantaui-css/lint';
     lint();                       // one pass over document
     lint(document, {observe:true}); // re-lint on DOM changes (SPA)

   The mutex rules come from js/vantaui-lint-rules.js, generated from the
   catalog (docs/compat-data.js). Structural rules are universal HTML/a11y and
   need no data. A runtime DOM linter can point at the rendered node but cannot
   map back to a framework source line (.vue/.jsx) — that is by design.

   js/vantaui-lint.js is the source of truth; never edit a generated build of it.
   ============================================================ */
import {MUTEX_GROUPS, SOLE_HOST_WORDS} from './vantaui-lint-rules.js';

const isBrowser = typeof document !== 'undefined';
const ATTR = 'data-vui-lint';

// One observer per root so observe:true is idempotent.
const observers = new WeakMap();

function flag(node, message, found) {
  if (node.getAttribute(ATTR)) return; // first finding per node wins the label
  node.setAttribute(ATTR, message);
  found.push({node, message});
  console.warn('[vui-lint] ' + message, node);
}

/** Remove all lint markers under `root` (does not touch console output). */
export function clear(root = document) {
  if (!isBrowser) return;
  const scope = root.nodeType ? root : document;
  scope.querySelectorAll('[' + ATTR + ']').forEach(n => n.removeAttribute(ATTR));
}

/**
 * Lint the DOM under `root`. Returns the list of findings ({node, message}).
 * @param {Node} [root=document]
 * @param {{observe?:boolean}} [opts]
 */
export function lint(root = document, opts = {}) {
  if (!isBrowser) return [];
  const scope = root.nodeType ? root : document;
  const q = sel => Array.from(scope.querySelectorAll(sel));
  const found = [];
  clear(scope);

  // --- Structural / a11y (universal, no catalog data) ---

  // More than one top-level heading.
  const h1s = q('h1');
  if (h1s.length > 1) {
    h1s.slice(1).forEach(h => flag(h, 'Multiple <h1> on the page — use a single top-level heading.', found));
  }

  // Skipped heading level (e.g. h2 followed by h4) in document order.
  // Two valid fixes, so the message names both: renumber the heading if it is
  // real outline content, or swap to a .label span if it is only a group
  // caption (drawer/menu/footer group titles are styled either way).
  let prev = 0;
  q('h1, h2, h3, h4, h5, h6').forEach(h => {
    const lvl = Number(h.tagName[1]);
    if (prev && lvl > prev + 1) {
      flag(h, `Heading level skipped (h${prev} → h${lvl}). Renumber to h${prev + 1}, or use <span class="label"> if this is a group caption, not an outline entry.`, found);
    }
    prev = lvl;
  });

  // Images without an alt attribute (decorative images still need alt="").
  q('img:not([alt])').forEach(img => flag(img, '<img> is missing an alt attribute (use alt="" if decorative).', found));

  // A tab outside its tablist has no keyboard semantics.
  q('[role="tab"]').forEach(t => {
    if (!t.closest('[role="tablist"]')) {
      flag(t, '[role="tab"] is not inside a [role="tablist"].', found);
    }
  });

  // Icon-only buttons (a lone <i>/<svg>/<img> child): VantaUI squares them
  // when they carry an aria-label, and an icon-only control needs an
  // accessible name anyway. Flag both halves of that contract.
  q('.vui button:not(nav button), .vui .button:not(nav .button)').forEach(b => {
    const els = b.children;
    if (els.length !== 1 || !/^(I|SVG|IMG)$/i.test(els[0].tagName)) return;
    const text = Array.from(b.childNodes)
      .filter(n => n.nodeType === 3)
      .map(n => n.textContent)
      .join('')
      .trim();
    const label = b.getAttribute('aria-label');
    if (!text && !label && !b.getAttribute('aria-labelledby')) {
      flag(b, 'Icon-only button has no accessible name — add aria-label (which also triggers the square icon style).', found);
    } else if (text && label) {
      flag(b, 'Button has visible text AND aria-label — assistive tech reads only the label, and VantaUI squares it. Drop the aria-label, or move the text into a .vui-sr-only span.', found);
    }
  });

  // A visible, focusable form control with no accessible name. Wrapping
  // <label>, label[for] to its id, or aria-label(ledby) all count.
  q('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]), select, textarea').forEach(c => {
    if (c.closest('label')) return;
    if (c.getAttribute('aria-label') || c.getAttribute('aria-labelledby')) return;
    if (c.id && scope.querySelector(`label[for="${CSS.escape(c.id)}"]`)) return;
    flag(c, 'Form control has no label. Wrap it in a <label>, point a <label for> at its id, or add aria-label.', found);
  });

  // A label[for] pointing at nothing labels nothing.
  q('label[for]').forEach(l => {
    const id = l.getAttribute('for');
    if (id && !scope.querySelector(`#${CSS.escape(id)}`)) {
      flag(l, `label[for="${id}"] points at no element. Match it to the control's id.`, found);
    }
  });

  // aria-invalid needs the error text programmatically attached, or screen
  // readers announce "invalid" with no reason (WCAG 3.3.1/3.3.3).
  q('[aria-invalid="true"]').forEach(c => {
    const refs = ((c.getAttribute('aria-describedby') || '') + ' ' + (c.getAttribute('aria-errormessage') || ''))
      .split(/\s+/)
      .filter(Boolean);
    if (!refs.some(id => scope.querySelector(`#${CSS.escape(id)}`))) {
      flag(c, 'aria-invalid="true" without a resolvable aria-describedby/aria-errormessage. Point one at the visible error text (e.g. <small class="error" id="...">).', found);
    }
  });

  // A div/span acting as a button has no focus, no keyboard, no role.
  q('div[onclick], span[onclick], [role="button"]').forEach(n => {
    if (/^(BUTTON|A|INPUT|SUMMARY)$/.test(n.tagName)) return;
    flag(n, `<${n.tagName.toLowerCase()}> acting as a button. Use <button> (or commandfor/command for open and close): focus and keyboard come free.`, found);
  });

  // Interactive elements must not nest (unreachable for keyboard/AT users).
  q('a a, a button, button a, button button, label label').forEach(n => {
    flag(n, 'Interactive element nested inside another interactive element. Split them.', found);
  });
  q('label').forEach(l => {
    if (l.querySelectorAll('input, select, textarea').length > 1) {
      flag(l, 'A <label> wraps more than one control. One label labels exactly one control.', found);
    }
  });

  // Lists accept only <li> children; a <dl> accepts <dt>/<dd>/<div> groups.
  q('ul, ol').forEach(l => {
    Array.from(l.children).forEach(c => {
      if (!/^(LI|TEMPLATE|SCRIPT)$/.test(c.tagName)) {
        flag(c, `<${c.tagName.toLowerCase()}> as a direct child of <${l.tagName.toLowerCase()}>. Lists accept only <li> children.`, found);
      }
    });
  });
  q('dl').forEach(l => {
    Array.from(l.children).forEach(c => {
      if (!/^(DT|DD|DIV|TEMPLATE|SCRIPT)$/.test(c.tagName)) {
        flag(c, `<${c.tagName.toLowerCase()}> as a direct child of <dl>. A <dl> accepts only <dt>, <dd>, or <div> group children.`, found);
      }
    });
  });

  // A dialog with no accessible name is announced as just "dialog".
  q('dialog').forEach(d => {
    if (!d.getAttribute('aria-label') && !d.getAttribute('aria-labelledby')) {
      flag(d, '<dialog> has no accessible name. Add aria-label, or aria-labelledby pointing at its heading.', found);
    }
  });

  // A trigger pointing at a missing id opens nothing (invoker or classic).
  q('[commandfor], [data-open]').forEach(b => {
    const id = b.getAttribute('commandfor') || b.getAttribute('data-open');
    if (id && !scope.querySelector(`#${CSS.escape(id)}`)) {
      flag(b, `Trigger points at "#${id}" but no such element exists.`, found);
    }
  });

  // Prose in a bare <i>: inside .vui a classless <i> is the icon element
  // (Material Symbols ligature), so real text renders as garbage glyphs.
  // Icon names are single lowercase snake_case tokens; whitespace between
  // words or uppercase means someone wanted italics.
  q('i:not([class])').forEach(i => {
    if (!i.closest('.vui')) return;
    const t = (i.textContent || '').trim();
    if (/\s/.test(t) || /[A-Z]/.test(t)) {
      flag(i, 'Bare <i> is the icon element in VantaUI (renders a Material Symbols ligature). Use <em> for emphasis text.', found);
    }
  });

  // --- VantaUI helper-word conflicts (catalog-derived) ---
  // Only inside a .vui scope, where the helper words mean something.
  q('[class]').forEach(node => {
    if (!node.closest('.vui')) return;
    const list = node.classList;
    for (const group of MUTEX_GROUPS) {
      const hits = group.filter(w => list.contains(w));
      if (hits.length >= 2) {
        flag(node, `Conflicting helper words "${hits.join(' ')}" on one element — pick one.`, found);
        break; // one conflict message per node is enough
      }
    }
    // Sole-host words (catalog-derived): a word that belongs to exactly one
    // class-triggered component styles nothing without that class. Catches
    // the v2 to v3 migration slip: panel words on a now-neutral <article>.
    for (const word in SOLE_HOST_WORDS) {
      if (list.contains(word) && !list.contains(SOLE_HOST_WORDS[word])) {
        flag(node, `"${word}" does nothing here without .${SOLE_HOST_WORDS[word]} on the same element.`, found);
        break;
      }
    }
  });

  // The old zero-class stat-card pattern: a direct <data> child made a bare
  // <article> a stat card before v3.0; the plate is named now.
  q('article:not(.vui-panel) > data').forEach(d => {
    if (!d.closest('.vui')) return;
    flag(d.parentElement, 'This looks like a v2 stat card (a direct <data> child). Bare <article> is neutral as of v3.0: add class="vui-panel" to get the plate back.', found);
  });

  // --- Optional live mode for SPAs ---
  if (opts.observe && window.MutationObserver && !observers.has(scope)) {
    let queued = false;
    const obs = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        lint(scope); // re-pass; observer already registered, so no re-arm
      });
    });
    const target = scope.nodeType === 9 ? scope.documentElement : scope;
    obs.observe(target, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
    observers.set(scope, obs);
  }

  return found;
}

/** Stop live linting started with observe:true and clear markers. */
export function stop(root = document) {
  if (!isBrowser) return;
  const scope = root.nodeType ? root : document;
  const obs = observers.get(scope);
  if (obs) {
    obs.disconnect();
    observers.delete(scope);
  }
  clear(scope);
}

const VantaUILint = {lint, clear, stop};
if (isBrowser) window.vuiLint = lint;
export default VantaUILint;
