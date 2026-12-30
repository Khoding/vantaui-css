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
            "import { init } from 'vantaui-css/js';",
            'export default defineNuxtPlugin((nuxtApp) => {',
            "  nuxtApp.hook('app:mounted', () => init());",
            "  nuxtApp.hook('page:finish', () => init());",
            '});',
          ].join('\n'),
      });
    }
  },
});
