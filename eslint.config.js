// Configurazione di ESLint (il "Ruff" del mondo JavaScript).
// Avvio: npm run lint   ·   Guida: https://eslint.org/docs/latest/use/getting-started
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['src/lib/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  {
    files: ['tests/**', 'eslint.config.js', 'sw.js'],
    languageOptions: { globals: { ...globals.node, ...globals.serviceworker } },
  },
];
