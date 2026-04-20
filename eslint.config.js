import { defineConfig } from 'eslint/config';
import cheminfo from 'eslint-config-cheminfo';
import globals from 'globals';

export default defineConfig(cheminfo, {
  languageOptions: {
    globals: { ...globals.nodeBuiltin },
  },
  rules: {
    'no-console': 'off',
  },
});
