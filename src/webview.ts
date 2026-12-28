import * as vscode from 'vscode';
import { COLOR_ROLE_DEFINITIONS, ThemeDefinition } from './themeModel';
import { getTranslations, Language, translate, TranslationKey } from './i18n';

export function createThemeWebviewHtml(webview: vscode.Webview, language: Language): string {
  const nonce = getNonce();
  const roleKeys: Record<string, TranslationKey> = {
    background: 'roleBackground',
    text: 'roleText',
    border: 'roleBorder',
    title: 'roleTitle',
    syntax: 'roleSyntax',
    literal: 'roleLiteral',
    alert: 'roleAlert',
    error: 'roleError',
    diffRemoved: 'roleDiffRemoved',
    diffInserted: 'roleDiffInserted'
  };
  const groupKeys: Record<string, TranslationKey> = {
    Interfaz: 'groupInterface',
    Editor: 'groupEditor',
    'Comparacion diff': 'groupDiff'
  };
  const roleData = JSON.stringify(COLOR_ROLE_DEFINITIONS.map((role) => ({
    ...role,
    label: translate(language, roleKeys[role.id]),
    group: translate(language, groupKeys[role.group])
  })));
  const messages = JSON.stringify(getTranslations(language));

  return `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}';">
  <title>${translate(language, 'themeStudioTitle')}</title>
  <style nonce="${nonce}">
    :root { color-scheme: var(--vscode-color-scheme, light dark); }
    body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); background-color: var(--vscode-editor-background); padding: 0 1.25rem 2rem; }
    h1 { font-size: 1.45rem; }
    button, input, select { font: inherit; }
    button { margin: .2rem; padding: .35rem .7rem; }
    .toolbar, .theme-row, .form-actions, .preview-actions { display: flex; align-items: center; flex-wrap: wrap; gap: .35rem; }
    .toolbar { border-bottom: 1px solid var(--vscode-panel-border); padding-bottom: .8rem; }
    #theme-list { margin: .8rem 0 1.2rem; }
    .theme-row { padding: .45rem; border-bottom: 1px solid var(--vscode-panel-border); }
    .theme-name { flex: 1; min-width: 10rem; }
    #editor { border-top: 1px solid var(--vscode-panel-border); padding-top: .6rem; }
    .form-row { display: grid; grid-template-columns: minmax(9rem, 1fr) minmax(8rem, 1fr) 3rem; align-items: center; gap: .7rem; margin: .4rem 0; }
    .form-row input[type="text"] { width: 100%; box-sizing: border-box; }
    .form-row input[type="color"] { width: 2.7rem; height: 2rem; padding: 0; }
    .metadata { display: flex; flex-wrap: wrap; gap: 1rem; margin: .8rem 0; }
    .metadata label { display: flex; gap: .5rem; align-items: center; }
    #color-validation-notice { margin: .6rem 0; }
    #color-validation-notice.warning { color: var(--vscode-editorWarning-foreground); }
    #color-validation-notice.error { color: var(--vscode-errorForeground); }
    .form-row.color-warning input { outline: 1px solid var(--vscode-editorWarning-foreground); }
    .form-row.color-error input { outline: 1px solid var(--vscode-errorForeground); }
    fieldset { border: 1px solid var(--vscode-panel-border); margin: .8rem 0; }
    legend { color: var(--vscode-descriptionForeground); }
    #notice { min-height: 1.4rem; margin: .6rem 0; }
    #notice.error { color: var(--vscode-errorForeground); }
    .muted { color: var(--vscode-descriptionForeground); }
    @media (max-width: 600px) { .form-row { grid-template-columns: 1fr 1fr 2.7rem; } }
  </style>
</head>
<body>
  <h1>${translate(language, 'themeStudioTitle')}</h1>
  <p class="muted">${translate(language, 'themeStudioDescription')}</p>
  <div class="toolbar">
    <button id="new-theme">${translate(language, 'newTheme')}</button>
    <button id="generate-selected">${translate(language, 'generateSelected')}</button>
    <button id="generate-all">${translate(language, 'generateAll')}</button>
  </div>
  <div id="notice" role="status" aria-live="polite"></div>
  <section id="theme-list" aria-label="${translate(language, 'savedThemes')}"></section>
  <section id="editor" hidden>
    <h2 id="editor-title">${translate(language, 'editTheme')}</h2>
    <div class="metadata">
      <label>${translate(language, 'themeName')} <input id="theme-name" type="text" maxlength="64" required></label>
      <label>${translate(language, 'themeType')}
        <select id="theme-type">
          <option value="dark">${translate(language, 'dark')}</option>
          <option value="light">${translate(language, 'light')}</option>
          <option value="hc-dark">${translate(language, 'highContrastDark')}</option>
          <option value="hc-light">${translate(language, 'highContrastLight')}</option>
        </select>
      </label>
    </div>
    <p id="color-validation-notice" hidden role="status" aria-live="polite"></p>
    <div id="color-fields"></div>
    <div class="form-actions">
      <button id="save-theme">${translate(language, 'saveTheme')}</button>
      <button id="cancel-edit">${translate(language, 'cancel')}</button>
      <button id="preview-theme">${translate(language, 'previewInWindow')}</button>
    </div>
    <div class="preview-actions" id="preview-actions" hidden>
      <button id="confirm-preview">${translate(language, 'keepPreview')}</button>
      <button id="cancel-preview">${translate(language, 'cancelPreview')}</button>
    </div>
  </section>
  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    const roles = ${roleData};
    const messages = ${messages};
    function tr(key, values = {}) {
      return messages[key].replace(/\{(\w+)\}/g, (placeholder, name) =>
        Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : placeholder
      );
    }
    let themes = [];
    let editingId = null;
    let editingColors = {};
    let previewActive = false;
    let validationRequestId = 0;
    const notice = document.getElementById('notice');
    const list = document.getElementById('theme-list');
    const editor = document.getElementById('editor');
    const colorValidationNotice = document.getElementById('color-validation-notice');
    const roleGroups = [...new Set(roles.map(role => role.group))];

    function showNotice(message, isError = false) {
      notice.textContent = message;
      notice.className = isError ? 'error' : '';
    }

    function requestColorValidation() {
      if (editingId === null || editor.hidden) return;
      validationRequestId += 1;
      vscode.postMessage({
        type: 'validateColors',
        requestId: validationRequestId,
        themeType: document.getElementById('theme-type').value,
        colors: editingColors
      });
    }

    function applyColorValidation(message) {
      if (message.requestId !== validationRequestId) return;
      const issues = Array.isArray(message.issues) ? message.issues : [];
      const issueRoles = new Set(issues.map(issue => issue.role));
      for (const role of roles) {
        const row = document.getElementById('hex-' + role.id)?.closest('.form-row');
        if (row) {
          row.classList.toggle('color-warning', message.mode === 'warn' && issueRoles.has(role.id));
          row.classList.toggle('color-error', message.mode === 'control' && issueRoles.has(role.id));
        }
      }

      colorValidationNotice.className = '';
      if (message.mode === 'none' || issues.length === 0) {
        colorValidationNotice.textContent = '';
        colorValidationNotice.hidden = true;
        colorValidationNotice.setAttribute('role', 'status');
        return;
      }

      const themeTypes = {
        dark: tr('dark'),
        light: tr('light'),
        'hc-dark': tr('highContrastDark'),
        'hc-light': tr('highContrastLight')
      };
      const roleNames = issues
        .map(issue => roles.find(role => role.id === issue.role)?.label)
        .filter(Boolean)
        .join(', ');
      const isWarning = message.mode === 'warn';
      colorValidationNotice.className = isWarning ? 'warning' : 'error';
      colorValidationNotice.textContent = tr(
        isWarning ? 'colorValidationWarning' : 'colorValidationError',
        { themeType: themeTypes[document.getElementById('theme-type').value], roles: roleNames }
      );
      colorValidationNotice.hidden = false;
      colorValidationNotice.setAttribute('role', isWarning ? 'status' : 'alert');
    }

    function renderThemes() {
      list.replaceChildren();
      if (themes.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = tr('emptyThemeList');
        list.append(empty);
        return;
      }
      for (const theme of themes) {
        const row = document.createElement('div');
        row.className = 'theme-row';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'theme-selection';
        checkbox.value = theme.id;
        checkbox.setAttribute('aria-label', tr('selectTheme', { name: theme.name }));
        const name = document.createElement('strong');
        name.className = 'theme-name';
        const themeTypes = {
          dark: tr('dark'),
          light: tr('light'),
          'hc-dark': tr('highContrastDark'),
          'hc-light': tr('highContrastLight')
        };
        name.textContent = theme.name + ' (' + (themeTypes[theme.type] || theme.type) + ')';
        const edit = document.createElement('button');
        edit.textContent = tr('editTheme');
        edit.addEventListener('click', () => openEditor(theme));
        const preview = document.createElement('button');
        preview.textContent = tr('preview');
        preview.addEventListener('click', () => vscode.postMessage({ type: 'preview', id: theme.id }));
        const remove = document.createElement('button');
        remove.textContent = tr('delete');
        remove.addEventListener('click', () => {
          if (confirm(tr('confirmDeleteTheme', { name: theme.name }))) {
            vscode.postMessage({ type: 'delete', id: theme.id });
          }
        });
        row.append(checkbox, name, edit, preview, remove);
        list.append(row);
      }
    }

    function openEditor(theme) {
      editingId = theme.id;
      editingColors = { ...theme.colors };
      document.getElementById('editor-title').textContent = tr('editTheme');
      document.getElementById('theme-name').value = theme.name;
      document.getElementById('theme-type').value = theme.type;
      renderColorFields();
      editor.hidden = false;
      requestColorValidation();
      editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderColorFields() {
      const container = document.getElementById('color-fields');
      container.replaceChildren();
      for (const group of roleGroups) {
        const fieldset = document.createElement('fieldset');
        const legend = document.createElement('legend');
        legend.textContent = group;
        fieldset.append(legend);
        for (const role of roles.filter(item => item.group === group)) {
          const row = document.createElement('div');
          row.className = 'form-row';
          const label = document.createElement('label');
          label.textContent = role.label;
          label.htmlFor = 'hex-' + role.id;
          const hex = document.createElement('input');
          hex.id = 'hex-' + role.id;
          hex.type = 'text';
          hex.value = editingColors[role.id];
          hex.autocomplete = 'off';
          hex.setAttribute('aria-label', tr('colorHexLabel', { name: role.label }));
          const picker = document.createElement('input');
          picker.type = 'color';
          picker.value = /^#[0-9a-fA-F]{6}/.test(editingColors[role.id])
            ? editingColors[role.id].slice(0, 7)
            : '#000000';
          picker.setAttribute('aria-label', tr('chooseColor', { name: role.label }));
          picker.addEventListener('input', () => {
            hex.value = picker.value.toUpperCase();
            editingColors[role.id] = hex.value;
            requestColorValidation();
          });
          hex.addEventListener('input', () => {
            editingColors[role.id] = hex.value.trim();
            if (/^#[0-9a-fA-F]{6}$/.test(hex.value.trim())) {
              picker.value = hex.value.trim();
            }
            requestColorValidation();
          });
          row.append(label, hex, picker);
          fieldset.append(row);
        }
        container.append(fieldset);
      }
    }

    function beginNewTheme(theme) {
      editingId = theme.id;
      editingColors = { ...theme.colors };
      document.getElementById('editor-title').textContent = tr('createTheme');
      document.getElementById('theme-name').value = theme.name;
      document.getElementById('theme-type').value = theme.type;
      renderColorFields();
      editor.hidden = false;
      requestColorValidation();
      document.getElementById('theme-name').focus();
    }

    function setPreviewActive(active) {
      previewActive = active;
      document.getElementById('preview-actions').hidden = !active;
    }

    function selectedIds() {
      return [...document.querySelectorAll('.theme-selection:checked')].map(item => item.value);
    }

    window.addEventListener('message', event => {
      const message = event.data;
      if (message.type === 'themes') {
        themes = message.themes;
        renderThemes();
      } else if (message.type === 'newTheme') {
        beginNewTheme(message.theme);
      } else if (message.type === 'saved') {
        showNotice(tr('themeSavedNotice'));
        document.getElementById('editor').hidden = true;
      } else if (message.type === 'previewStarted') {
        setPreviewActive(true);
        showNotice(tr('previewActive'));
      } else if (message.type === 'previewEnded') {
        setPreviewActive(false);
        showNotice(message.kept ? tr('previewKept') : tr('previewCancelled'));
      } else if (message.type === 'generated') {
        showNotice(tr('filesGeneratedAt', { directory: message.directory }));
      } else if (message.type === 'error') {
        showNotice(message.message, true);
      } else if (message.type === 'colorValidation') {
        applyColorValidation(message);
      } else if (message.type === 'saveCancelled') {
        showNotice(tr('colorSaveCancelled'));
      } else if (message.type === 'refreshColorValidation') {
        requestColorValidation();
      }
    });

    document.getElementById('theme-type').addEventListener('change', requestColorValidation);
    document.getElementById('new-theme').addEventListener('click', () => vscode.postMessage({ type: 'newTheme' }));
    document.getElementById('generate-selected').addEventListener('click', () => {
      const ids = selectedIds();
      if (ids.length === 0) {
        showNotice(tr('selectThemeToGenerate'), true);
        return;
      }
      vscode.postMessage({ type: 'generateSelected', ids });
    });
    document.getElementById('generate-all').addEventListener('click', () => vscode.postMessage({ type: 'generateAll' }));
    document.getElementById('save-theme').addEventListener('click', () => {
      const name = document.getElementById('theme-name').value.trim();
      if (!name) {
        showNotice(tr('themeNameRequired'), true);
        return;
      }
      vscode.postMessage({
        type: 'save',
        theme: {
          id: editingId,
          name,
          type: document.getElementById('theme-type').value,
          colors: editingColors
        }
      });
    });
    document.getElementById('cancel-edit').addEventListener('click', () => {
      editor.hidden = true;
      showNotice('');
    });
    document.getElementById('preview-theme').addEventListener('click', () => {
      vscode.postMessage({
        type: 'previewDraft',
        theme: {
          id: editingId,
          name: document.getElementById('theme-name').value.trim() || tr('previewInWindow'),
          type: document.getElementById('theme-type').value,
          colors: editingColors
        }
      });
    });
    document.getElementById('confirm-preview').addEventListener('click', () => vscode.postMessage({ type: 'confirmPreview' }));
    document.getElementById('cancel-preview').addEventListener('click', () => vscode.postMessage({ type: 'cancelPreview' }));
    window.addEventListener('load', () => vscode.postMessage({ type: 'ready' }));
  </script>
</body>
</html>`;
}

function getNonce(): string {
  const values = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';
  for (let index = 0; index < 32; index += 1) {
    nonce += values.charAt(Math.floor(Math.random() * values.length));
  }
  return nonce;
}
