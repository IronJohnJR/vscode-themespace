export type LanguagePreference = 'editor' | 'system' | 'es' | 'en';
export type Language = 'es' | 'en';

const english = {
  extensionDisplayName: 'ThemeSpace',
  extensionDescription: 'Create custom themes and generate Visual Studio Code workspace files',
  commandCreateTheme: 'ThemeSpace: Create Theme',
  commandGenerateWorkspace: 'ThemeSpace: Generate Workspace File',
  commandManageThemes: 'ThemeSpace: Open theme manager',
  configurationTitle: 'ThemeSpace',
  languageDescription: 'Language used by the ThemeSpace interface.',
  languageEditor: 'Use the Visual Studio Code display language.',
  languageSystem: 'Use the operating system language of the extension host.',
  languageSpanish: 'Spanish',
  languageEnglish: 'English',
  colorValidationTitle: 'Color consistency',
  colorValidationDescription: 'Check the brightness of main background colors against the selected theme type.',
  colorValidationNone: 'Do not check background brightness.',
  colorValidationWarn: 'Highlight mismatched background colors but allow saving.',
  colorValidationControl: 'Ask for confirmation before saving mismatched background colors.',
  colorValidationWarning: 'Warning: these backgrounds do not match the {themeType} theme: {roles}.',
  colorValidationError: 'Color mismatch: these backgrounds do not match the {themeType} theme: {roles}.',
  colorSaveConfirmation: 'These backgrounds do not match the {themeType} theme: {roles}. Save anyway?',
  colorSaveCancelled: 'Save cancelled; the theme was not saved.',
  saveAnyway: 'Save anyway',
  invalidColorValidationDraft: 'The color validation request is invalid.',
  openWorkspaceToSave: 'Open a workspace folder to save your themes.',
  themeNamePrompt: 'Theme name',
  themeNamePlaceholder: 'My theme',
  colorsPrompt: 'Colors in JSON format (color ID: value)',
  colorsPlaceholder: '{"editor.background": "#1e1e1e", "editor.foreground": "#d4d4d4"}',
  themeNameRequired: 'The theme name cannot be empty.',
  colorsJsonInvalid: 'Colors must be a valid JSON object.',
  colorEntriesInvalid: 'Each color must have an ID and a text value.',
  themeAlreadyExists: 'Theme "{name}" already exists. Replace it?',
  replace: 'Replace',
  themeSaved: 'Theme "{name}" saved to .vscode/themespace.json.',
  saveThemeFailed: 'Could not save theme: {error}',
  openWorkspaceToLoad: 'Open a workspace folder to load your themes.',
  readThemesFailed: 'Could not read themes: {error}',
  noThemes: 'No saved themes. Create a theme first.',
  allThemes: 'All themes',
  allThemesDescription: 'Generate one workspace per theme',
  selectThemesPlaceholder: 'Select one or more themes to generate workspaces',
  workspaceUnavailable: 'The workspace is no longer available.',
  workspaceFolderRequired: 'Open a workspace folder before generating workspaces.',
  existingWorkspaces: 'Workspace files already exist ({paths}). Replace them?',
  generatedWorkspaces: 'Generated {count} workspace(s) in {directory}.',
  generateWorkspaceFailed: 'Could not generate workspace: {error}',
  themeStudioTitle: 'Theme Studio',
  themeStudioDescription: 'Manage your colors, preview changes, and export themes with their workspace.',
  newTheme: 'New theme',
  generateSelected: 'Generate selected',
  generateAll: 'Generate all',
  generate: 'Generate',
  savedThemes: 'Saved themes',
  workspaceFiles: 'Workspace file names',
  editTheme: 'Edit theme',
  createTheme: 'Create theme',
  themeName: 'Name',
  themeType: 'Type',
  dark: 'Dark',
  light: 'Light',
  highContrastDark: 'High contrast dark',
  highContrastLight: 'High contrast light',
  saveTheme: 'Save theme',
  cancel: 'Cancel',
  previewInWindow: 'Preview in this window',
  colorHexLabel: '{name} as hexadecimal',
  chooseColor: 'Choose {name}',
  keepPreview: 'Confirm and keep colors in this workspace',
  cancelPreview: 'Cancel preview',
  emptyThemeList: 'No themes saved yet. Create the first one to get started.',
  selectTheme: 'Select {name}',
  preview: 'Preview',
  delete: 'Delete',
  confirmDeleteTheme: 'Delete theme "{name}"?',
  themeSavedNotice: 'Theme saved.',
  previewActive: 'Preview active in this window.',
  previewKept: 'Colors kept in the workspace settings.',
  previewCancelled: 'Preview cancelled; previous settings restored.',
  filesGeneratedAt: 'Files generated in: {directory}',
  selectThemeToGenerate: 'Select at least one theme to generate.',
  roleBackground: 'Background',
  roleText: 'Text',
  roleBorder: 'Border and focus',
  roleTitle: 'Title and bars',
  roleSyntax: 'Syntax',
  roleLiteral: 'Literals',
  roleAlert: 'Alerts and warnings',
  roleError: 'Errors',
  roleDiffRemoved: 'Diff: removed',
  roleDiffInserted: 'Diff: inserted',
  groupInterface: 'Interface',
  groupEditor: 'Editor',
  groupDiff: 'Diff comparison',
  invalidThemeJson: 'The theme definition must be a JSON object.',
  invalidThemeId: 'The theme ID is invalid.',
  invalidThemeName: 'The theme name must be between 1 and 64 characters.',
  invalidThemeType: 'The theme type is invalid.',
  missingThemeColors: 'The theme must define its colors.',
  invalidThemeColor: 'Color "{name}" must be hexadecimal #RRGGBB or #RRGGBBAA.',
  invalidThemesFile: 'The themes file must contain a "themes" property with a list.',
  invalidThemeAtIndex: 'Theme at position {index} does not have a valid name or colors.',
  readThemeFileFailed: 'Could not read "{name}": {error}',
  invalidThemeFileJson: 'File "{name}" contains invalid JSON: {error}',
  invalidStoredTheme: 'Theme in "{name}" is invalid: {error}',
  themeNotFound: 'The requested theme was not found.',
  duplicateThemeName: 'A theme named "{name}" already exists. The name must be unique.',
  invalidWebviewMessage: 'Received an invalid message from the theme editor.',
  noThemesToGenerate: 'There are no themes to generate.',
  unknownOperation: 'Unknown operation: {operation}',
  previewNeedsWorkspace: 'Open a folder or workspace before using temporary preview.',
  previewApplyFailed: 'Could not apply preview: {error}.{suffix}',
  previewRestorePartial: ' Settings could not be restored: {errors}.',
  previewRestoreFailed: 'Could not fully restore the previous settings: {errors}.',
  invalidFieldText: 'Field "{name}" must be text.',
  invalidFieldIdentifiers: 'Field "{name}" must contain at least one identifier.',
  themeStudioOpenFailed: 'Could not open Theme Studio: {error}',
  themePreviewRestoreFailed: 'Could not restore preview: {error}',
  generatedFilesExist: 'Generated files already exist ({files}). They will be replaced; other files will not be deleted.',
  generatedThemesInfo: 'Generated {count} theme(s) and their workspaces in {directory}.',
  workspaceNamesCount: 'A workspace name must be provided for each theme.',
  exportWorkspacesTitle: 'Generate workspaces',
  exportDescription: 'Choose the output folder and confirm each file name. One workspace will be created per theme.',
  destinationFolder: 'Destination folder',
  browse: 'Browse...',
  saveInThemes: 'Save workspaces in the themes/ subfolder',
  workspacesInSubfolder: 'Workspaces will be saved in themes/ inside the destination folder.',
  workspacesInDestination: 'Workspaces will be saved directly in the destination folder.',
  fileForTheme: 'File for "{name}"',
  filenameRequired: 'Each theme must have a file name.',
  filenameTooLong: 'File names cannot exceed 120 characters.',
  invalidFilenameCharacters: 'File names cannot contain characters that are invalid for a file.',
  duplicateWorkspaceFilename: 'Each workspace must have a different file name.',
  destinationRequired: 'Select a destination folder.',
  formInvalidRequest: 'The form sent an invalid request.',
  formInvalidData: 'The form sent invalid data.',
  selectDestination: 'Select destination folder',
  validDestinationRequired: 'Select a valid destination folder.',
  destinationNotDirectory: 'The selected destination is not a folder.',
  missingWorkspaceNames: 'A file name is missing for one or more themes.',
  validWorkspaceNames: 'Names must be valid for .code-workspace files.',
  selectedThemeRequired: 'Select at least one theme to generate.'
} as const;

type TranslationKey = keyof typeof english;
type TranslationCatalog = Record<TranslationKey, string>;

const spanish: TranslationCatalog = {
  extensionDisplayName: 'ThemeSpace',
  extensionDescription: 'Crea temas personalizados y genera archivos de workspace de Visual Studio Code',
  commandCreateTheme: 'ThemeSpace: Crear tema',
  commandGenerateWorkspace: 'ThemeSpace: Generar archivo de workspace',
  commandManageThemes: 'ThemeSpace: Abrir administrador de temas',
  configurationTitle: 'ThemeSpace',
  languageDescription: 'Idioma utilizado por la interfaz de ThemeSpace.',
  languageEditor: 'Usar el idioma de visualización de Visual Studio Code.',
  languageSystem: 'Usar el idioma del sistema operativo del host de la extensión.',
  languageSpanish: 'Español',
  languageEnglish: 'Inglés',
  colorValidationTitle: 'Consistencia de colores',
  colorValidationDescription: 'Comprobar el brillo de los colores de fondo principales según el tipo de tema seleccionado.',
  colorValidationNone: 'No comprobar el brillo de los fondos.',
  colorValidationWarn: 'Resaltar los fondos incompatibles, pero permitir guardar.',
  colorValidationControl: 'Pedir confirmación antes de guardar fondos incompatibles.',
  colorValidationWarning: 'Aviso: estos fondos no coinciden con el tema {themeType}: {roles}.',
  colorValidationError: 'Incompatibilidad de color: estos fondos no coinciden con el tema {themeType}: {roles}.',
  colorSaveConfirmation: 'Estos fondos no coinciden con el tema {themeType}: {roles}. ¿Quieres guardar de todos modos?',
  colorSaveCancelled: 'Guardado cancelado; el tema no se guardó.',
  saveAnyway: 'Guardar de todos modos',
  invalidColorValidationDraft: 'La solicitud de validación de colores no es válida.',
  openWorkspaceToSave: 'Abre una carpeta de workspace para guardar tus temas.',
  themeNamePrompt: 'Nombre del tema',
  themeNamePlaceholder: 'Mi tema',
  colorsPrompt: 'Colores en formato JSON (ID de color: valor)',
  colorsPlaceholder: '{"editor.background": "#1e1e1e", "editor.foreground": "#d4d4d4"}',
  themeNameRequired: 'El nombre del tema no puede estar vacío.',
  colorsJsonInvalid: 'Los colores deben ser un objeto JSON válido.',
  colorEntriesInvalid: 'Cada color debe tener un ID y un valor de texto.',
  themeAlreadyExists: 'El tema "{name}" ya existe. ¿Quieres reemplazarlo?',
  replace: 'Reemplazar',
  themeSaved: 'Tema "{name}" guardado en .vscode/themespace.json.',
  saveThemeFailed: 'No se pudo guardar el tema: {error}',
  openWorkspaceToLoad: 'Abre una carpeta de workspace para cargar tus temas.',
  readThemesFailed: 'No se pudieron leer los temas: {error}',
  noThemes: 'No hay temas guardados. Primero crea un tema.',
  allThemes: 'Todos los temas',
  allThemesDescription: 'Genera un workspace por tema',
  selectThemesPlaceholder: 'Selecciona uno o varios temas para generar workspaces',
  workspaceUnavailable: 'El workspace ya no está disponible.',
  workspaceFolderRequired: 'Abre una carpeta de workspace antes de generar workspaces.',
  existingWorkspaces: 'Ya existen workspaces ({paths}). ¿Quieres reemplazarlos?',
  generatedWorkspaces: 'Se generaron {count} workspace(s) en {directory}.',
  generateWorkspaceFailed: 'No se pudo generar el workspace: {error}',
  themeStudioTitle: 'Tema Studio',
  themeStudioDescription: 'Administra tus colores, previsualiza los cambios y exporta temas con su workspace.',
  newTheme: 'Nuevo tema',
  generateSelected: 'Generar seleccionados',
  generateAll: 'Generar todos',
  generate: 'Generar',
  savedThemes: 'Temas guardados',
  workspaceFiles: 'Nombres de archivos de workspace',
  editTheme: 'Editar tema',
  createTheme: 'Crear tema',
  themeName: 'Nombre',
  themeType: 'Tipo',
  dark: 'Oscuro',
  light: 'Claro',
  highContrastDark: 'Alto contraste oscuro',
  highContrastLight: 'Alto contraste claro',
  saveTheme: 'Guardar tema',
  cancel: 'Cancelar',
  previewInWindow: 'Previsualizar en esta ventana',
  colorHexLabel: '{name} en hexadecimal',
  chooseColor: 'Elegir {name}',
  keepPreview: 'Confirmar y conservar colores en este workspace',
  cancelPreview: 'Cancelar vista previa',
  emptyThemeList: 'Todavía no hay temas guardados. Crea el primero para comenzar.',
  selectTheme: 'Seleccionar {name}',
  preview: 'Previsualizar',
  delete: 'Eliminar',
  confirmDeleteTheme: '¿Eliminar el tema "{name}"?',
  themeSavedNotice: 'Tema guardado.',
  previewActive: 'Vista previa activa en esta ventana.',
  previewKept: 'Colores conservados en la configuración del workspace.',
  previewCancelled: 'Vista previa cancelada; se restauró la configuración anterior.',
  filesGeneratedAt: 'Archivos generados en: {directory}',
  selectThemeToGenerate: 'Selecciona al menos un tema para generar.',
  roleBackground: 'Fondo',
  roleText: 'Texto',
  roleBorder: 'Borde y foco',
  roleTitle: 'Título y barras',
  roleSyntax: 'Sintaxis',
  roleLiteral: 'Literales',
  roleAlert: 'Alertas y advertencias',
  roleError: 'Errores',
  roleDiffRemoved: 'Diff: eliminado',
  roleDiffInserted: 'Diff: insertado',
  groupInterface: 'Interfaz',
  groupEditor: 'Editor',
  groupDiff: 'Comparación diff',
  invalidThemeJson: 'La definición del tema debe ser un objeto JSON.',
  invalidThemeId: 'El identificador del tema no es válido.',
  invalidThemeName: 'El nombre del tema debe tener entre 1 y 64 caracteres.',
  invalidThemeType: 'El tipo de tema no es válido.',
  missingThemeColors: 'El tema debe definir sus colores.',
  invalidThemeColor: 'El color "{name}" debe ser hexadecimal #RRGGBB o #RRGGBBAA.',
  invalidThemesFile: 'El archivo de temas debe contener una propiedad "themes" con una lista.',
  invalidThemeAtIndex: 'El tema en la posición {index} no tiene un nombre o colores válidos.',
  readThemeFileFailed: 'No se pudo leer "{name}": {error}',
  invalidThemeFileJson: 'El archivo "{name}" contiene JSON inválido: {error}',
  invalidStoredTheme: 'El tema guardado en "{name}" no es válido: {error}',
  themeNotFound: 'No se encontró el tema solicitado.',
  duplicateThemeName: 'Ya existe un tema llamado "{name}". El nombre debe ser único.',
  invalidWebviewMessage: 'Se recibió un mensaje inválido desde el editor de temas.',
  noThemesToGenerate: 'No hay temas para generar.',
  unknownOperation: 'Operación no reconocida: {operation}',
  previewNeedsWorkspace: 'Abre una carpeta o workspace antes de usar la vista previa temporal.',
  previewApplyFailed: 'No se pudo aplicar la vista previa: {error}.{suffix}',
  previewRestorePartial: ' No se pudieron restaurar: {errors}.',
  previewRestoreFailed: 'No se pudo restaurar completamente la configuración anterior: {errors}.',
  invalidFieldText: 'El campo "{name}" debe ser texto.',
  invalidFieldIdentifiers: 'El campo "{name}" debe contener al menos un identificador.',
  themeStudioOpenFailed: 'No se pudo abrir Tema Studio: {error}',
  themePreviewRestoreFailed: 'No se pudo restaurar la vista previa: {error}',
  generatedFilesExist: 'Ya existen archivos generados ({files}). Se reemplazarán esos archivos, pero no se borrarán otros.',
  generatedThemesInfo: 'Se generaron {count} tema(s) y sus workspaces en {directory}.',
  workspaceNamesCount: 'Debe indicarse un nombre de workspace por cada tema.',
  exportWorkspacesTitle: 'Generar workspaces',
  exportDescription: 'Elige la carpeta de salida y confirma el nombre de cada archivo. Se creará un workspace por tema.',
  destinationFolder: 'Carpeta destino',
  browse: 'Examinar...',
  saveInThemes: 'Guardar los workspaces en la subcarpeta themes/',
  workspacesInSubfolder: 'Los workspaces se guardarán en themes/ dentro de la carpeta destino.',
  workspacesInDestination: 'Los workspaces se guardarán directamente en la carpeta destino.',
  fileForTheme: 'Archivo de "{name}"',
  filenameRequired: 'Cada tema debe tener un nombre de archivo.',
  filenameTooLong: 'Los nombres no pueden superar los 120 caracteres.',
  invalidFilenameCharacters: 'Los nombres no pueden contener caracteres no válidos para un archivo.',
  duplicateWorkspaceFilename: 'Cada workspace debe tener un nombre de archivo distinto.',
  destinationRequired: 'Selecciona una carpeta destino.',
  formInvalidRequest: 'El formulario envió una solicitud inválida.',
  formInvalidData: 'El formulario envió datos inválidos.',
  selectDestination: 'Seleccionar carpeta destino',
  validDestinationRequired: 'Selecciona una carpeta destino válida.',
  destinationNotDirectory: 'El destino seleccionado no es una carpeta.',
  missingWorkspaceNames: 'Falta un nombre de archivo para uno o más temas.',
  validWorkspaceNames: 'Los nombres deben ser válidos para archivos .code-workspace.',
  selectedThemeRequired: 'Selecciona al menos un tema para generar.'
};

const catalogs: Record<Language, TranslationCatalog> = { en: english, es: spanish };

export function resolveLanguage(
  preference: LanguagePreference,
  editorLocale: string,
  systemLocale: string
): Language {
  if (preference === 'es' || preference === 'en') {
    return preference;
  }
  const locale = preference === 'system' ? systemLocale : editorLocale;
  return locale.split(/[-_]/, 1)[0].toLowerCase() === 'es' ? 'es' : 'en';
}

export function translate(
  language: Language,
  key: TranslationKey,
  values: Record<string, string | number> = {}
): string {
  return catalogs[language][key].replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : placeholder
  );
}

export function translateError(language: Language, message: string): string {
  const exactMessages: Record<string, TranslationKey> = {
    'La definicion del tema debe ser un objeto JSON.': 'invalidThemeJson',
    'El identificador del tema no es valido.': 'invalidThemeId',
    'El nombre del tema debe tener entre 1 y 64 caracteres.': 'invalidThemeName',
    'El tipo de tema no es valido.': 'invalidThemeType',
    'El tema debe definir sus colores.': 'missingThemeColors',
    'El archivo de temas debe contener una propiedad "themes" con una lista.': 'invalidThemesFile',
    'No se encontro el tema solicitado.': 'themeNotFound',
    'No hay temas para generar.': 'noThemesToGenerate',
    'Selecciona al menos un tema para generar.': 'selectedThemeRequired',
    'Debe indicarse un nombre de workspace por cada tema.': 'workspaceNamesCount'
  };
  const exactKey = exactMessages[message];
  if (exactKey) {
    return translate(language, exactKey);
  }

  let match = /^El color "(.+)" debe ser hexadecimal #RRGGBB o #RRGGBBAA\.$/.exec(message);
  if (match) {
    const roleKeys: Record<string, TranslationKey> = {
      Fondo: 'roleBackground',
      Texto: 'roleText',
      'Borde y foco': 'roleBorder',
      'Titulo y barras': 'roleTitle',
      Sintaxis: 'roleSyntax',
      Literales: 'roleLiteral',
      'Alertas y advertencias': 'roleAlert',
      Errores: 'roleError',
      'Diff: eliminado': 'roleDiffRemoved',
      'Diff: insertado': 'roleDiffInserted'
    };
    const roleName = roleKeys[match[1]] ? translate(language, roleKeys[match[1]]) : match[1];
    return translate(language, 'invalidThemeColor', { name: roleName });
  }
  match = /^El tema en la posición (\d+) no tiene un nombre o colores válidos\.$/.exec(message);
  if (match) {
    return translate(language, 'invalidThemeAtIndex', { index: match[1] });
  }
  match = /^No se pudo leer "(.+)": (.+)$/.exec(message);
  if (match) {
    return translate(language, 'readThemeFileFailed', { name: match[1], error: match[2] });
  }
  match = /^El archivo "(.+)" contiene JSON invalido: (.+)$/.exec(message);
  if (match) {
    return translate(language, 'invalidThemeFileJson', { name: match[1], error: match[2] });
  }
  match = /^El tema guardado en "(.+)" no es valido: (.+)$/.exec(message);
  if (match) {
    return translate(language, 'invalidStoredTheme', {
      name: match[1],
      error: translateError(language, match[2])
    });
  }
  match = /^Ya existe un tema llamado "(.+)". El nombre debe ser unico\.$/.exec(message);
  if (match) {
    return translate(language, 'duplicateThemeName', { name: match[1] });
  }
  match = /^Cada workspace debe tener un nombre de archivo distinto\.$/.exec(message);
  if (match) {
    return translate(language, 'duplicateWorkspaceFilename');
  }
  match = /^Los nombres deben ser válidos para archivos \.code-workspace\.$/.exec(message);
  if (match) {
    return translate(language, 'validWorkspaceNames');
  }
  return message;
}

export function getTranslations(language: Language): TranslationCatalog {
  return catalogs[language];
}

export type { TranslationKey };
