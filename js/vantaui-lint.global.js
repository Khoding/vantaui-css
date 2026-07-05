/* GENERATED from js/vantaui-lint.js by scripts/build.mjs — do not edit by hand.
   DEV-ONLY dev linter: <script src="vantaui-lint.global.js"> exposes window.vuiLint.
   Never ship to production. Pair with the dev CSS layer (dist/ext/dev.css). */
(() => {
  // js/vantaui-lint-rules.js
  var MUTEX_GROUPS = [
    ["amber", "cyan", "green", "neutral", "red"],
    ["amber", "cyan", "green", "red"],
    ["amber", "danger", "secure"],
    ["amber", "green", "red"],
    ["bleed", "bleed-full"],
    ["bottom", "left", "right"],
    ["busy", "idle", "offline", "online"],
    ["circle", "text"],
    ["columns", "status"],
    ["compact", "relaxed"],
    ["dim", "vivid"],
    ["down", "flat", "up"],
    ["fill", "ghost"],
    ["flat", "inset", "raised", "stage"],
    ["float", "glow"],
    ["full", "peek"],
    ["hex", "round"],
    ["info", "secure", "threat", "warn"],
    ["large", "small"],
    ["left", "right"],
    ["vui-bleed", "vui-bleed-full"],
    ["vui-container--fluid", "vui-container--narrow"],
    ["vui-dot--cyan", "vui-dot--threat", "vui-dot--warn"]
  ];
  var SOLE_HOST_WORDS = {
    "raised": "vui-panel",
    "stage": "vui-panel",
    "notch": "vui-panel",
    "brackets": "vui-panel",
    "dim": "vui-panel",
    "vivid": "vui-panel",
    "linked": "vui-panel",
    "neutral": "badge",
    "solid": "badge",
    "dot": "badge",
    "round": "avatar",
    "hex": "avatar",
    "online": "avatar",
    "busy": "avatar",
    "idle": "avatar",
    "offline": "avatar",
    "clean": "carousel",
    "no-arrows": "carousel",
    "no-dots": "carousel",
    "text": "skeleton",
    "circle": "skeleton",
    "last": "skeleton",
    "up": "vui-delta",
    "down": "vui-delta"
  };

  // js/vantaui-lint.js
  var isBrowser = typeof document !== "undefined";
  var ATTR = "data-vui-lint";
  var observers = /* @__PURE__ */ new WeakMap();
  function flag(node, message, found) {
    if (node.getAttribute(ATTR)) return;
    node.setAttribute(ATTR, message);
    found.push({ node, message });
    console.warn("[vui-lint] " + message, node);
  }
  function clear(root = document) {
    if (!isBrowser) return;
    const scope = root.nodeType ? root : document;
    scope.querySelectorAll("[" + ATTR + "]").forEach((n) => n.removeAttribute(ATTR));
  }
  function lint(root = document, opts = {}) {
    if (!isBrowser) return [];
    const scope = root.nodeType ? root : document;
    const q = (sel) => Array.from(scope.querySelectorAll(sel));
    const found = [];
    clear(scope);
    const h1s = q("h1");
    if (h1s.length > 1) {
      h1s.slice(1).forEach((h) => flag(h, "Multiple <h1> on the page \u2014 use a single top-level heading.", found));
    }
    let prev = 0;
    q("h1, h2, h3, h4, h5, h6").forEach((h) => {
      const lvl = Number(h.tagName[1]);
      if (prev && lvl > prev + 1) {
        flag(h, `Heading level skipped (h${prev} \u2192 h${lvl}). Renumber to h${prev + 1}, or use <span class="label"> if this is a group caption, not an outline entry.`, found);
      }
      prev = lvl;
    });
    q("img:not([alt])").forEach((img) => flag(img, '<img> is missing an alt attribute (use alt="" if decorative).', found));
    q('[role="tab"]').forEach((t) => {
      if (!t.closest('[role="tablist"]')) {
        flag(t, '[role="tab"] is not inside a [role="tablist"].', found);
      }
    });
    q(".vui button:not(nav button), .vui .button:not(nav .button)").forEach((b) => {
      const els = b.children;
      if (els.length !== 1 || !/^(I|SVG|IMG)$/i.test(els[0].tagName)) return;
      const text = Array.from(b.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
      const label = b.getAttribute("aria-label");
      if (!text && !label && !b.getAttribute("aria-labelledby")) {
        flag(b, "Icon-only button has no accessible name \u2014 add aria-label (which also triggers the square icon style).", found);
      } else if (text && label) {
        flag(b, "Button has visible text AND aria-label \u2014 assistive tech reads only the label, and VantaUI squares it. Drop the aria-label, or move the text into a .vui-sr-only span.", found);
      }
    });
    q('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]), select, textarea').forEach((c) => {
      if (c.closest("label")) return;
      if (c.getAttribute("aria-label") || c.getAttribute("aria-labelledby")) return;
      if (c.id && scope.querySelector(`label[for="${CSS.escape(c.id)}"]`)) return;
      flag(c, "Form control has no label. Wrap it in a <label>, point a <label for> at its id, or add aria-label.", found);
    });
    q("label[for]").forEach((l) => {
      const id = l.getAttribute("for");
      if (id && !scope.querySelector(`#${CSS.escape(id)}`)) {
        flag(l, `label[for="${id}"] points at no element. Match it to the control's id.`, found);
      }
    });
    q('[aria-invalid="true"]').forEach((c) => {
      const refs = ((c.getAttribute("aria-describedby") || "") + " " + (c.getAttribute("aria-errormessage") || "")).split(/\s+/).filter(Boolean);
      if (!refs.some((id) => scope.querySelector(`#${CSS.escape(id)}`))) {
        flag(c, 'aria-invalid="true" without a resolvable aria-describedby/aria-errormessage. Point one at the visible error text (e.g. <small class="error" id="...">).', found);
      }
    });
    q('div[onclick], span[onclick], [role="button"]').forEach((n) => {
      if (/^(BUTTON|A|INPUT|SUMMARY)$/.test(n.tagName)) return;
      flag(n, `<${n.tagName.toLowerCase()}> acting as a button. Use <button> (or commandfor/command for open and close): focus and keyboard come free.`, found);
    });
    q("a a, a button, button a, button button, label label").forEach((n) => {
      flag(n, "Interactive element nested inside another interactive element. Split them.", found);
    });
    q("label").forEach((l) => {
      if (l.querySelectorAll("input, select, textarea").length > 1) {
        flag(l, "A <label> wraps more than one control. One label labels exactly one control.", found);
      }
    });
    q("ul, ol").forEach((l) => {
      Array.from(l.children).forEach((c) => {
        if (!/^(LI|TEMPLATE|SCRIPT)$/.test(c.tagName)) {
          flag(c, `<${c.tagName.toLowerCase()}> as a direct child of <${l.tagName.toLowerCase()}>. Lists accept only <li> children.`, found);
        }
      });
    });
    q("dl").forEach((l) => {
      Array.from(l.children).forEach((c) => {
        if (!/^(DT|DD|DIV|TEMPLATE|SCRIPT)$/.test(c.tagName)) {
          flag(c, `<${c.tagName.toLowerCase()}> as a direct child of <dl>. A <dl> accepts only <dt>, <dd>, or <div> group children.`, found);
        }
      });
    });
    q("dialog").forEach((d) => {
      if (!d.getAttribute("aria-label") && !d.getAttribute("aria-labelledby")) {
        flag(d, "<dialog> has no accessible name. Add aria-label, or aria-labelledby pointing at its heading.", found);
      }
    });
    q("[commandfor], [data-open]").forEach((b) => {
      const id = b.getAttribute("commandfor") || b.getAttribute("data-open");
      if (id && !scope.querySelector(`#${CSS.escape(id)}`)) {
        flag(b, `Trigger points at "#${id}" but no such element exists.`, found);
      }
    });
    q("i:not([class])").forEach((i) => {
      if (!i.closest(".vui")) return;
      const t = (i.textContent || "").trim();
      if (/\s/.test(t) || /[A-Z]/.test(t)) {
        flag(i, "Bare <i> is the icon element in VantaUI (renders a Material Symbols ligature). Use <em> for emphasis text.", found);
      }
    });
    q("[class]").forEach((node) => {
      if (!node.closest(".vui")) return;
      const list = node.classList;
      for (const group of MUTEX_GROUPS) {
        const hits = group.filter((w) => list.contains(w));
        if (hits.length >= 2) {
          flag(node, `Conflicting helper words "${hits.join(" ")}" on one element \u2014 pick one.`, found);
          break;
        }
      }
      for (const word in SOLE_HOST_WORDS) {
        if (list.contains(word) && !list.contains(SOLE_HOST_WORDS[word])) {
          flag(node, `"${word}" does nothing here without .${SOLE_HOST_WORDS[word]} on the same element.`, found);
          break;
        }
      }
    });
    q("article:not(.vui-panel) > data").forEach((d) => {
      if (!d.closest(".vui")) return;
      flag(d.parentElement, 'This looks like a v2 stat card (a direct <data> child). Bare <article> is neutral as of v3.0: add class="vui-panel" to get the plate back.', found);
    });
    if (opts.observe && window.MutationObserver && !observers.has(scope)) {
      let queued = false;
      const obs = new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          lint(scope);
        });
      });
      const target = scope.nodeType === 9 ? scope.documentElement : scope;
      obs.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      observers.set(scope, obs);
    }
    return found;
  }
  function stop(root = document) {
    if (!isBrowser) return;
    const scope = root.nodeType ? root : document;
    const obs = observers.get(scope);
    if (obs) {
      obs.disconnect();
      observers.delete(scope);
    }
    clear(scope);
  }
  var VantaUILint = { lint, clear, stop };
  if (isBrowser) window.vuiLint = lint;
  var vantaui_lint_default = VantaUILint;
})();
