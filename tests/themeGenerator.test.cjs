const assert = require('node:assert/strict');
const { promises: fs } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const {
  createGeneratedThemeFiles,
  createThemeExtensionManifest,
  writeThemeExport
} = require('../dist/themeGenerator.js');
const { createDefaultTheme, toThemeDocument } = require('../dist/themeModel.js');

test('generates a contributed theme and a developer workspace', () => {
  const theme = createDefaultTheme('theme-12345678', 'Prueba Azul');
  const generated = createGeneratedThemeFiles(theme);

  assert.match(generated.filename, /^prueba-azul-/);
  assert.equal(generated.workspace.folders[0].path, '.');
  assert.equal(generated.workspace.settings['workbench.colorTheme'], theme.name);
  assert.equal(generated.workspace.settings['editor.tabSize'], 4);
  assert.equal(generated.workspace.settings['workbench.colorCustomizations']['editor.background'], theme.colors.background);
});

test('manifest contributes every generated theme', () => {
  const themes = [createDefaultTheme('one-12345678', 'Uno'), createDefaultTheme('two-12345678', 'Dos')];
  const manifest = createThemeExtensionManifest(themes);

  assert.equal(manifest.categories[0], 'Themes');
  assert.equal(manifest.contributes.themes.length, 2);
  assert.equal(manifest.contributes.themes[0].path.startsWith('./themes/'), true);
});

test('high-contrast variants use supported theme file types and contribution identifiers', () => {
  const theme = createDefaultTheme('contrast-12345678', 'Contraste');
  theme.type = 'hc-dark';

  const document = toThemeDocument(theme);
  const manifest = createThemeExtensionManifest([theme]);

  assert.equal(document.type, 'dark');
  assert.equal(manifest.contributes.themes[0].uiTheme, 'hc-black');
});

test('writes one theme file and workspace for each selected theme', async (t) => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'tema-studio-export-'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  const themes = [
    createDefaultTheme('first-12345678', 'Primero'),
    createDefaultTheme('second-12345678', 'Segundo')
  ];

  await writeThemeExport(directory, themes);

  const generated = themes.map(createGeneratedThemeFiles);
  const manifest = JSON.parse(await fs.readFile(path.join(directory, 'package.json'), 'utf8'));
  const themeFiles = await fs.readdir(path.join(directory, 'themes'));
  const workspaces = await fs.readdir(directory);
  assert.equal(manifest.contributes.themes.length, 2);
  assert.equal(themeFiles.length, 2);
  assert.equal(workspaces.filter((name) => name.endsWith('.code-workspace')).length, 2);
  for (const files of generated) {
    const workspace = JSON.parse(
      await fs.readFile(path.join(directory, `${files.filename}.code-workspace`), 'utf8')
    );
    assert.equal(workspace.settings['workbench.colorTheme'], files.label);
  }
});

test('writes custom-named workspaces in the themes folder with a project-relative path', async (t) => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'tema-studio-named-export-'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  const themes = [
    createDefaultTheme('first-12345678', 'IronJohn'),
    createDefaultTheme('second-12345678', 'Noche')
  ];

  await writeThemeExport(directory, themes, {
    workspaceNames: ['Agenda', 'Catalogo'],
    workspacesInThemes: true
  });

  const themeFiles = await fs.readdir(path.join(directory, 'themes'));
  assert.equal(themeFiles.includes('Agenda.code-workspace'), true);
  assert.equal(themeFiles.includes('Catalogo.code-workspace'), true);
  assert.equal(themeFiles.some((name) => name.startsWith('ironjohn-') && name.endsWith('.json')), true);
  for (const filename of ['Agenda.code-workspace', 'Catalogo.code-workspace']) {
    const workspace = JSON.parse(await fs.readFile(path.join(directory, 'themes', filename), 'utf8'));
    assert.equal(workspace.folders[0].path, '..');
  }
});

test('rejects duplicate workspace filenames before writing export files', async (t) => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'tema-studio-duplicate-export-'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  const themes = [
    createDefaultTheme('first-12345678', 'Uno'),
    createDefaultTheme('second-12345678', 'Dos')
  ];

  await assert.rejects(
    writeThemeExport(directory, themes, {
      workspaceNames: ['Agenda', 'agenda']
    }),
    /nombre de archivo distinto/
  );
  await assert.rejects(fs.access(path.join(directory, 'package.json')), { code: 'ENOENT' });
});
