const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const {
  buildWorkspaceConfiguration,
  readThemes,
  saveTheme
} = require('../dist/themeStore.js');

test('stores named themes in a JSON file and replaces a matching theme', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'themespace-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const filePath = join(directory, '.vscode', 'themespace.json');

  assert.deepEqual(readThemes(filePath), []);
  saveTheme(filePath, { name: 'Midnight', colors: { 'editor.background': '#101010' } });
  saveTheme(filePath, { name: 'Midnight', colors: { 'editor.background': '#202020' } });

  assert.deepEqual(readThemes(filePath), [
    { name: 'Midnight', colors: { 'editor.background': '#202020' } }
  ]);
  assert.match(readFileSync(filePath, 'utf8'), /"themes"/);
});

test('combines selected theme colors with later themes taking precedence', () => {
  const configuration = buildWorkspaceConfiguration([
    { name: 'Base', colors: { 'editor.background': '#101010', 'editor.foreground': '#eeeeee' } },
    { name: 'Accent', colors: { 'editor.background': '#202020' } }
  ]);

  assert.deepEqual(configuration, {
    settings: {
      'workbench.colorCustomizations': {
        'editor.background': '#202020',
        'editor.foreground': '#eeeeee'
      }
    }
  });
});
