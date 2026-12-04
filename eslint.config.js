const angular = require('@angular-eslint/eslint-plugin');
const angularTemplate = require('@angular-eslint/eslint-plugin-template');
const templateParser = require('@angular-eslint/template-parser');

module.exports = [
  {
    files: ['**/*.ts'],
    plugins: { '@angular-eslint': angular },
    languageOptions: { parser: require('@typescript-eslint/parser'), parserOptions: { project: ['./tsconfig.app.json', './tsconfig.spec.json'] } },
    rules: {}
  },
  {
    files: ['**/*.html'],
    plugins: { '@angular-eslint': angularTemplate },
    languageOptions: { parser: templateParser },
    rules: {}
  }
];
