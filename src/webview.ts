import * as vscode from 'vscode';
import { COLOR_ROLE_DEFINITIONS, ThemeDefinition } from './themeModel';

export function createThemeWebviewHtml(webview: vscode.Webview): string {
  const nonce = getNonce();
  const roleData = JSON.stringify(COLOR_ROLE_DEFINITIONS);

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}';">
  <title>Tema Studio</title>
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
    fieldset { border: 1px solid var(--vscode-panel-border); margin: .8rem 0; }
    legend { color: var(--vscode-descriptionForeground); }
    #notice { min-height: 1.4rem; margin: .6rem 0; }
    #notice.error { color: var(--vscode-errorForeground); }
    .muted { color: var(--vscode-descriptionForeground); }
    @media (max-width: 600px) { .form-row { grid-template-columns: 1fr 1fr 2.7rem; } }
  </style>
</head>
<body>
  <h1>Tema Studio</h1>
  <p class="muted">Administra tus colores, previsualiza los cambios y exporta temas con su workspace.</p>
  <div class="toolbar">
    <button id="new-theme">Nuevo tema</button>
    <button id="generate-selected">Generar seleccionados</button>
    <button id="generate-all">Generar todos</button>
  </div>
  <div id="notice" role="status" aria-live="polite"></div>
  <section id="theme-list" aria-label="Temas guardados"></section>
  <section id="editor" hidden>
    <h2 id="editor-title">Editar tema</h2>
    <div class="metadata">
      <label>Nombre <input id="theme-name" type="text" maxlength="64" required></label>
      <label>Tipo
        <select id="theme-type">
          <option value="dark">Oscuro</option>
          <option value="light">Claro</option>
          <option value="hc-dark">Alto contraste oscuro</option>
          <option value="hc-light">Alto contraste claro</option>
        </select>
      </label>
    </div>
    <div id="color-fields"></div>
    <div class="form-actions">
      <button id="save-theme">Guardar tema</button>
      <button id="cancel-edit">Cancelar</button>
      <button id="preview-theme">Previsualizar en esta ventana</button>
    </div>
    <div class="preview-actions" id="preview-actions" hidden>
      <button id="confirm-preview">Confirmar y conservar colores en este workspace</button>
      <button id="cancel-preview">Cancelar vista previa</button>
    </div>
  </section>
  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    const roles = ${roleData};
    let themes = [];
    let editingId = null;
    let editingColors = {};
    let previewActive = false;
    const notice = document.getElementById('notice');
    const list = document.getElementById('theme-list');
    const editor = document.getElementById('editor');
    const roleGroups = [...new Set(roles.map(role => role.group))];

    function showNotice(message, isError = false) {
      notice.textContent = message;
      notice.className = isError ? 'error' : '';
    }

    function renderThemes() {
      list.replaceChildren();
      if (themes.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = 'Todavia no hay temas guardados. Crea el primero para comenzar.';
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
        checkbox.setAttribute('aria-label', 'Seleccionar ' + theme.name);
        const name = document.createElement('strong');
        name.className = 'theme-name';
        name.textContent = theme.name + ' (' + theme.type + ')';
        const edit = document.createElement('button');
        edit.textContent = 'Editar';
        edit.addEventListener('click', () => openEditor(theme));
        const preview = document.createElement('button');
        preview.textContent = 'Previsualizar';
        preview.addEventListener('click', () => vscode.postMessage({ type: 'preview', id: theme.id }));
        const remove = document.createElement('button');
        remove.textContent = 'Eliminar';
        remove.addEventListener('click', () => {
          if (confirm('Eliminar el tema "' + theme.name + '"?')) {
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
      document.getElementById('editor-title').textContent = 'Editar tema';
      document.getElementById('theme-name').value = theme.name;
      document.getElementById('theme-type').value = theme.type;
      renderColorFields();
      editor.hidden = false;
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
          hex.setAttribute('aria-label', role.label + ' en hexadecimal');
          const picker = document.createElement('input');
          picker.type = 'color';
          picker.value = /^#[0-9a-fA-F]{6}/.test(editingColors[role.id])
            ? editingColors[role.id].slice(0, 7)
            : '#000000';
          picker.setAttribute('aria-label', 'Elegir ' + role.label);
          picker.addEventListener('input', () => {
            hex.value = picker.value.toUpperCase();
            editingColors[role.id] = hex.value;
          });
          hex.addEventListener('input', () => {
            editingColors[role.id] = hex.value.trim();
            if (/^#[0-9a-fA-F]{6}$/.test(hex.value.trim())) {
              picker.value = hex.value.trim();
            }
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
      document.getElementById('editor-title').textContent = 'Crear tema';
      document.getElementById('theme-name').value = theme.name;
      document.getElementById('theme-type').value = theme.type;
      renderColorFields();
      editor.hidden = false;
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
        showNotice('Tema guardado.');
        document.getElementById('editor').hidden = true;
      } else if (message.type === 'previewStarted') {
        setPreviewActive(true);
        showNotice('Vista previa activa en esta ventana.');
      } else if (message.type === 'previewEnded') {
        setPreviewActive(false);
        showNotice(message.kept ? 'Colores conservados en la configuracion del workspace.' : 'Vista previa cancelada; se restauro la configuracion anterior.');
      } else if (message.type === 'generated') {
        showNotice('Archivos generados en: ' + message.directory);
      } else if (message.type === 'error') {
        showNotice(message.message, true);
      }
    });

    document.getElementById('new-theme').addEventListener('click', () => vscode.postMessage({ type: 'newTheme' }));
    document.getElementById('generate-selected').addEventListener('click', () => {
      const ids = selectedIds();
      if (ids.length === 0) {
        showNotice('Selecciona al menos un tema para generar.', true);
        return;
      }
      vscode.postMessage({ type: 'generateSelected', ids });
    });
    document.getElementById('generate-all').addEventListener('click', () => vscode.postMessage({ type: 'generateAll' }));
    document.getElementById('save-theme').addEventListener('click', () => {
      const name = document.getElementById('theme-name').value.trim();
      if (!name) {
        showNotice('El nombre del tema es obligatorio.', true);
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
          name: document.getElementById('theme-name').value.trim() || 'Vista previa',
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
