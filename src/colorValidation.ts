import { ColorRole, ThemeDefinition, ThemeType } from './themeModel';

export type ColorValidationMode = 'none' | 'warn' | 'control';

export interface ColorValidationIssue {
  role: ColorRole;
  luminance: number;
}

const SURFACE_ROLES = ['background', 'title'] as const satisfies readonly ColorRole[];
const DARK_THEME_TYPES: readonly ThemeType[] = ['dark', 'hc-dark'];

export function getRelativeLuminance(color: string): number | undefined {
  if (!/^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color)) {
    return undefined;
  }

  const channels = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function getColorValidationIssues(
  theme: Pick<ThemeDefinition, 'type' | 'colors'>
): ColorValidationIssue[] {
  const expectsDarkSurfaces = DARK_THEME_TYPES.includes(theme.type);
  return SURFACE_ROLES.flatMap((role) => {
    const luminance = getRelativeLuminance(theme.colors[role]);
    if (luminance === undefined) {
      return [];
    }

    const mismatches = expectsDarkSurfaces ? luminance >= 0.5 : luminance < 0.5;
    return mismatches ? [{ role, luminance }] : [];
  });
}

export function requiresColorSaveConfirmation(
  mode: ColorValidationMode,
  issueCount: number
): boolean {
  return mode === 'control' && issueCount > 0;
}
