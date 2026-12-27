export interface WorkspaceFormEntry {
  themeName: string;
  defaultName: string;
}

export function createWorkspaceExportFormHtml(
  entries: WorkspaceFormEntry[],
  initialDirectory = ''
): string {
  const nonce = getNonce();
  const entryFields = entries.map((entry, index) => `
    <div class="file-row">
      <label for="workspace-name-${index}">Archivo de ${escapeHtml(entry.themeName)}</label>
      <input id="workspace-name-${index}" data-workspace-name type="text" value="${escapeHtml(entry.defaultName)}" maxlength="120" autocomplete="off" required>
      <span class="filename-preview" aria-live="polite"></span>
    </div>`).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}';">
  <title>Generar workspaces</title>
  <style nonce="${nonce}">
    :root { color-scheme: var(--vscode-color-scheme, light dark); }
    body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); background-color: var(--vscode-editor-background); max-width: 48rem; padding: 1rem 1.5rem 2rem; }
    h1 { font-size: 1.4rem; }
    p, .muted, .filename-preview { color: var(--vscode-descriptionForeground); }
    form { display: grid; gap: 1rem; margin-top: 1.25rem; }
    button, input { font: inherit; }
    input[type="text"] { box-sizing: border-box; width: 100%; padding: .45rem; color: var(--vscode-input-foreground); background: var(--vscode-input-background); border: 1px solid var(--vscode-input-border, var(--vscode-panel-border)); }
    input:focus { outline: 1px solid var(--vscode-focusBorder); outline-offset: -1px; }
    button { padding: .4rem .8rem; color: var(--vscode-button-foreground); background: var(--vscode-button-background); border: 0; cursor: pointer; }
    button:hover { background: var(--vscode-button-hoverBackground); }
    button.secondary { color: var(--vscode-button-secondaryForeground); background: var(--vscode-button-secondaryBackground); }
    button.secondary:hover { background: var(--vscode-button-secondaryHoverBackground); }
    .destination-row, .actions { display: flex; align-items: center; gap: .55rem; }
    .destination-row input { flex: 1; }
    .file-list { display: grid; gap: .8rem; }
    .file-row { display: grid; gap: .3rem; }
    .location { display: flex; align-items: center; gap: .55rem; }
    .actions { justify-content: flex-end; margin-top: .25rem; }
    #error { min-height: 1.2rem; margin: 0; color: var(--vscode-errorForeground); }
    code { font-family: var(--vscode-editor-font-family); }
  </style>
</head>
<body>
  <h1>Generar workspaces</h1>
  <p class="muted">Elige la carpeta de salida y confirma el nombre de cada archivo. Se creará un workspace por tema.</p>
  <form id="workspace-form">
    <div>
      <label for="destination">Carpeta destino</label>
      <div class="destination-row">
        <input id="destination" type="text" value="${escapeHtml(initialDirectory)}" readonly required>
        <button id="browse" class="secondary" type="button">Examinar...</button>
      </div>
      <p id="location-preview" class="muted"></p>
    </div>
    <label class="location">
      <input id="save-in-themes" type="checkbox">
      Guardar los workspaces en la subcarpeta <code>themes/</code>
    </label>
    <section class="file-list" aria-label="Nombres de archivos por tema">${entryFields}
    </section>
    <p id="error" role="alert" aria-live="polite"></p>
    <div class="actions">
      <button id="cancel" class="secondary" type="button">Cancelar</button>
      <button type="submit">Generar</button>
    </div>
  </form>
  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    const form = document.getElementById('workspace-form');
    const destination = document.getElementById('destination');
    const themesInput = document.getElementById('save-in-themes');
    const locationPreview = document.getElementById('location-preview');
    const error = document.getElementById('error');
    const filenameInputs = [...document.querySelectorAll('[data-workspace-name]')];

    function normalizeName(value) {
      const name = value.trim();
      return name.toLowerCase().endsWith('.code-workspace')
        ? name.slice(0, -'.code-workspace'.length).trim()
        : name;
    }

    function updatePreview() {
      filenameInputs.forEach(input => {
        const name = normalizeName(input.value) || 'workspace';
        input.parentElement.querySelector('.filename-preview').textContent = name + '.code-workspace';
      });
      locationPreview.textContent = themesInput.checked
        ? 'Los workspaces se guardarán en themes/ dentro de la carpeta destino.'
        : 'Los workspaces se guardarán directamente en la carpeta destino.';
    }

    function validateNames(names) {
      const normalized = [];
      for (const value of names) {
        const name = normalizeName(value);
        if (!name) return 'Cada tema debe tener un nombre de archivo.';
        if (name.length > 120) return 'Los nombres no pueden superar los 120 caracteres.';
        if (/[<>:"\\\\|?*]/.test(name) || name.includes('/') || /[. ]$/.test(name)) {
          return 'Los nombres no pueden contener caracteres no válidos para un archivo.';
        }
        const key = name.toLowerCase();
        if (normalized.includes(key)) return 'Cada workspace debe tener un nombre de archivo distinto.';
        normalized.push(key);
      }
      return '';
    }

    filenameInputs.forEach(input => input.addEventListener('input', updatePreview));
    themesInput.addEventListener('change', updatePreview);
    document.getElementById('browse').addEventListener('click', () => {
      vscode.postMessage({ type: 'browseDestination' });
    });
    document.getElementById('cancel').addEventListener('click', () => {
      vscode.postMessage({ type: 'cancel' });
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const names = filenameInputs.map(input => input.value.trim());
      const validationMessage = !destination.value.trim()
        ? 'Selecciona una carpeta destino.'
        : validateNames(names);
      if (validationMessage) {
        error.textContent = validationMessage;
        return;
      }
      error.textContent = '';
      vscode.postMessage({
        type: 'generate',
        destination: destination.value,
        inThemes: themesInput.checked,
        filenames: names.map(normalizeName)
      });
    });
    window.addEventListener('message', event => {
      const message = event.data;
      if (message.type === 'destinationSelected') {
        destination.value = message.path;
        error.textContent = '';
      } else if (message.type === 'formError') {
        error.textContent = message.message;
      }
      updatePreview();
    });
    updatePreview();
    filenameInputs[0]?.focus();
  </script>
</body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/'/g, '&#39;');
}

function getNonce(): string {
  const values = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';
  for (let index = 0; index < 32; index += 1) {
    nonce += values.charAt(Math.floor(Math.random() * values.length));
  }
  return nonce;
}
