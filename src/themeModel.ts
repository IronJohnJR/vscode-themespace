export const COLOR_ROLE_DEFINITIONS = [
  { id: 'background', label: 'Fondo', group: 'Interfaz' },
  { id: 'text', label: 'Texto', group: 'Interfaz' },
  { id: 'border', label: 'Borde y foco', group: 'Interfaz' },
  { id: 'title', label: 'Titulo y barras', group: 'Interfaz' },
  { id: 'syntax', label: 'Sintaxis', group: 'Editor' },
  { id: 'literal', label: 'Literales', group: 'Editor' },
  { id: 'alert', label: 'Alertas y advertencias', group: 'Editor' },
  { id: 'error', label: 'Errores', group: 'Editor' },
  { id: 'diffRemoved', label: 'Diff: eliminado', group: 'Comparacion diff' },
  { id: 'diffInserted', label: 'Diff: insertado', group: 'Comparacion diff' }
] as const;

export type ColorRole = typeof COLOR_ROLE_DEFINITIONS[number]['id'];
export type ThemeType = 'dark' | 'light' | 'hc-dark' | 'hc-light';

export interface ThemeDefinition {
  id: string;
  name: string;
  type: ThemeType;
  colors: Record<ColorRole, string>;
}

export const DEFAULT_THEME_COLORS: Record<ColorRole, string> = {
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
};

const THEME_TYPES: readonly ThemeType[] = ['dark', 'light', 'hc-dark', 'hc-light'];
const ID_PATTERN = /^[a-zA-Z0-9-]{1,80}$/;
const COLOR_PATTERN = /^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizeTheme(value: unknown): ThemeDefinition {
  if (!isRecord(value)) {
    throw new Error('La definicion del tema debe ser un objeto JSON.');
  }

  const { id, name, type, colors } = value;
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    throw new Error('El identificador del tema no es valido.');
  }
  if (typeof name !== 'string' || name.trim().length === 0 || name.trim().length > 64) {
    throw new Error('El nombre del tema debe tener entre 1 y 64 caracteres.');
  }
  if (typeof type !== 'string' || !THEME_TYPES.includes(type as ThemeType)) {
    throw new Error('El tipo de tema no es valido.');
  }
  if (!isRecord(colors)) {
    throw new Error('El tema debe definir sus colores.');
  }

  const normalizedColors = {} as Record<ColorRole, string>;
  for (const role of COLOR_ROLE_DEFINITIONS) {
    const color = colors[role.id];
    if (typeof color !== 'string' || !COLOR_PATTERN.test(color)) {
      throw new Error(`El color "${role.label}" debe ser hexadecimal #RRGGBB o #RRGGBBAA.`);
    }
    normalizedColors[role.id] = color.toUpperCase();
  }

  return {
    id,
    name: name.trim(),
    type: type as ThemeType,
    colors: normalizedColors
  };
}

export function createDefaultTheme(id: string, name = 'Nuevo tema'): ThemeDefinition {
  return normalizeTheme({
    id,
    name,
    type: 'dark',
    colors: { ...DEFAULT_THEME_COLORS }
  });
}

function withAlpha(color: string, alpha: string): string {
  return color.length === 9 ? color : `${color}${alpha}`;
}

export function toWorkbenchColors(theme: ThemeDefinition): Record<string, string> {
  const { colors } = theme;
  return {
    'editor.background': colors.background,
    'editor.foreground': colors.text,
    'sideBar.background': colors.background,
    'sideBar.foreground': colors.text,
    'panel.background': colors.background,
    'panel.foreground': colors.text,
    'terminal.background': colors.background,
    'terminal.foreground': colors.text,
    'focusBorder': colors.border,
    'sideBar.border': colors.border,
    'panel.border': colors.border,
    'editorGroup.border': colors.border,
    'activityBar.border': colors.border,
    'titleBar.border': colors.border,
    'titleBar.activeBackground': colors.title,
    'titleBar.activeForeground': colors.text,
    'titleBar.inactiveBackground': colors.background,
    'titleBar.inactiveForeground': colors.text,
    'activityBar.background': colors.title,
    'activityBar.foreground': colors.text,
    'statusBar.background': colors.title,
    'statusBar.foreground': colors.text,
    'editorWarning.foreground': colors.alert,
    'editorWarning.border': colors.alert,
    'notificationsWarningIcon.foreground': colors.alert,
    'editorError.foreground': colors.error,
    'editorError.border': colors.error,
    'editorOverviewRuler.errorForeground': colors.error,
    'notificationsErrorIcon.foreground': colors.error,
    'diffEditor.removedLineBackground': withAlpha(colors.diffRemoved, '1F'),
    'diffEditor.removedTextBackground': withAlpha(colors.diffRemoved, '44'),
    'diffEditorGutter.removedLineBackground': withAlpha(colors.diffRemoved, '66'),
    'diffEditor.insertedLineBackground': withAlpha(colors.diffInserted, '1F'),
    'diffEditor.insertedTextBackground': withAlpha(colors.diffInserted, '44'),
    'diffEditorGutter.insertedLineBackground': withAlpha(colors.diffInserted, '66')
  };
}

export function toTokenColorCustomizations(theme: ThemeDefinition): {
  textMateRules: Array<{ name: string; scope: string[]; settings: { foreground: string } }>;
} {
  return {
    textMateRules: [
      {
        name: 'Tema Studio - Sintaxis',
        scope: [
          'keyword',
          'keyword.control',
          'keyword.operator.expression',
          'keyword.operator.new',
          'keyword.operator.word',
          'storage',
          'storage.type',
          'storage.modifier'
        ],
        settings: { foreground: theme.colors.syntax }
      },
      {
        name: 'Tema Studio - Literales',
        scope: [
          'string',
          'constant',
          'constant.numeric',
          'constant.language',
          'entity.name.type'
        ],
        settings: { foreground: theme.colors.literal }
      }
    ]
  };
}

export function toSemanticTokenRules(theme: ThemeDefinition): Record<string, string> {
  return {
    keyword: theme.colors.syntax,
    string: theme.colors.literal,
    number: theme.colors.literal,
    boolean: theme.colors.literal,
    enumMember: theme.colors.literal
  };
}

export function toThemeDocument(theme: ThemeDefinition): Record<string, unknown> {
  const themeType = theme.type === 'light' || theme.type === 'hc-light' ? 'light' : 'dark';
  return {
    name: theme.name,
    type: themeType,
    colors: toWorkbenchColors(theme),
    tokenColors: toTokenColorCustomizations(theme).textMateRules,
    semanticHighlighting: true,
    semanticTokenColors: toSemanticTokenRules(theme)
  };
}

export function slugifyThemeName(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'tema';
}
