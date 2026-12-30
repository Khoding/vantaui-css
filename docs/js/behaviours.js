/* ============================================================
   optional behaviours (zero dependencies).
   The CSS is fully usable without this file. Load it only if you want
   the interactive niceties below.

   This module has no import side effects: nothing runs until you call
   init(). Framework adapters use it so the DOM is never touched before
   mount/hydration. js/vantaui.js wraps it and auto-inits.

     • Tabs:   accessible [role=tablist] / [role=tab] / [role=tabpanel]
                 wiring (click + arrow keys), panels matched by
                 aria-controls or [data-tab].
     • Meters: animate a .vui-meter / .vui-gauge from 0 to
                 [data-value] (sets the --value custom property).
     • Clock:  live HH:MM:SS into [data-vui-clock].
     • Drawers/Dialogs: data-open / data-close wiring, backdrop + outside
                 dismissal, plus an Invoker Commands polyfill
                 (commandfor/command) below native support.

   Top-layer overlays (dropdown menus, tooltips, comboboxes) are placed off
   their anchor's viewport rect and kept pinned across scroll/resize via
   trackAnchor(), so they FOLLOW the page and never close on scroll.

   API:  VantaUI.init(root?)  ·  VantaUI.setValue(el, n)  ·  VantaUI.tabs(root?)  ·  VantaUI.tooltips(root?)
   ============================================================ */

const isBrowser = typeof document !== 'undefined';

/* ---------- Tabs ---------- */
export function tabs(root = document) {
  root.querySelectorAll('[role="tablist"]').forEach(list => {
    if (list.dataset.vuiTabsReady) return;
    list.dataset.vuiTabsReady = '1';
    const tabEls = [...list.querySelectorAll('[role="tab"]')];

    const panelFor = tab => {
      const id = tab.getAttribute('aria-controls') || tab.dataset.tab;
      return id ? document.getElementById(id) : null;
    };

    const activate = (tab, focus = true) => {
      tabEls.forEach(t => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
        const panel = panelFor(t);
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
    };

    tabEls.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab, false));
      tab.addEventListener('keydown', e => {
        const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        activate(tabEls[(i + dir + tabEls.length) % tabEls.length]);
      });
    });

    if (!tabEls.some(t => t.getAttribute('aria-selected') === 'true')) {
      if (tabEls[0]) activate(tabEls[0], false);
    } else {
      activate(list.querySelector('[aria-selected="true"]'), false);
    }
  });
}

/* ---------- Animated value (meters / gauges) ---------- */
const valueFrames = new WeakMap(); // el → pending frame, so a new call replaces the running one

export function setValue(el, target, duration = 600) {
  const max = parseFloat(el.style.getPropertyValue('--max') || el.dataset.max || 100);
  const from = parseFloat(el.style.getPropertyValue('--value')) || 0;
  const to = Math.max(0, Math.min(max, target));
  cancelAnimationFrame(valueFrames.get(el));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || duration <= 0) {
    el.style.setProperty('--value', String(to));
    return;
  }
  const start = performance.now();
  const step = now => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
    // Number() drops trailing zeros: the CSS counters need "72", not "72.00"
    el.style.setProperty('--value', String(Number((from + (to - from) * eased).toFixed(2))));
    if (t < 1) valueFrames.set(el, requestAnimationFrame(step));
  };
  valueFrames.set(el, requestAnimationFrame(step));
}

// el → the data-value already animated. init() runs again on every route change;
// it must not replay a value the app has since moved on with setValue().
const revealed = new WeakMap();

function animateOnView(root = document) {
  const targets = [...root.querySelectorAll('[data-value][data-animate]')].filter(
    el => revealed.get(el) !== el.dataset.value,
  );
  if (!targets.length) return;
  targets.forEach(el => revealed.set(el, el.dataset.value));
  const reveal = el => setValue(el, parseFloat(el.dataset.value));
  if (!('IntersectionObserver' in window)) {
    targets.forEach(reveal);
    return;
  }
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          reveal(e.target);
          obs.unobserve(e.target);
        }
      });
    },
    {threshold: 0.4},
  );
  targets.forEach(el => io.observe(el));
}

/* ---------- Clock ---------- */
let clockTimer = 0;

function clocks(root = document) {
  if (!root.querySelector('[data-vui-clock]')) return;
  const pad = n => String(n).padStart(2, '0');
  // One page-wide timer that re-queries, so init(subtree) never orphans the others
  const tick = () => {
    const d = new Date();
    const t = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    document.querySelectorAll('[data-vui-clock]').forEach(el => (el.textContent = t));
  };
  tick();
  clearInterval(clockTimer);
  clockTimer = setInterval(tick, 1000);
}

/* ---------- Tooltips ----------
   One body-level #vui-tooltip serves every trigger. position:fixed at the
   document root, so it is NEVER clipped by an ancestor's overflow or
   clip-path — the whole reason it lives here instead of an ::after bubble.
   It is a manual popover, re-promoted on each show, so it also sits above any
   open modal <dialog>.
   Two flavours share it:
     • [data-tip="text"]            → a plain text bubble (textContent), with
       a zero-JS CSS ::after fallback. The quick path for a short label.
     • .vui-tip + .vui-tip-content  → a RICH bubble. The content is an
       ordinary, CSS-hidden child element (a mini .vui-sparkline / .vui-donut
       / .vui-bars, a .kv list, a heatmap day's count); its nodes are cloned
       into the body-level tip on show. A plain element (not <template>) so it
       renders the same in hand-written HTML and any framework (Vue SFCs, JSX,
       etc.), staying reactive and auto-escaped.
   A tone word on the trigger (amber/green/red) is copied onto the tip.

   Wiring is delegated: a single set of document-level listeners (installed
   once) drives every trigger via closest(), so triggers added LATER by a
   framework, htmx, or innerHTML work with no re-init. Calling tooltips()
   again is cheap and idempotent. */
let tipAnchor = null; // the trigger whose tooltip is currently open (module-wide)

function ensureTip() {
  let tip = document.getElementById('vui-tooltip');
  if (!tip) {
    tip = document.createElement('div');
    tip.id = 'vui-tooltip';
    tip.className = 'vui'; // rich content needs the scope even when <body> is not .vui
    tip.setAttribute('role', 'tooltip');
    if (typeof tip.showPopover === 'function') tip.setAttribute('popover', 'manual');
    document.body.appendChild(tip);
  }
  return tip;
}

export function tooltips(root = document) {
  let tip = ensureTip();

  // Mark the tree so the CSS-only [data-tip]::after fallback steps aside in
  // favour of the (never-clipped) body-level tip wired below.
  document.documentElement.classList.add('vui-js-tips');

  // Delegation is global; only install it once.
  if (document.__vuiTipsWired) return;
  document.__vuiTipsWired = true;

  let untrack = null;
  const GAP = 8;
  const triggerOf = node => (node && node.closest ? node.closest('[data-tip], .vui-tip') : null);

  const place = el => {
    const r = el.getBoundingClientRect();
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    // Horizontal: centre on the anchor, but keep the whole tip on-screen.
    const half = tw / 2;
    let cx = r.left + r.width / 2;
    cx = Math.max(GAP + half, Math.min(cx, window.innerWidth - GAP - half));
    // Vertical: prefer above; flip below when there isn't room (near the top).
    const below = r.top - th - GAP < 0;
    tip.classList.toggle('is-below', below);
    tip.style.left = cx + 'px';
    tip.style.top = (below ? r.bottom : r.top) + 'px';
  };

  const show = el => {
    tip = ensureTip(); // the body may have been swapped since the last show
    tipAnchor = el;
    // Rich content is a hidden .vui-tip-content child (works the same in plain
    // HTML and any framework); otherwise fall back to the data-tip string.
    const content = el.matches('.vui-tip') ? el.querySelector(':scope > .vui-tip-content') : null;
    tip.classList.toggle('is-rich', !!content);
    const tone = el.getAttribute('data-tone');
    if (tone) tip.setAttribute('data-tone', tone);
    else tip.removeAttribute('data-tone');
    if (content) tip.replaceChildren(...[...content.childNodes].map(n => n.cloneNode(true)));
    else tip.textContent = el.dataset.tip || '';
    // Re-enter the top layer last, above a dialog opened since the previous show
    if (tip.hasAttribute('popover')) {
      if (tip.matches(':popover-open')) tip.hidePopover();
      tip.showPopover();
    }
    place(el);
    tip.classList.add('is-visible');
    // Follow the anchor as the page scrolls; the tip stays open until blur/leave.
    if (untrack) untrack();
    untrack = trackAnchor(
      () => place(el),
      () => tip.classList.contains('is-visible'),
    );
  };

  const hide = () => {
    tipAnchor = null;
    tip.classList.remove('is-visible');
    if (untrack) {
      untrack();
      untrack = null;
    }
  };

  // Mouse: show when the pointer enters a trigger, hide when it leaves one.
  document.addEventListener('mouseover', e => {
    const el = triggerOf(e.target);
    if (el && el !== tipAnchor) show(el);
  });
  document.addEventListener('mouseout', e => {
    if (!tipAnchor) return;
    const to = e.relatedTarget;
    // Ignore moves that stay inside the open trigger.
    if (!to || triggerOf(to) !== tipAnchor) hide();
  });
  // Keyboard: show on focus, hide on blur (focus moving to another trigger
  // re-shows via the next focusin).
  document.addEventListener('focusin', e => {
    const el = triggerOf(e.target);
    if (el) show(el);
    else if (tipAnchor) hide();
  });
  document.addEventListener('focusout', () => {
    if (tipAnchor) hide();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && tipAnchor) hide();
  });
  // Touch/pen: a tap toggles the tip, so it is reachable without a hover.
  document.addEventListener('pointerup', e => {
    if (e.pointerType === 'mouse') return;
    const el = triggerOf(e.target);
    if (!el) return;
    if (tipAnchor === el && tip.classList.contains('is-visible')) hide();
    else show(el);
  });
  // Light-dismiss: a tap outside the open trigger closes a tap-opened tip.
  document.addEventListener(
    'pointerdown',
    e => {
      if (tipAnchor && !triggerOf(e.target)) hide();
    },
    true,
  );
}

/* ---------- Dialogs & Drawer Toggles ----------
   Two trigger APIs, one behaviour:
     • Invoker Commands (the documented-first path):
         <button commandfor="id" command="show-modal">  ·  command="close"
         ·  command="toggle-popover"
       Native engines (Chrome 135+ / FF 137+ / Safari 18.4+) dispatch these
       themselves; below support the delegated handler here polyfills the
       three commands VantaUI documents. The polyfill reads ONLY the
       attribute strings and calls showModal()/close()/togglePopover():
       never CommandEvent or .commandForElement, so the browserslist compat
       gate stays quiet by construction. Custom (--prefixed) commands are
       left alone.
     • data-open / data-close: the classic JS API, kept wired forever (it
       doubles as the below-floor fallback and also drives the non-dialog
       aside.drawer class toggle, which has no native invoker concept). */
const NATIVE_INVOKERS =
  isBrowser &&
  typeof HTMLButtonElement !== 'undefined' &&
  'commandForElement' in HTMLButtonElement.prototype;

export function drawers(root = document) {
  const targetEl = root.documentElement || root;
  if (targetEl.dataset.vuiDrawersReady) return;
  targetEl.dataset.vuiDrawersReady = '1';

  const isOutside = (dlg, e) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  // A drag that starts inside a dialog (selecting text) and ends on the backdrop
  // fires `click` on the <dialog> too. Only a press that began outside dismisses.
  let pressedInside = false;
  root.addEventListener(
    'pointerdown',
    e => {
      const dlg = e.target.closest('dialog');
      pressedInside = !!dlg && !(e.target === dlg && isOutside(dlg, e));
    },
    true,
  );

  root.addEventListener('click', e => {
    // 0. Invoker polyfill (skipped entirely where the engine is native)
    if (!NATIVE_INVOKERS) {
      const invoker = e.target.closest('[commandfor]');
      if (invoker) {
        const cmd = invoker.getAttribute('command') || '';
        const target = document.getElementById(invoker.getAttribute('commandfor'));
        if (target && cmd && cmd.indexOf('--') !== 0) {
          if (cmd === 'show-modal' && typeof target.showModal === 'function') {
            e.preventDefault();
            if (!target.open) target.showModal();
            return;
          }
          if (cmd === 'close' && typeof target.close === 'function') {
            e.preventDefault();
            target.close();
            return;
          }
          if (cmd === 'toggle-popover' && typeof target.togglePopover === 'function') {
            e.preventDefault();
            target.togglePopover();
            return;
          }
        }
      }
    }

    // 1. Trigger Open. On a sidebar, data-open is the state flag ("true", or
    //    "false" from a Vue binding), not a trigger: skip it or every click
    //    inside would stop here.
    const opener = e.target.closest(
      '[data-open]:not(.vui-sidebar, [data-open="true"], [data-open="false"])',
    );
    if (opener) {
      const targetId = opener.getAttribute('data-open');
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        if (typeof target.showModal === 'function') {
          target.showModal();
        } else {
          target.setAttribute('data-open', 'true');
          target.classList.add('is-open');
        }
      }
      return;
    }

    // 2. Trigger Close
    const closer = e.target.closest('[data-close]');
    if (closer) {
      if (closer.closest('.vui-toast')) return; // dismisses the toast, not the dialog around it
      const dlg = closer.closest('dialog');
      if (dlg) {
        e.preventDefault();
        dlg.close();
      } else {
        const sidebar = closer.closest('.vui-sidebar');
        if (sidebar) {
          e.preventDefault();
          sidebar.removeAttribute('data-open');
          sidebar.classList.remove('is-open');
        }
      }
      return;
    }

    // 3. Backdrop click closes the dialog (modals + edge drawers alike).
    //    A click on the ::backdrop reports the <dialog> itself as the target;
    //    we confirm the pointer fell outside the dialog's box so clicks on
    //    inner padding never dismiss it. Opt out with [data-no-dismiss].
    if (
      e.target.tagName === 'DIALOG' &&
      e.target.open &&
      !e.target.hasAttribute('data-no-dismiss')
    ) {
      if (!pressedInside && isOutside(e.target, e)) {
        e.target.close();
        return;
      }
    }

    // 4. Click outside non-dialog sidebar closes it
    if (!e.target.closest('.vui-sidebar')) {
      document.querySelectorAll('.vui-sidebar[data-open="true"], .vui-sidebar.is-open').forEach(sb => {
        sb.removeAttribute('data-open');
        sb.classList.remove('is-open');
      });
    }

    // 5. Drawer/Sidebar link click closes it
    const link = e.target.closest('.vui-sidebar a, dialog.vui-drawer nav a');
    if (link) {
      const dlg = link.closest('dialog');
      if (dlg) {
        setTimeout(() => dlg.close(), 80);
      } else {
        const sb = link.closest('.vui-sidebar');
        if (sb) {
          setTimeout(() => {
            sb.removeAttribute('data-open');
            sb.classList.remove('is-open');
          }, 80);
        }
      }
    }
  });
}

/* ---------- Position a top-layer popover under an anchor element ----------
   Top-layer popovers ([popover]) escape every ancestor clip-path / overflow,
   but the browser does NOT anchor them — so we place them off the anchor's
   viewport rect. position:fixed coordinates are viewport-relative, exactly
   what getBoundingClientRect returns. Call this right after showPopover() and
   again on scroll/resize while the panel is open.
     align     'start' (default) lines the panel's leading edge to the anchor;
               'end' lines the trailing edges (right-aligned dropdowns).
     gap       px gap below the anchor (default 6).
   The panel flips above the anchor when it does not fit below, and shifts
   inline to stay inside the viewport.
     matchWidth set the panel's min width to the anchor's width (comboboxes). */
export function placePopover(panel, anchor, opts = {}) {
  const {align = 'start', gap = 6, matchWidth = false} = opts;
  const EDGE = 8;
  const {clientWidth: vw, clientHeight: vh} = document.documentElement;
  const r = anchor.getBoundingClientRect();
  const s = panel.style;
  // JS owns the placement: drop the CSS anchor offsets meant for popovertarget menus
  s.setProperty('position-area', 'none');
  s.margin = '0';
  s.right = s.bottom = 'auto';
  if (matchWidth) s.minInlineSize = r.width + 'px';
  const w = panel.offsetWidth;
  const h = panel.offsetHeight;
  const roomBelow = vh - r.bottom - gap;
  const roomAbove = r.top - gap;
  const above = h > roomBelow && roomAbove > roomBelow;
  s.top = (above ? r.top - gap - h : r.bottom + gap) + 'px';
  const left = align === 'end' ? r.right - w : r.left;
  s.left = Math.max(EDGE, Math.min(left, vw - w - EDGE)) + 'px';
}

/* ---------- Keep a floating panel pinned to its anchor on scroll/resize -------
   A top-layer popover (position:fixed) or the body-level tooltip is placed once
   off the anchor's viewport rect — then the document scrolls out from under it
   and it drifts away ("stuck on the page"). Re-run the placement on every
   scroll/resize while the panel is open.
   The contract the rest of the library relies on: scrolling REPOSITIONS, it
   NEVER dismisses — so menus, tooltips and comboboxes follow the page instead of
   snapping shut. `reposition()` re-places the panel; `isOpen()` reports whether
   it is still showing; the returned stop() detaches the listeners (call it when
   the panel closes). scroll is captured (so a scroll on ANY ancestor scroller is
   seen) and passive (so it never blocks the scroll). */
export function trackAnchor(reposition, isOpen) {
  const onMove = () => {
    if (isOpen()) reposition();
    else stop();
  };
  function stop() {
    removeEventListener('scroll', onMove, true);
    removeEventListener('resize', onMove);
  }
  addEventListener('scroll', onMove, {capture: true, passive: true});
  addEventListener('resize', onMove);
  return stop;
}

/* ---------- Dropdown menus (<details class="dropdown">) ---------- */
export function menus(root = document) {
  const hasPopover = typeof HTMLElement.prototype.showPopover === 'function';

  // Upgrade <details.dropdown> panels to the Popover top layer so they escape
  // any overflow / clip-path boundaries. popover="auto" also gives light-dismiss,
  // Esc, and exclusive-open for free.
  // Runs on every menus() call (idempotent: skips already-upgraded panels) so
  // dynamically rendered dropdowns are caught even on subsequent init() calls.
  if (hasPopover) {
    (root === document ? document : root)
      .querySelectorAll('.vui details.vui-dropdown')
      .forEach(details => {
        const panel = details.querySelector(':scope > menu, :scope > nav, :scope > ul');
        const summary = details.querySelector(':scope > summary');
        if (!panel || !summary || panel.hasAttribute('popover')) return;

        panel.setAttribute('popover', 'auto');
        panel.classList.add('vui-menu');

        const placePanel = () =>
          placePopover(panel, summary, {
            align: details.getAttribute('data-align') === 'end' ? 'end' : 'start',
          });

        // Drive state via Popover API; prevent <details> native toggle.
        let untrack = null;
        // A press on the summary light-dismisses the open popover before `click`
        // fires, so remember the state at pointerdown or the click would reopen it.
        let openOnPress = false;
        summary.addEventListener('pointerdown', () => {
          openOnPress = panel.matches(':popover-open');
        });
        summary.addEventListener('click', e => {
          e.preventDefault();
          const wasOpen = e.detail > 0 && openOnPress; // detail 0 = keyboard
          openOnPress = false;
          if (panel.matches(':popover-open')) {
            panel.hidePopover();
          } else if (!wasOpen) {
            // Content of a closed <details> has no size, and `toggle` fires too late
            // to measure: open it now so placement knows the panel's box.
            details.setAttribute('open', '');
            panel.showPopover();
            placePanel();
            // Follow the trigger while the page scrolls; never close on scroll.
            untrack = trackAnchor(placePanel, () => panel.matches(':popover-open'));
          }
        });

        // Sync <details open> for CSS trigger/chevron styling, and drop the
        // scroll tracker on close (covers Esc / outside-click light-dismiss too).
        panel.addEventListener('toggle', e => {
          if (e.newState === 'open') {
            details.setAttribute('open', '');
          } else {
            details.removeAttribute('open');
            if (untrack) {
              untrack();
              untrack = null;
            }
          }
        });
      });
  }

  // Event listeners are registered only once per root (guard below).
  const target = root.documentElement || root;
  if (target.dataset.vuiMenusReady) return;
  target.dataset.vuiMenusReady = '1';

  // Fallback handlers for <details> path (browsers without Popover API).
  // Only one dropdown open at a time. `toggle` doesn't bubble, so capture it.
  document.addEventListener(
    'toggle',
    e => {
      const d = e.target;
      if (d.matches && d.matches('details.vui-dropdown') && d.open) {
        document.querySelectorAll('details.vui-dropdown[open]').forEach(o => {
          if (o !== d) o.open = false;
        });
      }
    },
    true,
  );

  document.addEventListener('click', e => {
    if (!e.target.closest('details.vui-dropdown')) {
      document.querySelectorAll('details.vui-dropdown[open]').forEach(o => (o.open = false));
      return;
    }
    const item = e.target.closest('details.vui-dropdown a, details.vui-dropdown button');
    if (item && !e.target.closest('summary')) {
      const d = item.closest('details.vui-dropdown');
      if (d)
        setTimeout(() => {
          // Upgraded panels: hide the popover itself (its toggle event syncs `open`)
          const panel = hasPopover && d.querySelector(':scope > [popover]');
          if (panel && panel.matches(':popover-open')) panel.hidePopover();
          else d.open = false;
        }, 80);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('details.vui-dropdown[open]');
    if (!open) return;
    open.open = false;
    const summary = open.querySelector(':scope > summary');
    if (summary) summary.focus();
  });
}

/* ---------- Toolbars: roving tabindex for [role="toolbar"] ---------- */
export function toolbars(root = document) {
  root.querySelectorAll('[role="toolbar"]').forEach(bar => {
    if (bar.dataset.vuiToolbarReady) return;
    bar.dataset.vuiToolbarReady = '1';

    const items = () =>
      [...bar.querySelectorAll('button, a[href], select, [tabindex]')].filter(
        el => !el.disabled && el.offsetParent !== null,
      );

    const setStop = active => items().forEach(el => (el.tabIndex = el === active ? 0 : -1));

    const list = items();
    if (list.length) setStop(list[0]);

    bar.addEventListener('keydown', e => {
      const vertical = bar.getAttribute('data-orientation') === 'vertical';
      const fwd = vertical ? 'ArrowDown' : 'ArrowRight';
      const back = vertical ? 'ArrowUp' : 'ArrowLeft';
      const cur = items();
      const i = cur.indexOf(document.activeElement);
      if (i === -1) return;
      let n;
      if (e.key === fwd) n = (i + 1) % cur.length;
      else if (e.key === back) n = (i - 1 + cur.length) % cur.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = cur.length - 1;
      else return;
      e.preventDefault();
      setStop(cur[n]);
      cur[n].focus();
    });

    // keep the most recently focused control as the single tab stop
    bar.addEventListener('focusin', e => {
      if (items().includes(e.target)) setStop(e.target);
    });
  });
}

/* ---------- Toast / snackbar ---------- */
// The modal the user is in, if any. Everything outside it is inert.
function currentModal() {
  const modals = [...document.querySelectorAll('dialog:modal')];
  const active = document.activeElement;
  return modals.findLast(d => d.contains(active)) || modals.at(-1) || null;
}

// One region per position. With no position asked for, a region you placed in the
// markup wins; otherwise the default (bottom-end) one is used.
// While a modal is open the region lives inside it, as a manual popover: on the
// page it would sit behind the backdrop, and its dismiss button would be inert.
function ensureToaster(position) {
  const regions = [...document.querySelectorAll('.vui.vui-toaster, .vui .vui-toaster')];
  const at = r => r.getAttribute('data-position') || 'bottom-end';
  const onPage = regions.filter(r => !r.hasAttribute('popover'));
  const modal = typeof HTMLElement.prototype.showPopover === 'function' ? currentModal() : null;

  const placed = !position && onPage.find(r => !r.hasAttribute('data-vui-auto'));
  if (placed && (!modal || modal.contains(placed))) return placed;

  const where = position || (placed ? at(placed) : 'bottom-end');
  const candidates = modal ? regions.filter(r => r.parentNode === modal) : onPage;
  let region = candidates.find(r => at(r) === where);
  if (region) return region;

  region = document.createElement('div');
  region.className = 'vui vui-toaster';
  region.setAttribute('data-vui-auto', '');
  region.setAttribute('data-position', where);
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'false');
  if (!modal) {
    document.body.appendChild(region);
    return region;
  }
  region.setAttribute('popover', 'manual');
  modal.appendChild(region);
  region.showPopover();
  modal.addEventListener(
    'close',
    () => {
      region.remove();
      // Hand unfinished toasts back to the page (or to the modal underneath)
      if (region.children.length) ensureToaster(position).append(...region.children);
    },
    {once: true},
  );
  return region;
}

export function toast(message, options = {}) {
  if (!isBrowser) return null;
  if (typeof options === 'string') options = {tone: options};
  const {
    tone = '',
    title = '',
    duration = 4000,
    role = 'status',
    dismissible = true,
    position = '',
  } = options;

  const region = ensureToaster(position);
  const el = document.createElement('div');
  el.className = 'vui-toast';
  if (tone) el.setAttribute('data-tone', tone);
  el.setAttribute('role', role === 'alert' ? 'alert' : 'status');

  const body = document.createElement('div');
  if (title) {
    const strong = document.createElement('strong');
    strong.textContent = title;
    body.appendChild(strong);
  }
  body.appendChild(document.createTextNode(message == null ? '' : String(message)));
  el.appendChild(body);

  let timer;
  const dismiss = () => {
    if (el.dataset.leaving) return;
    el.dataset.leaving = '1';
    clearTimeout(timer);
    el.classList.add('is-leaving');
    const done = () => el.remove();
    el.addEventListener('animationend', done, {once: true});
    setTimeout(done, 400);
  };

  if (dismissible) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-icon', '');
    btn.setAttribute('data-size', 'sm');
    btn.setAttribute('aria-label', 'Dismiss');
    btn.setAttribute('data-close', '');
    btn.innerHTML = '<span class="vui-icon" aria-hidden="true">close</span>';
    btn.addEventListener('click', dismiss);
    el.appendChild(btn);
  }

  region.appendChild(el);
  if (duration > 0) timer = setTimeout(dismiss, duration);

  return {el, dismiss};
}

/* ---------- Carousel controls (graceful fallback) ---------- */
/* Browsers WITH the native CSS carousel (Chrome 135+) grow ::scroll-button
   arrows and a ::scroll-marker dot row on their own — no JS, the better path.
   Browsers WITHOUT it (Firefox / Safari today) get none of that, so a `.clean`
   carousel with its scrollbar hidden can be impossible to navigate. Only there,
   inject matching prev/next buttons and one dot per slide as real DOM; CSS
   styles them under `@supports not (scroll-marker-group: after)`. This is a
   no-op when the native API exists. Without this file the strip still scrolls,
   swipes and takes keyboard focus — nothing here is required, it restores parity. */
export function carousels(root = document) {
  // Native CSS carousel present → the UA already draws arrows + dots. Leave it.
  if (window.CSS && CSS.supports('scroll-marker-group: after')) return;

  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const scope = root === document ? document : root;

  const icon = glyph => {
    const span = document.createElement('span');
    span.className = 'vui-icon';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = glyph;
    return span;
  };
  const button = (cls, label, glyph) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-label', label);
    b.appendChild(icon(glyph));
    return b;
  };

  scope.querySelectorAll('.vui .vui-carousel, .vui.vui-carousel').forEach(track => {
    if (track.dataset.vuiCarouselReady) return;
    track.dataset.vuiCarouselReady = '1';

    const slides = [...track.children];
    if (!slides.length) return;

    // Wrap the scroller so arrows can overlap its edges without being clipped by
    // its own overflow. The shell takes the carousel's place in the flow.
    const shell = document.createElement('div');
    shell.className = 'vui-carousel-shell';
    track.parentNode.insertBefore(shell, track);
    shell.appendChild(track);

    // Nearest slide to the track's leading edge (works in any positioning context).
    const current = () => {
      const base = track.getBoundingClientRect().left;
      let best = 0;
      let min = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.getBoundingClientRect().left - base);
        if (d < min) {
          min = d;
          best = i;
        }
      });
      return best;
    };
    const goto = i => {
      const slide = slides[Math.max(0, Math.min(slides.length - 1, i))];
      const delta = slide.getBoundingClientRect().left - track.getBoundingClientRect().left;
      track.scrollBy({left: delta, behavior});
    };

    let prev = null;
    let next = null;
    if (!track.hasAttribute('data-no-arrows')) {
      prev = button('vui-carousel-prev', 'Previous', 'chevron_left');
      next = button('vui-carousel-next', 'Next', 'chevron_right');
      prev.addEventListener('click', () => goto(current() - 1));
      next.addEventListener('click', () => goto(current() + 1));
      shell.append(prev, next);
    }

    let dots = [];
    if (!track.hasAttribute('data-no-dots')) {
      const group = document.createElement('div');
      group.className = 'vui-carousel-dots';
      group.setAttribute('aria-label', 'Choose slide');
      dots = slides.map((s, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'vui-carousel-dot';
        dot.setAttribute('aria-label', `Slide ${i + 1}`);
        dot.addEventListener('click', () => goto(i));
        group.appendChild(dot);
        return dot;
      });
      shell.appendChild(group);
    }

    // Reflect the current slide on the dots, and disable arrows at the ends.
    const sync = () => {
      const i = current();
      dots.forEach((dot, j) => {
        const on = j === i;
        dot.classList.toggle('is-current', on);
        if (on) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
    };

    let raf = 0;
    track.addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(sync);
      },
      {passive: true},
    );
    addEventListener('resize', sync);
    sync();
  });
}

/* ---------- Init everything ---------- */
export function init(root = document) {
  if (!isBrowser) return;
  tabs(root);
  animateOnView(root);
  clocks(root);
  drawers(root);
  tooltips(root);
  menus(root);
  toolbars(root);
  carousels(root);
}

const VantaUI = {
  init,
  tabs,
  setValue,
  drawers,
  tooltips,
  menus,
  placePopover,
  trackAnchor,
  toolbars,
  carousels,
  toast,
};
export default VantaUI;
