/* ============================================================
   Baseline gate. One ESLint config, two jobs:
     - CSS: @eslint/css use-baseline at "newly available"
     - JS:  eslint-plugin-compat against browserslist
   ============================================================ */
import {defineConfig, globalIgnores} from 'eslint/config';
import css from '@eslint/css';
import compat from 'eslint-plugin-compat';

export default defineConfig([
  globalIgnores([
    'dist/',
    'docs/',
    'node_modules/',
    'scripts/',
    'skills/',
    'js/vantaui.global.js',
  ]),

  {
    files: ['src/**/*.css'],
    language: 'css/css',
    languageOptions: {tolerant: true},
    plugins: {css},
    rules: {
      'css/use-baseline': [
        'warn',
        {
          available: 'newly',
          allowProperties: [
            'corner-start-start-shape',
            'corner-start-end-shape',
            'corner-end-start-shape',
            'corner-end-end-shape',
            'position-anchor',
            'interpolate-size',
            'overscroll-behavior-x',
            'text-size-adjust',
            'user-select',
            'accent-color',
            'resize',
          ],
          allowSelectors: [
            'scroll-button',
            'scroll-marker',
            'scroll-marker-group',
            'target-current',
            'selection',
          ],
          allowPropertyValues: {
            'text-wrap': ['pretty'],
          },
        },
      ],
    },
  },

  {
    ...compat.configs['flat/recommended'],
    files: ['js/vantaui.js', 'js/behaviours.js', 'vue/**/*.js'],
  },
]);
