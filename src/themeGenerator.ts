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

export interface GeneratedThemeFiles {
  filename: string;
  label: string;
  theme: Record<string, unknown>;
  workspace: Record<string, unknown>;
}

function filenameFor(theme: ThemeDefinition): string {
  return `${slugifyThemeName(theme.name)}-${theme.id.slice(0, 8)}`;
}

export function createGeneratedThemeFiles(theme: ThemeDefinition): GeneratedThemeFiles {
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
      folders: [{ path: '.' }],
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

export async function writeThemeExport(exportDirectory: string, themes: ThemeDefinition[]): Promise<void> {
  if (themes.length === 0) {
    throw new Error('Selecciona al menos un tema para generar.');
  }

  const themesDirectory = path.join(exportDirectory, 'themes');
  await fs.mkdir(themesDirectory, { recursive: true });
  const manifest = createThemeExtensionManifest(themes);
  await fs.writeFile(path.join(exportDirectory, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  for (const theme of themes) {
    const generated = createGeneratedThemeFiles(theme);
    await fs.writeFile(
      path.join(themesDirectory, `${generated.filename}.json`),
      `${JSON.stringify(generated.theme, null, 2)}\n`,
      'utf8'
    );
    await fs.writeFile(
      path.join(exportDirectory, `${generated.filename}.code-workspace`),
      `${JSON.stringify(generated.workspace, null, 2)}\n`,
      'utf8'
    );
  }
}
