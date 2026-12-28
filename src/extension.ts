import { promises as fs, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as vscode from 'vscode';
import { buildWorkspaceConfiguration, getWorkspaceFolderPath, readThemes, saveTheme, Theme } from './themeStore';
import { deactivateThemeStudio, registerThemeStudio } from './themeStudioManager';
import { showWorkspaceExportForm } from './workspaceExportForm';
import { getCurrentLanguage, localizeErrorMessage, t } from './localization';

const themeFileName = 'themespace.json';

function getThemeFilePath(): string | undefined {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  return workspaceFolder ? join(workspaceFolder.uri.fsPath, '.vscode', themeFileName) : undefined;
}

async function createTheme(): Promise<void> {
  const filePath = getThemeFilePath();
  if (!filePath) {
    void vscode.window.showErrorMessage(t('openWorkspaceToSave'));
    return;
  }

  const name = await vscode.window.showInputBox({
    prompt: t('themeNamePrompt'),
    placeHolder: t('themeNamePlaceholder')
  });
  if (name === undefined) {
    return;
  }
  if (!name.trim()) {
    void vscode.window.showErrorMessage(t('themeNameRequired'));
    return;
  }

  const colorsText = await vscode.window.showInputBox({
    prompt: t('colorsPrompt'),
    placeHolder: t('colorsPlaceholder')
  });
  if (colorsText === undefined) {
    return;
  }

  let colors: unknown;
  try {
    colors = JSON.parse(colorsText);
  } catch {
    void vscode.window.showErrorMessage(t('colorsJsonInvalid'));
    return;
  }

  if (
    typeof colors !== 'object' ||
    colors === null ||
    Array.isArray(colors) ||
    !Object.entries(colors).every(([key, value]) => key.length > 0 && typeof value === 'string')
  ) {
    void vscode.window.showErrorMessage(t('colorEntriesInvalid'));
    return;
  }

  const theme: Theme = { name: name.trim(), colors: colors as Record<string, string> };
  try {
    const savedThemes = readThemes(filePath);
    if (savedThemes.some((savedTheme) => savedTheme.name === theme.name)) {
      const overwrite = await vscode.window.showWarningMessage(
        t('themeAlreadyExists', { name: theme.name }),
        t('replace')
      );
      if (overwrite !== t('replace')) {
        return;
      }
    }
    saveTheme(filePath, theme);
    void vscode.window.showInformationMessage(t('themeSaved', { name: theme.name }));
  } catch (error) {
    const message = error instanceof Error ? localizeErrorMessage(error.message) : String(error);
    void vscode.window.showErrorMessage(t('saveThemeFailed', { error: message }));
  }
}

interface ThemeQuickPickItem extends vscode.QuickPickItem {
  theme?: Theme;
  allThemes?: boolean;
}

async function generateWorkspace(): Promise<void> {
  const filePath = getThemeFilePath();
  if (!filePath) {
    void vscode.window.showErrorMessage(t('openWorkspaceToLoad'));
    return;
  }

  let themes: Theme[];
  try {
    themes = readThemes(filePath);
  } catch (error) {
    const message = error instanceof Error ? localizeErrorMessage(error.message) : String(error);
    void vscode.window.showErrorMessage(t('readThemesFailed', { error: message }));
    return;
  }

  if (themes.length === 0) {
    void vscode.window.showInformationMessage(t('noThemes'));
    return;
  }

  const items: ThemeQuickPickItem[] = [
    { label: t('allThemes'), description: t('allThemesDescription'), allThemes: true },
    ...themes.map((theme) => ({ label: theme.name, theme }))
  ];
  const selected = await vscode.window.showQuickPick(items, {
    canPickMany: true,
    placeHolder: t('selectThemesPlaceholder')
  });
  if (!selected?.length) {
    return;
  }

  const selectedThemes = selected.some((item) => item.allThemes)
    ? themes
    : selected.flatMap((item) => (item.theme ? [item.theme] : []));
  if (selectedThemes.length === 0) {
    return;
  }

  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  if (!workspaceFolder) {
    void vscode.window.showErrorMessage(t('workspaceUnavailable'));
    return;
  }

  try {
    const form = await showWorkspaceExportForm(
      selectedThemes.map((theme) => ({ themeName: theme.name, defaultName: theme.name })),
      workspaceFolder.uri.fsPath,
      getCurrentLanguage()
    );
    if (!form) {
      return;
    }

    const outputDirectory = form.inThemes ? join(form.destination, 'themes') : form.destination;
    const workspaceFiles = selectedThemes.map((theme, index) => ({
      theme,
      path: join(outputDirectory, `${form.filenames[index]}.code-workspace`)
    }));

    const existing: string[] = [];
    for (const workspaceFile of workspaceFiles) {
      try {
        await fs.access(workspaceFile.path);
        existing.push(workspaceFile.path);
      } catch (error) {
        if (!isNodeError(error, 'ENOENT')) {
          throw error;
        }
      }
    }
    if (existing.length > 0) {
      const answer = await vscode.window.showWarningMessage(
        t('existingWorkspaces', { paths: existing.join(', ') }),
        { modal: true },
        t('replace')
      );
      if (answer !== t('replace')) {
        return;
      }
    }

    for (const workspaceFile of workspaceFiles) {
      const folderPath = getWorkspaceFolderPath(workspaceFile.path, workspaceFolder.uri.fsPath);
      const configuration = buildWorkspaceConfiguration([workspaceFile.theme], folderPath);
      mkdirSync(dirname(workspaceFile.path), { recursive: true });
      writeFileSync(workspaceFile.path, `${JSON.stringify(configuration, null, 2)}\n`, 'utf8');
    }
    void vscode.window.showInformationMessage(
      t('generatedWorkspaces', { count: workspaceFiles.length, directory: outputDirectory })
    );
  } catch (error) {
    const message = error instanceof Error ? localizeErrorMessage(error.message) : String(error);
    void vscode.window.showErrorMessage(t('generateWorkspaceFailed', { error: message }));
  }
}

function isNodeError(error: unknown, code: string): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error && error.code === code;
}

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('themespace.createTheme', createTheme),
    vscode.commands.registerCommand('themespace.generateWorkspace', generateWorkspace),
    registerThemeStudio(context)
  );
}

export async function deactivate(): Promise<void> {
  await deactivateThemeStudio();
}
