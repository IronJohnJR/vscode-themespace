import * as vscode from 'vscode';
import { createThemeId, ThemeStore } from './themeStudioStore';
import {
  normalizeTheme,
  ThemeDefinition,
  toSemanticTokenRules,
  toTokenColorCustomizations,
  toWorkbenchColors
} from './themeModel';
import { createGeneratedThemeFiles, writeThemeExport } from './themeGenerator';
import { createThemeWebviewHtml } from './webview';
import { showWorkspaceExportForm } from './workspaceExportForm';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';

const PREVIEW_SETTING_KEYS = [
  'workbench.colorCustomizations',
  'editor.tokenColorCustomizations',
  'editor.semanticTokenColorCustomizations'
] as const;

type PreviewSettingKey = typeof PREVIEW_SETTING_KEYS[number];
type PreviewSnapshot = Map<PreviewSettingKey, unknown>;

let store: ThemeStore;
let panel: vscode.WebviewPanel | undefined;
let previewSnapshot: PreviewSnapshot | undefined;
let previewThemeId: string | undefined;

export function registerThemeStudio(context: vscode.ExtensionContext): vscode.Disposable {
  return vscode.commands.registerCommand('themespace.manageThemes', async () => {
    try {
      store = new ThemeStore(context.globalStorageUri.fsPath);
      await store.initialize();
      openManager(context);
    } catch (error) {
      void vscode.window.showErrorMessage(`No se pudo abrir Tema Studio: ${errorMessage(error)}`);
    }
  });
}

export async function deactivateThemeStudio(): Promise<void> {
  if (previewSnapshot) {
    await restorePreview();
  }
}

function openManager(context: vscode.ExtensionContext): void {
  if (panel) {
    panel.reveal(vscode.ViewColumn.Active);
    return;
  }

  panel = vscode.window.createWebviewPanel(
    'temaStudio.manager',
    'Tema Studio',
    vscode.ViewColumn.Active,
    {
      enableScripts: true,
      retainContextWhenHidden: true
    }
  );
  panel.webview.html = createThemeWebviewHtml(panel.webview);
  panel.webview.onDidReceiveMessage((message: unknown) => {
    void handleWebviewMessage(context, message);
  }, undefined, context.subscriptions);
  panel.onDidDispose(() => {
    panel = undefined;
    if (previewSnapshot) {
      void restorePreview().catch((error: unknown) => {
        void vscode.window.showErrorMessage(`No se pudo restaurar la vista previa: ${errorMessage(error)}`);
      });
    }
  }, undefined, context.subscriptions);
}

async function handleWebviewMessage(context: vscode.ExtensionContext, message: unknown): Promise<void> {
  try {
    if (!isRecord(message) || typeof message.type !== 'string') {
      throw new Error('Se recibio un mensaje invalido desde el editor de temas.');
    }

    switch (message.type) {
      case 'ready':
        await sendThemes();
        return;
      case 'newTheme': {
        const theme = {
          id: createThemeId(),
          name: 'Nuevo tema',
          type: 'dark',
          colors: {
            background: '#121526',
            text: '#FFFFFF',
            border: '#4959AC',
            title: '#0F1D65',
            syntax: '#7EFCFC',
            literal: '#EDFFC2',
            alert: '#FFCC66',
            error: '#FF6677',
            diffRemoved: '#E1C2FF',
            diffInserted: '#EDFFC2'
          }
        };
        await send({ type: 'newTheme', theme });
        return;
      }
      case 'save': {
        const theme = await store.save(message.theme);
        await send({ type: 'saved', theme });
        await sendThemes();
        return;
      }
      case 'delete': {
        const id = requireString(message.id, 'id');
        if (previewThemeId === id) {
          await restorePreview();
        }
        await store.delete(id);
        await sendThemes();
        return;
      }
      case 'preview': {
        const theme = await store.get(requireString(message.id, 'id'));
        await applyPreview(theme);
        await send({ type: 'previewStarted', id: theme.id });
        return;
      }
      case 'previewDraft': {
        const theme = normalizeTheme(message.theme);
        await applyPreview(theme);
        await send({ type: 'previewStarted', id: theme.id });
        return;
      }
      case 'confirmPreview':
        finishPreview();
        await send({ type: 'previewEnded', kept: true });
        return;
      case 'cancelPreview':
        await restorePreview();
        await send({ type: 'previewEnded', kept: false });
        return;
      case 'generateSelected': {
        const ids = requireStringArray(message.ids, 'ids');
        const themes = await Promise.all(ids.map((id) => store.get(id)));
        await generateThemes(themes);
        return;
      }
      case 'generateAll': {
        const themes = await store.list();
        if (themes.length === 0) {
          throw new Error('No hay temas para generar.');
        }
        await generateThemes(themes);
        return;
      }
      default:
        throw new Error(`Operacion no reconocida: ${message.type}`);
    }
  } catch (error) {
    await send({ type: 'error', message: errorMessage(error) });
  }
}

async function sendThemes(): Promise<void> {
  await send({ type: 'themes', themes: await store.list() });
}

async function send(message: Record<string, unknown>): Promise<void> {
  if (panel) {
    await panel.webview.postMessage(message);
  }
}

async function applyPreview(theme: ThemeDefinition): Promise<void> {
  if (!vscode.workspace.workspaceFolders?.length && !vscode.workspace.workspaceFile) {
    throw new Error('Abre una carpeta o workspace antes de usar la vista previa temporal.');
  }
  if (previewSnapshot) {
    await restorePreview();
  }

  const configuration = vscode.workspace.getConfiguration();
  const previous = new Map<PreviewSettingKey, unknown>();
  const updates = new Map<PreviewSettingKey, unknown>();
  for (const key of PREVIEW_SETTING_KEYS) {
    previous.set(key, configuration.inspect<unknown>(key)?.workspaceValue);
  }

  const previousColors = asStringRecord(previous.get('workbench.colorCustomizations'));
  updates.set('workbench.colorCustomizations', {
    ...previousColors,
    ...toWorkbenchColors(theme)
  });

  const previousTokens = asRecord(previous.get('editor.tokenColorCustomizations'));
  const previousTokenRules = Array.isArray(previousTokens.textMateRules)
    ? previousTokens.textMateRules.filter((rule) => !isTemaStudioRule(rule))
    : [];
  updates.set('editor.tokenColorCustomizations', {
    ...previousTokens,
    textMateRules: [...previousTokenRules, ...toTokenColorCustomizations(theme).textMateRules]
  });

  const previousSemantic = asRecord(previous.get('editor.semanticTokenColorCustomizations'));
  updates.set('editor.semanticTokenColorCustomizations', {
    ...previousSemantic,
    enabled: true,
    rules: {
      ...asStringRecord(previousSemantic.rules),
      ...toSemanticTokenRules(theme)
    }
  });

  const applied: PreviewSettingKey[] = [];
  try {
    for (const key of PREVIEW_SETTING_KEYS) {
      await configuration.update(key, updates.get(key), vscode.ConfigurationTarget.Workspace);
      applied.push(key);
    }
  } catch (error) {
    const restoreErrors: string[] = [];
    for (const key of applied.reverse()) {
      try {
        await configuration.update(key, previous.get(key), vscode.ConfigurationTarget.Workspace);
      } catch (restoreError) {
        restoreErrors.push(`${key}: ${errorMessage(restoreError)}`);
      }
    }
    const suffix = restoreErrors.length > 0 ? ` No se pudieron restaurar: ${restoreErrors.join('; ')}.` : '';
    throw new Error(`No se pudo aplicar la vista previa: ${errorMessage(error)}.${suffix}`);
  }

  previewSnapshot = previous;
  previewThemeId = theme.id;
}

async function restorePreview(): Promise<void> {
  if (!previewSnapshot) {
    return;
  }
  const snapshot = previewSnapshot;
  const configuration = vscode.workspace.getConfiguration();
  const errors: string[] = [];
  for (const key of PREVIEW_SETTING_KEYS) {
    try {
      await configuration.update(key, snapshot.get(key), vscode.ConfigurationTarget.Workspace);
    } catch (error) {
      errors.push(`${key}: ${errorMessage(error)}`);
    }
  }
  previewSnapshot = undefined;
  previewThemeId = undefined;
  if (errors.length > 0) {
    throw new Error(`No se pudo restaurar completamente la configuracion anterior: ${errors.join('; ')}.`);
  }
}

function finishPreview(): void {
  previewSnapshot = undefined;
  previewThemeId = undefined;
}

async function generateThemes(themes: ThemeDefinition[]): Promise<void> {
  const initialDirectory = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? '';
  const form = await showWorkspaceExportForm(
    themes.map((theme) => ({ themeName: theme.name, defaultName: theme.name })),
    initialDirectory
  );
  if (!form) {
    return;
  }

  const exportDirectory = form.destination;
  const workspacesDirectory = form.inThemes
    ? path.join(exportDirectory, 'themes')
    : exportDirectory;
  const files = themes.map((theme) => createGeneratedThemeFiles(theme));
  const destinations = [
    path.join(exportDirectory, 'package.json'),
    ...files.flatMap((generated) => [
      path.join(exportDirectory, 'themes', `${generated.filename}.json`),
    ]),
    ...form.filenames.map((filename) => path.join(workspacesDirectory, `${filename}.code-workspace`))
  ];

  const existing: string[] = [];
  for (const destination of destinations) {
    try {
      await fs.access(destination);
      existing.push(path.basename(destination));
    } catch (error) {
      if (!isNodeError(error, 'ENOENT')) {
        throw error;
      }
    }
  }
  if (existing.length > 0) {
    const answer = await vscode.window.showWarningMessage(
      `Ya existen archivos generados (${existing.join(', ')}). Se reemplazaran esos archivos, pero no se borraran otros.`,
      { modal: true },
      'Reemplazar'
    );
    if (answer !== 'Reemplazar') {
      return;
    }
  }

  await writeThemeExport(exportDirectory, themes, {
    workspaceNames: form.filenames,
    workspacesInThemes: form.inThemes
  });

  const result = vscode.Uri.file(exportDirectory);
  await send({ type: 'generated', directory: result.fsPath });
  void vscode.window.showInformationMessage(`Se generaron ${themes.length} tema(s) y sus workspaces en ${result.fsPath}.`);
}

function asStringRecord(value: unknown): Record<string, string> {
  if (!isRecord(value)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string')
  );
}

function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTemaStudioRule(value: unknown): boolean {
  return isRecord(value) && typeof value.name === 'string' && value.name.startsWith('Tema Studio - ');
}

function requireString(value: unknown, name: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`El campo "${name}" debe ser texto.`);
  }
  return value;
}

function requireStringArray(value: unknown, name: string): string[] {
  if (!Array.isArray(value) || value.length === 0 || value.some((entry) => typeof entry !== 'string')) {
    throw new Error(`El campo "${name}" debe contener al menos un identificador.`);
  }
  return value;
}

function isNodeError(error: unknown, code: string): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error && error.code === code;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
