const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { dirname, join, resolve } = require('node:path');
const test = require('node:test');
const {
  buildWorkspaceConfiguration,
  getWorkspaceFolderPath,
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
    folders: [{ path: '.' }],
    settings: {
      'workbench.colorCustomizations': {
        'editor.background': '#202020',
        'editor.foreground': '#eeeeee'
      }
    }
  });
});

test('resolves the project folder from the workspace file location', () => {
  const projectFolder = join(tmpdir(), 'themespace-project');
  assert.equal(
    getWorkspaceFolderPath(join(projectFolder, 'Agenda.code-workspace'), projectFolder),
    '.'
  );
  const themesWorkspace = join(projectFolder, 'themes', 'Agenda.code-workspace');
  const folderPath = getWorkspaceFolderPath(themesWorkspace, projectFolder);
  const configuration = buildWorkspaceConfiguration(
    [{ name: 'Agenda', colors: { 'editor.background': '#101010' } }],
    folderPath
  );

  assert.deepEqual(configuration.folders, [{ path: '..' }]);
});

test('resolves a project folder from a custom workspace export destination', () => {
  const baseDirectory = join(tmpdir(), 'themespace-paths');
  const projectFolder = join(baseDirectory, 'new-project');
  const workspaceFile = join(baseDirectory, 'exports', 'themes', 'Agenda.code-workspace');
  const folderPath = getWorkspaceFolderPath(workspaceFile, projectFolder);

  assert.equal(folderPath, '../../new-project');
  assert.equal(
    resolve(dirname(workspaceFile), folderPath),
    projectFolder
  );
});
