/* GENERATED from js/vantaui.js by scripts/build.mjs. Do not edit by hand.
   Classic-script build: <script src="vantaui.global.js"> exposes window.vui and auto-inits. */
(() => {
  // js/behaviours.js
  var isBrowser = typeof document !== "undefined";
  function tabs(root = document) {
    root.querySelectorAll('[role="tablist"]').forEach((list) => {
      if (list.dataset.vuiTabsReady) return;
      list.dataset.vuiTabsReady = "1";
      const tabEls = [...list.querySelectorAll('[role="tab"]')];
      const panelFor = (tab) => {
        const id = tab.getAttribute("aria-controls") || tab.dataset.tab;
        return id ? document.getElementById(id) : null;
      };
      const activate = (tab, focus = true) => {
        tabEls.forEach((t) => {
          const selected = t === tab;
          t.setAttribute("aria-selected", String(selected));
          t.tabIndex = selected ? 0 : -1;
          const panel = panelFor(t);
          if (panel) panel.hidden = !selected;
        });
        if (focus) tab.focus();
      };
      tabEls.forEach((tab, i) => {
        tab.addEventListener("click", () => activate(tab, false));
        tab.addEventListener("keydown", (e) => {
          const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          activate(tabEls[(i + dir + tabEls.length) % tabEls.length]);
        });
      });
      if (!tabEls.some((t) => t.getAttribute("aria-selected") === "true")) {
        if (tabEls[0]) activate(tabEls[0], false);
      } else {
        activate(list.querySelector('[aria-selected="true"]'), false);
      }
    });
  }
  var valueFrames = /* @__PURE__ */ new WeakMap();
  function setValue(el, target, duration = 600) {
    const max = parseFloat(el.style.getPropertyValue("--max") || el.dataset.max || 100);
    const from = parseFloat(el.style.getPropertyValue("--value")) || 0;
    const to = Math.max(0, Math.min(max, target));
    cancelAnimationFrame(valueFrames.get(el));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || duration <= 0) {
      el.style.setProperty("--value", String(to));
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.style.setProperty("--value", String(Number((from + (to - from) * eased).toFixed(2))));
      if (t < 1) valueFrames.set(el, requestAnimationFrame(step));
    };
    valueFrames.set(el, requestAnimationFrame(step));
  }
  var revealed = /* @__PURE__ */ new WeakMap();
  function animateOnView(root = document) {
    const targets = [...root.querySelectorAll("[data-value][data-animate]")].filter(
      (el) => revealed.get(el) !== el.dataset.value
    );
    if (!targets.length) return;
    targets.forEach((el) => revealed.set(el, el.dataset.value));
    const reveal = (el) => setValue(el, parseFloat(el.dataset.value));
    if (!("IntersectionObserver" in window)) {
      targets.forEach(reveal);
      return;
    }
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            reveal(e.target);
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    targets.forEach((el) => io.observe(el));
  }
  var clockTimer = 0;
  function clocks(root = document) {
    if (!root.querySelector("[data-vui-clock]")) return;
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const d = /* @__PURE__ */ new Date();
      const t = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      document.querySelectorAll("[data-vui-clock]").forEach((el) => el.textContent = t);
    };
    tick();
    clearInterval(clockTimer);
    clockTimer = setInterval(tick, 1e3);
  }
  var tipAnchor = null;
  function ensureTip() {
    let tip = document.getElementById("vui-tooltip");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "vui-tooltip";
      tip.className = "vui";
      tip.setAttribute("role", "tooltip");
      if (typeof tip.showPopover === "function") tip.setAttribute("popover", "manual");
      document.body.appendChild(tip);
    }
    return tip;
  }
  function tooltips(root = document) {
    let tip = ensureTip();
    document.documentElement.classList.add("vui-js-tips");
    if (document.__vuiTipsWired) return;
    document.__vuiTipsWired = true;
    let untrack = null;
    const GAP = 8;
    const triggerOf = (node) => node && node.closest ? node.closest("[data-tip], .vui-tip") : null;
    const place = (el) => {
      const r = el.getBoundingClientRect();
      const tw = tip.offsetWidth;
      const th = tip.offsetHeight;
      const half = tw / 2;
      let cx = r.left + r.width / 2;
      cx = Math.max(GAP + half, Math.min(cx, window.innerWidth - GAP - half));
      const below = r.top - th - GAP < 0;
      tip.classList.toggle("is-below", below);
      tip.style.left = cx + "px";
      tip.style.top = (below ? r.bottom : r.top) + "px";
    };
    const show = (el) => {
      tip = ensureTip();
      tipAnchor = el;
      const content = el.matches(".vui-tip") ? el.querySelector(":scope > .vui-tip-content") : null;
      tip.classList.toggle("is-rich", !!content);
      const tone = el.getAttribute("data-tone");
      if (tone) tip.setAttribute("data-tone", tone);
      else tip.removeAttribute("data-tone");
      if (content) tip.replaceChildren(...[...content.childNodes].map((n) => n.cloneNode(true)));
      else tip.textContent = el.dataset.tip || "";
      if (tip.hasAttribute("popover")) {
        if (tip.matches(":popover-open")) tip.hidePopover();
        tip.showPopover();
      }
      place(el);
      tip.classList.add("is-visible");
      if (untrack) untrack();
      untrack = trackAnchor(
        () => place(el),
        () => tip.classList.contains("is-visible")
      );
    };
    const hide = () => {
      tipAnchor = null;
      tip.classList.remove("is-visible");
      if (untrack) {
        untrack();
        untrack = null;
      }
    };
    document.addEventListener("mouseover", (e) => {
      const el = triggerOf(e.target);
      if (el && el !== tipAnchor) show(el);
    });
    document.addEventListener("mouseout", (e) => {
      if (!tipAnchor) return;
      const to = e.relatedTarget;
      if (!to || triggerOf(to) !== tipAnchor) hide();
    });
    document.addEventListener("focusin", (e) => {
      const el = triggerOf(e.target);
      if (el) show(el);
      else if (tipAnchor) hide();
    });
    document.addEventListener("focusout", () => {
      if (tipAnchor) hide();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && tipAnchor) hide();
    });
    document.addEventListener("pointerup", (e) => {
      if (e.pointerType === "mouse") return;
      const el = triggerOf(e.target);
      if (!el) return;
      if (tipAnchor === el && tip.classList.contains("is-visible")) hide();
      else show(el);
    });
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (tipAnchor && !triggerOf(e.target)) hide();
      },
      true
    );
  }
  var NATIVE_INVOKERS = isBrowser && typeof HTMLButtonElement !== "undefined" && "commandForElement" in HTMLButtonElement.prototype;
  function drawers(root = document) {
    const targetEl = root.documentElement || root;
    if (targetEl.dataset.vuiDrawersReady) return;
    targetEl.dataset.vuiDrawersReady = "1";
    const isOutside = (dlg, e) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedInside = false;
    root.addEventListener(
      "pointerdown",
      (e) => {
        const dlg = e.target.closest("dialog");
        pressedInside = !!dlg && !(e.target === dlg && isOutside(dlg, e));
      },
      true
    );
    root.addEventListener("click", (e) => {
      if (!NATIVE_INVOKERS) {
        const invoker = e.target.closest("[commandfor]");
        if (invoker) {
          const cmd = invoker.getAttribute("command") || "";
          const target = document.getElementById(invoker.getAttribute("commandfor"));
          if (target && cmd && cmd.indexOf("--") !== 0) {
            if (cmd === "show-modal" && typeof target.showModal === "function") {
              e.preventDefault();
              if (!target.open) target.showModal();
              return;
            }
            if (cmd === "close" && typeof target.close === "function") {
              e.preventDefault();
              target.close();
              return;
            }
            if (cmd === "toggle-popover" && typeof target.togglePopover === "function") {
              e.preventDefault();
              target.togglePopover();
              return;
            }
          }
        }
      }
      const opener = e.target.closest(
        '[data-open]:not(.vui-sidebar, [data-open="true"], [data-open="false"])'
      );
      if (opener) {
        const targetId = opener.getAttribute("data-open");
        const target = document.getElementById(targetId);
        if (target) {
          e.preventDefault();
          if (typeof target.showModal === "function") {
            target.showModal();
          } else {
            target.setAttribute("data-open", "true");
            target.classList.add("is-open");
          }
        }
        return;
      }
      const closer = e.target.closest("[data-close]");
      if (closer) {
        if (closer.closest(".vui-toast")) return;
        const dlg = closer.closest("dialog");
        if (dlg) {
          e.preventDefault();
          dlg.close();
        } else {
          const sidebar = closer.closest(".vui-sidebar");
          if (sidebar) {
            e.preventDefault();
            sidebar.removeAttribute("data-open");
            sidebar.classList.remove("is-open");
          }
        }
        return;
      }
      if (e.target.tagName === "DIALOG" && e.target.open && !e.target.hasAttribute("data-no-dismiss")) {
        if (!pressedInside && isOutside(e.target, e)) {
          e.target.close();
          return;
        }
      }
      if (!e.target.closest(".vui-sidebar")) {
        document.querySelectorAll('.vui-sidebar[data-open="true"], .vui-sidebar.is-open').forEach((sb) => {
          sb.removeAttribute("data-open");
          sb.classList.remove("is-open");
        });
      }
      const link = e.target.closest(".vui-sidebar a, dialog.vui-drawer nav a");
      if (link) {
        const dlg = link.closest("dialog");
        if (dlg) {
          setTimeout(() => dlg.close(), 80);
        } else {
          const sb = link.closest(".vui-sidebar");
          if (sb) {
            setTimeout(() => {
              sb.removeAttribute("data-open");
              sb.classList.remove("is-open");
            }, 80);
          }
        }
      }
    });
  }
  function placePopover(panel, anchor, opts = {}) {
    const { align = "start", gap = 6, matchWidth = false } = opts;
    const EDGE = 8;
    const { clientWidth: vw, clientHeight: vh } = document.documentElement;
    const r = anchor.getBoundingClientRect();
    const s = panel.style;
    s.setProperty("position-area", "none");
    s.margin = "0";
    s.right = s.bottom = "auto";
    if (matchWidth) s.minInlineSize = r.width + "px";
    const w = panel.offsetWidth;
    const h = panel.offsetHeight;
    const roomBelow = vh - r.bottom - gap;
    const roomAbove = r.top - gap;
    const above = h > roomBelow && roomAbove > roomBelow;
    s.top = (above ? r.top - gap - h : r.bottom + gap) + "px";
    const left = align === "end" ? r.right - w : r.left;
    s.left = Math.max(EDGE, Math.min(left, vw - w - EDGE)) + "px";
  }
  function trackAnchor(reposition, isOpen) {
    const onMove = () => {
      if (isOpen()) reposition();
      else stop();
    };
    function stop() {
      removeEventListener("scroll", onMove, true);
      removeEventListener("resize", onMove);
    }
    addEventListener("scroll", onMove, { capture: true, passive: true });
    addEventListener("resize", onMove);
    return stop;
  }
  function menus(root = document) {
    const hasPopover = typeof HTMLElement.prototype.showPopover === "function";
    if (hasPopover) {
      (root === document ? document : root).querySelectorAll(".vui details.vui-dropdown").forEach((details) => {
        const panel = details.querySelector(":scope > menu, :scope > nav, :scope > ul");
        const summary = details.querySelector(":scope > summary");
        if (!panel || !summary || panel.hasAttribute("popover")) return;
        panel.setAttribute("popover", "auto");
        panel.classList.add("vui-menu");
        const placePanel = () => placePopover(panel, summary, {
          align: details.getAttribute("data-align") === "end" ? "end" : "start"
        });
        let untrack = null;
        let openOnPress = false;
        summary.addEventListener("pointerdown", () => {
          openOnPress = panel.matches(":popover-open");
        });
        summary.addEventListener("click", (e) => {
          e.preventDefault();
          const wasOpen = e.detail > 0 && openOnPress;
          openOnPress = false;
          if (panel.matches(":popover-open")) {
            panel.hidePopover();
          } else if (!wasOpen) {
            details.setAttribute("open", "");
            panel.showPopover();
            placePanel();
            untrack = trackAnchor(placePanel, () => panel.matches(":popover-open"));
          }
        });
        panel.addEventListener("toggle", (e) => {
          if (e.newState === "open") {
            details.setAttribute("open", "");
          } else {
            details.removeAttribute("open");
            if (untrack) {
              untrack();
              untrack = null;
            }
          }
        });
      });
    }
    const target = root.documentElement || root;
    if (target.dataset.vuiMenusReady) return;
    target.dataset.vuiMenusReady = "1";
    document.addEventListener(
      "toggle",
      (e) => {
        const d = e.target;
        if (d.matches && d.matches("details.vui-dropdown") && d.open) {
          document.querySelectorAll("details.vui-dropdown[open]").forEach((o) => {
            if (o !== d) o.open = false;
          });
        }
      },
      true
    );
    document.addEventListener("click", (e) => {
      if (!e.target.closest("details.vui-dropdown")) {
        document.querySelectorAll("details.vui-dropdown[open]").forEach((o) => o.open = false);
        return;
      }
      const item = e.target.closest("details.vui-dropdown a, details.vui-dropdown button");
      if (item && !e.target.closest("summary")) {
        const d = item.closest("details.vui-dropdown");
        if (d)
          setTimeout(() => {
            const panel = hasPopover && d.querySelector(":scope > [popover]");
            if (panel && panel.matches(":popover-open")) panel.hidePopover();
            else d.open = false;
          }, 80);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const open = document.querySelector("details.vui-dropdown[open]");
      if (!open) return;
      open.open = false;
      const summary = open.querySelector(":scope > summary");
      if (summary) summary.focus();
    });
  }
  function toolbars(root = document) {
    root.querySelectorAll('[role="toolbar"]').forEach((bar) => {
      if (bar.dataset.vuiToolbarReady) return;
      bar.dataset.vuiToolbarReady = "1";
      const items = () => [...bar.querySelectorAll("button, a[href], select, [tabindex]")].filter(
        (el) => !el.disabled && el.offsetParent !== null
      );
      const setStop = (active) => items().forEach((el) => el.tabIndex = el === active ? 0 : -1);
      const list = items();
      if (list.length) setStop(list[0]);
      bar.addEventListener("keydown", (e) => {
        const vertical = bar.getAttribute("data-orientation") === "vertical";
        const fwd = vertical ? "ArrowDown" : "ArrowRight";
        const back = vertical ? "ArrowUp" : "ArrowLeft";
        const cur = items();
        const i = cur.indexOf(document.activeElement);
        if (i === -1) return;
        let n;
        if (e.key === fwd) n = (i + 1) % cur.length;
        else if (e.key === back) n = (i - 1 + cur.length) % cur.length;
        else if (e.key === "Home") n = 0;
        else if (e.key === "End") n = cur.length - 1;
        else return;
        e.preventDefault();
        setStop(cur[n]);
        cur[n].focus();
      });
      bar.addEventListener("focusin", (e) => {
        if (items().includes(e.target)) setStop(e.target);
      });
    });
  }
  function currentModal() {
    const modals = [...document.querySelectorAll("dialog:modal")];
    const active = document.activeElement;
    return modals.findLast((d) => d.contains(active)) || modals.at(-1) || null;
  }
  function ensureToaster(position) {
    const regions = [...document.querySelectorAll(".vui.vui-toaster, .vui .vui-toaster")];
    const at = (r) => r.getAttribute("data-position") || "bottom-end";
    const onPage = regions.filter((r) => !r.hasAttribute("popover"));
    const modal = typeof HTMLElement.prototype.showPopover === "function" ? currentModal() : null;
    const placed = !position && onPage.find((r) => !r.hasAttribute("data-vui-auto"));
    if (placed && (!modal || modal.contains(placed))) return placed;
    const where = position || (placed ? at(placed) : "bottom-end");
    const candidates = modal ? regions.filter((r) => r.parentNode === modal) : onPage;
    let region = candidates.find((r) => at(r) === where);
    if (region) return region;
    region = document.createElement("div");
    region.className = "vui vui-toaster";
    region.setAttribute("data-vui-auto", "");
    region.setAttribute("data-position", where);
    region.setAttribute("aria-live", "polite");
    region.setAttribute("aria-atomic", "false");
    if (!modal) {
      document.body.appendChild(region);
      return region;
    }
    region.setAttribute("popover", "manual");
    modal.appendChild(region);
    region.showPopover();
    modal.addEventListener(
      "close",
      () => {
        region.remove();
        if (region.children.length) ensureToaster(position).append(...region.children);
      },
      { once: true }
    );
    return region;
  }
  function toast(message, options = {}) {
    if (!isBrowser) return null;
    if (typeof options === "string") options = { tone: options };
    const {
      tone = "",
      title = "",
      duration = 4e3,
      role = "status",
      dismissible = true,
      position = ""
    } = options;
    const region = ensureToaster(position);
    const el = document.createElement("div");
    el.className = "vui-toast";
    if (tone) el.setAttribute("data-tone", tone);
    el.setAttribute("role", role === "alert" ? "alert" : "status");
    const body = document.createElement("div");
    if (title) {
      const strong = document.createElement("strong");
      strong.textContent = title;
      body.appendChild(strong);
    }
    body.appendChild(document.createTextNode(message == null ? "" : String(message)));
    el.appendChild(body);
    let timer;
    const dismiss = () => {
      if (el.dataset.leaving) return;
      el.dataset.leaving = "1";
      clearTimeout(timer);
      el.classList.add("is-leaving");
      const done = () => el.remove();
      el.addEventListener("animationend", done, { once: true });
      setTimeout(done, 400);
    };
    if (dismissible) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-icon", "");
      btn.setAttribute("data-size", "sm");
      btn.setAttribute("aria-label", "Dismiss");
      btn.setAttribute("data-close", "");
      btn.innerHTML = '<span class="vui-icon" aria-hidden="true">close</span>';
      btn.addEventListener("click", dismiss);
      el.appendChild(btn);
    }
    region.appendChild(el);
    if (duration > 0) timer = setTimeout(dismiss, duration);
    return { el, dismiss };
  }
  function carousels(root = document) {
    if (window.CSS && CSS.supports("scroll-marker-group: after")) return;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const scope = root === document ? document : root;
    const icon = (glyph) => {
      const span = document.createElement("span");
      span.className = "vui-icon";
      span.setAttribute("aria-hidden", "true");
      span.textContent = glyph;
      return span;
    };
    const button = (cls, label, glyph) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = cls;
      b.setAttribute("aria-label", label);
      b.appendChild(icon(glyph));
      return b;
    };
    scope.querySelectorAll(".vui .vui-carousel, .vui.vui-carousel").forEach((track) => {
      if (track.dataset.vuiCarouselReady) return;
      track.dataset.vuiCarouselReady = "1";
      const slides = [...track.children];
      if (!slides.length) return;
      const shell = document.createElement("div");
      shell.className = "vui-carousel-shell";
      track.parentNode.insertBefore(shell, track);
      shell.appendChild(track);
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
      const goto = (i) => {
        const slide = slides[Math.max(0, Math.min(slides.length - 1, i))];
        const delta = slide.getBoundingClientRect().left - track.getBoundingClientRect().left;
        track.scrollBy({ left: delta, behavior });
      };
      let prev = null;
      let next = null;
      if (!track.hasAttribute("data-no-arrows")) {
        prev = button("vui-carousel-prev", "Previous", "chevron_left");
        next = button("vui-carousel-next", "Next", "chevron_right");
        prev.addEventListener("click", () => goto(current() - 1));
        next.addEventListener("click", () => goto(current() + 1));
        shell.append(prev, next);
      }
      let dots = [];
      if (!track.hasAttribute("data-no-dots")) {
        const group = document.createElement("div");
        group.className = "vui-carousel-dots";
        group.setAttribute("aria-label", "Choose slide");
        dots = slides.map((s, i) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "vui-carousel-dot";
          dot.setAttribute("aria-label", `Slide ${i + 1}`);
          dot.addEventListener("click", () => goto(i));
          group.appendChild(dot);
          return dot;
        });
        shell.appendChild(group);
      }
      const sync = () => {
        const i = current();
        dots.forEach((dot, j) => {
          const on = j === i;
          dot.classList.toggle("is-current", on);
          if (on) dot.setAttribute("aria-current", "true");
          else dot.removeAttribute("aria-current");
        });
        if (prev) prev.disabled = i === 0;
        if (next) next.disabled = i === slides.length - 1;
      };
      let raf = 0;
      track.addEventListener(
        "scroll",
        () => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(sync);
        },
        { passive: true }
      );
      addEventListener("resize", sync);
      sync();
    });
  }
  function init(root = document) {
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
  var VantaUI = {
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
    toast
  };
  var behaviours_default = VantaUI;

  // js/vantaui.js
  var vantaui_default = behaviours_default;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => behaviours_default.init());
    } else {
      behaviours_default.init();
    }
    window.vui = behaviours_default;
  }
})();
