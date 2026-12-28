const assert = require('node:assert/strict');
const test = require('node:test');
const { createWorkspaceExportFormHtml } = require('../dist/workspaceExportFormView.js');

test('renders destination browsing, subfolder choice, and one filename field per theme', () => {
  const html = createWorkspaceExportFormHtml([
    { themeName: 'IronJohn', defaultName: 'IronJohn' },
    { themeName: 'Noche', defaultName: 'Noche' }
  ], 'C:\\Projects\\Agenda');

  assert.ok(html.includes('value="C:\\Projects\\Agenda"'));
  assert.match(html, /id="browse"[^>]*>Examinar/);
  assert.match(html, /id="save-in-themes" type="checkbox"/);
  assert.match(html, /id="workspace-name-0"[^>]*value="IronJohn"/);
  assert.match(html, /id="workspace-name-1"[^>]*value="Noche"/);
  assert.match(html, /background-color: var\(--vscode-editor-background\)/);
  assert.match(html, /color-scheme: var\(--vscode-color-scheme/);
});

test('requires a destination before enabling generation', () => {
  const entries = [{ themeName: 'Noche', defaultName: 'Noche' }];
  const emptyDestinationHtml = createWorkspaceExportFormHtml(entries, '');
  const selectedDestinationHtml = createWorkspaceExportFormHtml(entries, 'C:\\Projects\\Agenda');

  assert.match(emptyDestinationHtml, /id="generate" type="submit" disabled/);
  assert.match(emptyDestinationHtml, /generateButton\.disabled = !destination\.value\.trim\(\)/);
  assert.match(emptyDestinationHtml, /updateDestinationState\(\);/);
  assert.doesNotMatch(selectedDestinationHtml, /id="generate" type="submit" disabled/);
});

test('escapes theme names before rendering them into the form', () => {
  const html = createWorkspaceExportFormHtml([
    { themeName: '"><script>alert(1)</script>', defaultName: 'Agenda' }
  ]);

  assert.match(html, /Archivo de &quot;&quot;&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /Archivo de "><script>/);
});

test('renders the workspace form in English when selected', () => {
  const html = createWorkspaceExportFormHtml([
    { themeName: 'Midnight', defaultName: 'Midnight' }
  ], 'C:\\Projects\\Agenda', 'en');

  assert.match(html, /<html lang="en">/);
  assert.match(html, /Generate workspaces/);
  assert.match(html, /Destination folder/);
  assert.match(html, /Browse\.\.\./);
  assert.match(html, /File for &quot;Midnight&quot;/);
  assert.doesNotMatch(html, /Examinar/);
});
