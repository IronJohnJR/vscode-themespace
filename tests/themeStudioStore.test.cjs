const assert = require('node:assert/strict');
const { promises: fs } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { ThemeStore } = require('../dist/themeStudioStore.js');
const { createDefaultTheme } = require('../dist/themeModel.js');

test('persists themes as JSON and rejects duplicate names without case sensitivity', async (t) => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'tema-studio-'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  const store = new ThemeStore(directory);
  const original = createDefaultTheme('theme-one', 'Tema Azul');
  await store.save(original);

  const loaded = await store.get(original.id);
  assert.equal(loaded.name, original.name);
  assert.equal((await fs.readdir(path.join(directory, 'themes'))).length, 1);
  await assert.rejects(
    store.save(createDefaultTheme('theme-two', 'tema azul')),
    /nombre debe ser unico/
  );
});
