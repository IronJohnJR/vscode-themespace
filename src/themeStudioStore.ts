import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { normalizeTheme, ThemeDefinition } from './themeModel';

export class ThemeStore {
  private readonly themesDirectory: string;

  constructor(storageDirectory: string) {
    this.themesDirectory = path.join(storageDirectory, 'themes');
  }

  async initialize(): Promise<void> {
    await fs.mkdir(this.themesDirectory, { recursive: true });
  }

  async list(): Promise<ThemeDefinition[]> {
    await this.initialize();
    const entries = await fs.readdir(this.themesDirectory, { withFileTypes: true });
    const themes: ThemeDefinition[] = [];

    for (const entry of entries) {
      if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== '.json') {
        continue;
      }
      const filePath = path.join(this.themesDirectory, entry.name);
      let contents: string;
      try {
        contents = await fs.readFile(filePath, 'utf8');
      } catch (error) {
        throw new Error(`No se pudo leer "${entry.name}": ${errorMessage(error)}`);
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(contents);
      } catch (error) {
        throw new Error(`El archivo "${entry.name}" contiene JSON invalido: ${errorMessage(error)}`);
      }
      try {
        themes.push(normalizeTheme(parsed));
      } catch (error) {
        throw new Error(`El tema guardado en "${entry.name}" no es valido: ${errorMessage(error)}`);
      }
    }

    return themes.sort((left, right) => left.name.localeCompare(right.name));
  }

  async get(id: string): Promise<ThemeDefinition> {
    const themes = await this.list();
    const theme = themes.find((candidate) => candidate.id === id);
    if (!theme) {
      throw new Error('No se encontro el tema solicitado.');
    }
    return theme;
  }

  async getMany(ids: string[]): Promise<ThemeDefinition[]> {
    const themesById = new Map((await this.list()).map((theme) => [theme.id, theme]));
    return ids.map((id) => {
      const theme = themesById.get(id);
      if (!theme) {
        throw new Error('No se encontro el tema solicitado.');
      }
      return theme;
    });
  }

  async save(value: unknown): Promise<ThemeDefinition> {
    await this.initialize();
    const theme = normalizeTheme(value);
    const existingThemes = await this.list();
    const duplicate = existingThemes.find(
      (candidate) => candidate.id !== theme.id && candidate.name.toLowerCase() === theme.name.toLowerCase()
    );
    if (duplicate) {
      throw new Error(`Ya existe un tema llamado "${duplicate.name}". El nombre debe ser unico.`);
    }

    const filePath = path.join(this.themesDirectory, `${theme.id}.json`);
    await fs.writeFile(filePath, `${JSON.stringify(theme, null, 2)}\n`, 'utf8');
    return theme;
  }

  async delete(id: string): Promise<void> {
    const theme = await this.get(id);
    const filePath = path.join(this.themesDirectory, `${theme.id}.json`);
    await fs.unlink(filePath);
  }
}

export function createThemeId(): string {
  return randomUUID();
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
