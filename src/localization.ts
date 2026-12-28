import * as vscode from 'vscode';
import { ColorValidationMode } from './colorValidation';
import { Language, LanguagePreference, resolveLanguage, TranslationKey, translate, translateError } from './i18n';

export function getCurrentLanguage(): Language {
  const preference = vscode.workspace
    .getConfiguration('themespace')
    .get<LanguagePreference>('language', 'editor');
  const systemLocale = Intl.DateTimeFormat().resolvedOptions().locale;
  return resolveLanguage(preference, vscode.env.language, systemLocale);
}

export function getColorValidationMode(): ColorValidationMode {
  return vscode.workspace
    .getConfiguration('themespace')
    .get<ColorValidationMode>('colorValidation', 'none');
}

export function t(
  key: TranslationKey,
  values: Record<string, string | number> = {}
): string {
  return translate(getCurrentLanguage(), key, values);
}

export function localizeErrorMessage(message: string, language = getCurrentLanguage()): string {
  return translateError(language, message);
}
