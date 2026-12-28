const assert = require('node:assert/strict');
const test = require('node:test');
const { createDefaultTheme } = require('../dist/themeModel.js');
const {
  getColorValidationIssues,
  getRelativeLuminance,
  requiresColorSaveConfirmation
} = require('../dist/colorValidation.js');

test('calculates relative sRGB luminance and ignores the alpha channel', () => {
  assert.equal(getRelativeLuminance('#000000'), 0);
  assert.equal(getRelativeLuminance('#FFFFFF'), 1);
  assert.equal(getRelativeLuminance('#FFFFFF00'), 1);
  assert.equal(getRelativeLuminance('invalid'), undefined);
  assert.ok(getRelativeLuminance('#BBBBBB') < 0.5);
  assert.ok(getRelativeLuminance('#BCBCBC') >= 0.5);
});

test('checks only main background roles against dark and light theme polarity', () => {
  const darkTheme = createDefaultTheme('dark-theme');
  darkTheme.type = 'dark';
  darkTheme.colors.background = '#FFFFFF';
  darkTheme.colors.title = '#000000';
  darkTheme.colors.syntax = '#FFFFFF';
  darkTheme.colors.diffRemoved = '#FFFFFF';
  assert.deepEqual(
    getColorValidationIssues(darkTheme).map((issue) => issue.role),
    ['background']
  );

  const lightTheme = createDefaultTheme('light-theme');
  lightTheme.type = 'light';
  lightTheme.colors.background = '#000000';
  lightTheme.colors.title = '#FFFFFF';
  assert.deepEqual(
    getColorValidationIssues(lightTheme).map((issue) => issue.role),
    ['background']
  );
});

test('treats high-contrast variants like their corresponding polarity', () => {
  const dark = createDefaultTheme('hc-dark-theme');
  dark.type = 'hc-dark';
  dark.colors.title = '#FFFFFF';
  assert.deepEqual(getColorValidationIssues(dark).map((issue) => issue.role), ['title']);

  const light = createDefaultTheme('hc-light-theme');
  light.type = 'hc-light';
  light.colors.background = '#000000';
  light.colors.title = '#FFFFFF';
  assert.deepEqual(getColorValidationIssues(light).map((issue) => issue.role), ['background']);
});

test('only control mode asks for confirmation when an issue exists', () => {
  assert.equal(requiresColorSaveConfirmation('none', 1), false);
  assert.equal(requiresColorSaveConfirmation('warn', 1), false);
  assert.equal(requiresColorSaveConfirmation('control', 0), false);
  assert.equal(requiresColorSaveConfirmation('control', 1), true);
});
