/* ============================================================
   VantaUI Nuxt 3 Module
   nuxt.config.ts:
     export default defineNuxtConfig({
       modules: ['vantaui-css/nuxt'],
       VantaUI: { css: true, fonts: false, behaviours: true, bodyClass: true }
     })
   ============================================================ */

import {defineNuxtModule, addPluginTemplate} from '@nuxt/kit';

export default defineNuxtModule({
  meta: {
    name: 'vantaui-css',
    configKey: 'VantaUI',
    compatibility: {nuxt: '>=3.0.0'},
  },
  defaults: {
    css: true,
    fonts: false,
    behaviours: true,
    bodyClass: true,
  },
  setup(options, nuxt) {
    if (options.fonts) {
      nuxt.options.css.push('vantaui-css/fonts');
    }
    if (options.css) {
      nuxt.options.css.push('vantaui-css');
    }

    if (options.bodyClass) {
      const head = (nuxt.options.app.head ||= {});
      const bodyAttrs = (head.bodyAttrs ||= {});
      bodyAttrs.class = `${bodyAttrs.class ? bodyAttrs.class + ' ' : ''}vui`;
    }

    if (options.behaviours) {
      addPluginTemplate({
        filename: 'vui-behaviours.client.mjs',
        mode: 'client',
        getContents: () =>
          [
            // The core entry: the auto-init one would rewrite SSR markup before hydration
            "import VantaUI from 'vantaui-css/js/core';",
            'export default defineNuxtPlugin((nuxtApp) => {',
            '  window.vui = VantaUI;',
            "  nuxtApp.hook('app:mounted', () => VantaUI.init());",
            "  nuxtApp.hook('page:finish', () => VantaUI.init());",
            '});',
          ].join('\n'),
      });
    }
  },
});
