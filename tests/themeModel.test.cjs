const assert = require('node:assert/strict');
const test = require('node:test');
const {
  createDefaultTheme,
  normalizeTheme,
  toThemeDocument,
  toWorkbenchColors
} = require('../dist/themeModel.js');

test('normalizes colors and trims theme names', () => {
  const theme = createDefaultTheme('theme-1', '  Azul  ');
  theme.colors.syntax = '#abcdef';

  const normalized = normalizeTheme(theme);
  assert.equal(normalized.name, 'Azul');
  assert.equal(normalized.colors.syntax, '#ABCDEF');
});

test('rejects invalid hexadecimal colors', () => {
  const theme = createDefaultTheme('theme-1');
  theme.colors.error = 'red';

  assert.throws(() => normalizeTheme(theme), /hexadecimal/);
});

test('maps interface, token, error, and diff roles into a VS Code theme', () => {
  const theme = createDefaultTheme('theme-1');
  const colors = toWorkbenchColors(theme);
  const document = toThemeDocument(theme);

  assert.equal(colors['editor.background'], theme.colors.background);
  assert.equal(colors['editorError.foreground'], theme.colors.error);
  assert.equal(colors['diffEditor.removedTextBackground'], `${theme.colors.diffRemoved}44`);
  assert.equal(document.semanticTokenColors.keyword, theme.colors.syntax);
  assert.equal(document.type, 'dark');
});
