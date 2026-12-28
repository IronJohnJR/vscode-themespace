import {
  slugifyThemeName,
  ThemeDefinition,
  toSemanticTokenRules,
  toThemeDocument,
  toTokenColorCustomizations,
  toWorkbenchColors
} from './themeModel';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { getWorkspaceFolderPath } from './themeStore';

export interface GeneratedThemeFiles {
  filename: string;
  label: string;
  theme: Record<string, unknown>;
  workspace: Record<string, unknown>;
}

export interface ThemeExportOptions {
  workspaceNames?: string[];
  workspacesInThemes?: boolean;
  sourceWorkspaceFolderPath?: string;
}

function filenameFor(theme: ThemeDefinition): string {
  return `${slugifyThemeName(theme.name)}-${theme.id.slice(0, 8)}`;
}

export function createGeneratedThemeFiles(theme: ThemeDefinition, workspaceFolderPath = '.'): GeneratedThemeFiles {
  const filename = filenameFor(theme);
  const tokenCustomizations = toTokenColorCustomizations(theme);
  const semanticRules = toSemanticTokenRules(theme);
  const settings = {
    'workbench.colorTheme': theme.name,
    'workbench.colorCustomizations': toWorkbenchColors(theme),
    'editor.tokenColorCustomizations': tokenCustomizations,
    'editor.semanticTokenColorCustomizations': {
      enabled: true,
      rules: semanticRules
    },
    'editor.detectIndentation': false,
    'editor.insertSpaces': false,
    'editor.tabSize': 4,
    'files.insertFinalNewline': true,
    'files.trimTrailingWhitespace': true,
    'files.exclude': {
      '**/node_modules': true,
      '**/bin': true,
      '**/obj': true,
      '**/.~*': true
    },
    'terminal.integrated.environmentChangesRelaunch': false,
    'terminal.integrated.enablePersistentSessions': false,
    'terminal.integrated.hideOnStartup': 'always',
    'git.autofetch': false,
    'editor.inlayHints.enabled': 'offUnlessPressed',
    'editor.codeLens': false
  };

  return {
    filename,
    label: theme.name,
    theme: toThemeDocument(theme),
    workspace: {
      folders: [{ path: workspaceFolderPath }],
      settings
    }
  };
}

export function createThemeExtensionManifest(themes: ThemeDefinition[]): Record<string, unknown> {
  return {
    name: 'tema-studio-export',
    displayName: 'Temas exportados por Tema Studio',
    description: 'Temas de color creados con Tema Studio.',
    version: '0.1.0',
    publisher: 'local',
    engines: { vscode: '^1.85.0' },
    categories: ['Themes'],
    contributes: {
      themes: themes.map((theme) => {
        const files = createGeneratedThemeFiles(theme);
        const uiTheme = theme.type === 'light' || theme.type === 'hc-light'
          ? (theme.type === 'hc-light' ? 'hc-light' : 'vs')
          : (theme.type === 'hc-dark' ? 'hc-black' : 'vs-dark');
        return {
          label: files.label,
          uiTheme,
          path: `./themes/${files.filename}.json`
        };
      })
    }
  };
}

export async function writeThemeExport(
  exportDirectory: string,
  themes: ThemeDefinition[],
  options: ThemeExportOptions = {}
): Promise<void> {
  if (themes.length === 0) {
    throw new Error('Selecciona al menos un tema para generar.');
  }
  if (options.workspaceNames && options.workspaceNames.length !== themes.length) {
    throw new Error('Debe indicarse un nombre de workspace por cada tema.');
  }

  const workspaceNames = options.workspaceNames?.map(normalizeWorkspaceName);
  if (workspaceNames && new Set(workspaceNames.map((name) => name.toLowerCase())).size !== workspaceNames.length) {
    throw new Error('Cada workspace debe tener un nombre de archivo distinto.');
  }

  const resolvedExportDirectory = path.resolve(exportDirectory);
  const themesDirectory = path.join(resolvedExportDirectory, 'themes');
  await fs.mkdir(themesDirectory, { recursive: true });
  const manifest = createThemeExtensionManifest(themes);
  await fs.writeFile(path.join(resolvedExportDirectory, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  const workspacesDirectory = options.workspacesInThemes ? themesDirectory : resolvedExportDirectory;
  const sourceWorkspaceFolderPath = path.resolve(
    options.sourceWorkspaceFolderPath ?? resolvedExportDirectory
  );

  for (const [index, theme] of themes.entries()) {
    const workspacePath = path.join(
      workspacesDirectory,
      `${workspaceNames?.[index] ?? filenameFor(theme)}.code-workspace`
    );
    const workspaceFolderPath = getWorkspaceFolderPath(workspacePath, sourceWorkspaceFolderPath);
    const generated = createGeneratedThemeFiles(theme, workspaceFolderPath);
    await fs.writeFile(
      path.join(themesDirectory, `${generated.filename}.json`),
      `${JSON.stringify(generated.theme, null, 2)}\n`,
      'utf8'
    );
    await fs.writeFile(
      workspacePath,
      `${JSON.stringify(generated.workspace, null, 2)}\n`,
      'utf8'
    );
  }
}

function normalizeWorkspaceName(value: string): string {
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
}
