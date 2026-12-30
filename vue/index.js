/* ============================================================
   VantaUI Vue 3 Plugin
   Usage:
     import { createApp } from 'vue';
     import VantaUI from 'vantaui-css/vue';
     createApp(App).use(VantaUI).mount('#app');

   Options:
     app.use(VantaUI, { root: el, behaviours: true, bodyClass: true })

   Behaviours are wired after mount() and, with Vue Router, after every
   navigation. For content rendered later (v-if, async data), call
   $VantaUI.init() once it is in the DOM.
   ============================================================ */

import '../dist/vantaui.min.css';
import VantaUIBehaviours from '../js/behaviours.js';

const plugin = {
  install(app, options = {}) {
    if (typeof document === 'undefined') return;
    const {root, behaviours = true, bodyClass = true} = options;
    if (bodyClass) (root || document.body).classList.add('vui');
    app.config.globalProperties.$VantaUI = VantaUIBehaviours;
    window.vui = VantaUIBehaviours;
    if (!behaviours) return;

    // app.use() runs before the app renders, so there is nothing to wire yet
    const init = () => VantaUIBehaviours.init(root || document);
    const mount = app.mount;
    app.mount = (...args) => {
      const vm = mount(...args);
      init();
      const router = app.config.globalProperties.$router;
      if (router) router.afterEach(() => vm.$nextTick(init));
      return vm;
    };
  },
};

export default plugin;
export {VantaUIBehaviours as VantaUI};
