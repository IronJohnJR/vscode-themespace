const assert = require('node:assert/strict');
const test = require('node:test');
const { resolveLanguage, translate, translateError } = require('../dist/i18n.js');
const packageJson = require('../package.json');

test('resolves explicit language choices before automatic locales', () => {
  assert.equal(resolveLanguage('es', 'en-US', 'en-US'), 'es');
  assert.equal(resolveLanguage('en', 'es-MX', 'es-MX'), 'en');
});

test('uses the editor or system locale and falls back to English for unsupported locales', () => {
  assert.equal(resolveLanguage('editor', 'es-MX', 'en-US'), 'es');
  assert.equal(resolveLanguage('editor', 'fr-FR', 'es-AR'), 'en');
  assert.equal(resolveLanguage('system', 'en-US', 'es-AR'), 'es');
  assert.equal(resolveLanguage('system', 'es-MX', 'fr-FR'), 'en');
  assert.equal(resolveLanguage('system', 'en-US', 'de_DE'), 'en');
});

test('interpolates values in the selected translation catalog', () => {
  assert.equal(translate('en', 'selectTheme', { name: 'Midnight' }), 'Select Midnight');
  assert.equal(translate('es', 'selectTheme', { name: 'Noche' }), 'Seleccionar Noche');
});

test('contributes 1.0.1 language and color validation settings with their defaults', () => {
  const setting = packageJson.contributes.configuration.properties['themespace.language'];
  const colorValidation = packageJson.contributes.configuration.properties['themespace.colorValidation'];

  assert.equal(packageJson.version, '1.0.1');
  assert.equal(setting.default, 'editor');
  assert.deepEqual(setting.enum, ['editor', 'system', 'es', 'en']);
  assert.equal(colorValidation.default, 'none');
  assert.deepEqual(colorValidation.enum, ['none', 'warn', 'control']);
});

test('translates validation failures and nested theme errors', () => {
  assert.equal(translateError('en', 'El identificador del tema no es valido.'), 'The theme ID is invalid.');
  assert.equal(
    translateError('en', 'El tema guardado en "theme.json" no es valido: El color "Fondo" debe ser hexadecimal #RRGGBB o #RRGGBBAA.'),
    'Theme in "theme.json" is invalid: Color "Background" must be hexadecimal #RRGGBB or #RRGGBBAA.'
  );
});
