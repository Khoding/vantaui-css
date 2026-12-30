/* ============================================================
   VantaUI behaviours, auto-init entry (vantaui-css/js).
   Re-exports js/behaviours.js, exposes window.vui, and runs init() once
   the DOM is ready. Works as an ES module or, via vantaui.global.js, as a
   plain <script>.

   Rendering with a framework? Import vantaui-css/js/core instead: same API,
   no import side effects, so you choose when init() runs.
   ============================================================ */

import VantaUI from './behaviours.js';

export * from './behaviours.js';
export default VantaUI;

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => VantaUI.init());
  } else {
    VantaUI.init();
  }
  window.vui = VantaUI;
}
