/* ============================================================
   VantaUI Vue 3 Plugin
   Usage:
     import { createApp } from 'vue';
     import VantaUI from 'vantaui-css/vue';
     createApp(App).use(VantaUI).mount('#app');

   Options:
     app.use(VantaUI, { root: el, behaviours: true, bodyClass: true })
   ============================================================ */

import '../dist/vantaui.min.css';
import VantaUIBehaviours from '../js/vantaui.js';

const plugin = {
  install(app, options = {}) {
    if (typeof document === 'undefined') return;
    const {root, behaviours = true, bodyClass = true} = options;
    if (bodyClass) (root || document.body).classList.add('vui');
    if (behaviours) VantaUIBehaviours.init(root || document);
    app.config.globalProperties.$VantaUI = VantaUIBehaviours;
  },
};

export default plugin;
export {VantaUIBehaviours as VantaUI};
