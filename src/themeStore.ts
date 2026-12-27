import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, sep } from 'node:path';

export interface Theme {
  name: string;
  colors: Record<string, string>;
}

interface ThemeFile {
  themes: Theme[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readThemes(filePath: string): Theme[] {
  if (!existsSync(filePath)) {
    return [];
  }

  const contents: unknown = JSON.parse(readFileSync(filePath, 'utf8'));
  if (!isRecord(contents) || !Array.isArray(contents.themes)) {
    throw new Error('El archivo de temas debe contener una propiedad "themes" con una lista.');
  }

  return contents.themes.map((theme, index) => {
    if (
      !isRecord(theme) ||
      typeof theme.name !== 'string' ||
      theme.name.trim().length === 0 ||
      !isRecord(theme.colors) ||
      !Object.entries(theme.colors).every(([key, value]) => key.length > 0 && typeof value === 'string')
    ) {
      throw new Error(`El tema en la posición ${index + 1} no tiene un nombre o colores válidos.`);
    }

    return {
      name: theme.name,
      colors: theme.colors as Record<string, string>
    };
  });
}

export function saveTheme(filePath: string, theme: Theme): void {
  const themes = readThemes(filePath);
  const existingIndex = themes.findIndex((savedTheme) => savedTheme.name === theme.name);
  if (existingIndex === -1) {
    themes.push(theme);
  } else {
    themes[existingIndex] = theme;
  }

  const file: ThemeFile = { themes };
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, `${JSON.stringify(file, null, 2)}\n`, 'utf8');
}

export function getWorkspaceFolderPath(workspaceFilePath: string, workspaceFolderPath: string): string {
  return relative(dirname(workspaceFilePath), workspaceFolderPath).split(sep).join('/') || '.';
}

export function buildWorkspaceConfiguration(themes: Theme[], folderPath = '.'): {
  folders: Array<{ path: string }>;
  settings: { 'workbench.colorCustomizations': Record<string, string> };
} {
  const colors = Object.assign({}, ...themes.map((theme) => theme.colors));
  return {
    folders: [{ path: folderPath }],
    settings: {
      'workbench.colorCustomizations': colors
    }
  };
}
