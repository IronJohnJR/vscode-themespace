import * as vscode from 'vscode';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { createWorkspaceExportFormHtml, WorkspaceFormEntry } from './workspaceExportFormView';

export interface WorkspaceExportFormResult {
  destination: string;
  inThemes: boolean;
  filenames: string[];
}

export async function showWorkspaceExportForm(
  entries: WorkspaceFormEntry[],
  initialDirectory = ''
): Promise<WorkspaceExportFormResult | undefined> {
  if (entries.length === 0) {
    throw new Error('Selecciona al menos un tema para generar.');
  }

  const panel = vscode.window.createWebviewPanel(
    'themespace.workspaceExportForm',
    'Generar workspaces',
    vscode.ViewColumn.Active,
    { enableScripts: true }
  );
  panel.webview.html = createWorkspaceExportFormHtml(entries, initialDirectory);

  return new Promise((resolve) => {
    let completed = false;
    let currentDirectory = initialDirectory;
    const finish = (result: WorkspaceExportFormResult | undefined): void => {
      if (completed) {
        return;
      }
      completed = true;
      messageSubscription.dispose();
      disposeSubscription.dispose();
      panel.dispose();
      resolve(result);
    };
    const sendError = (message: string): void => {
      void panel.webview.postMessage({ type: 'formError', message });
    };
    const messageSubscription = panel.webview.onDidReceiveMessage((message: unknown) => {
      void handleMessage(message);
    });
    const disposeSubscription = panel.onDidDispose(() => {
      if (!completed) {
        completed = true;
        messageSubscription.dispose();
        resolve(undefined);
      }
    });

    async function handleMessage(message: unknown): Promise<void> {
      if (!isRecord(message) || typeof message.type !== 'string') {
        sendError('El formulario envió una solicitud inválida.');
        return;
      }
      if (message.type === 'cancel') {
        finish(undefined);
        return;
      }
      if (message.type === 'browseDestination') {
        try {
          const defaultUri = currentDirectory ? vscode.Uri.file(currentDirectory) : undefined;
          const folders = await vscode.window.showOpenDialog({
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: 'Seleccionar carpeta destino',
            defaultUri
          });
          if (folders?.[0]) {
            currentDirectory = folders[0].fsPath;
            await panel.webview.postMessage({
              type: 'destinationSelected',
              path: currentDirectory
            });
          }
        } catch (error) {
          sendError(errorMessage(error));
        }
        return;
      }
      if (
        message.type !== 'generate' ||
        typeof message.destination !== 'string' ||
        typeof message.inThemes !== 'boolean' ||
        !Array.isArray(message.filenames) ||
        !message.filenames.every((filename) => typeof filename === 'string')
      ) {
        sendError('El formulario envió datos inválidos.');
        return;
      }

      try {
        const destination = message.destination.trim();
        if (!path.isAbsolute(destination)) {
          throw new Error('Selecciona una carpeta destino válida.');
        }
        const stat = await fs.stat(destination);
        if (!stat.isDirectory()) {
          throw new Error('El destino seleccionado no es una carpeta.');
        }
        if (message.filenames.length !== entries.length) {
          throw new Error('Falta un nombre de archivo para uno o más temas.');
        }
        const filenames = normalizeFilenames(message.filenames);
        finish({
          destination: path.resolve(destination),
          inThemes: message.inThemes,
          filenames
        });
      } catch (error) {
        sendError(errorMessage(error));
      }
    }
  });
}

function normalizeFilenames(values: string[]): string[] {
  const filenames = values.map((value) => {
    let name = value.trim();
    if (name.toLowerCase().endsWith('.code-workspace')) {
      name = name.slice(0, -'.code-workspace'.length).trim();
    }
    if (
      !name ||
      name.length > 120 ||
      /[<>:"/\\|?*]/.test(name) ||
      /[. ]$/.test(name) ||
      name === '.' ||
      name === '..'
    ) {
      throw new Error('Los nombres deben ser válidos para archivos .code-workspace.');
    }
    return name;
  });
  if (new Set(filenames.map((name) => name.toLowerCase())).size !== filenames.length) {
    throw new Error('Cada workspace debe tener un nombre de archivo distinto.');
  }
  return filenames;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
