import type { ThemeDefinition, ThemeInput } from '../types';

const themeRegistry = new Map<string, ThemeDefinition>();

/**
 * Helper to declare a reusable, type-safe MPlayer theme (for your own app or as an npm theme package).
 * Pass the returned object directly to `new MPlayer(el, { theme })` or `<MPlayer theme={...} />`.
 */
export function defineTheme<T extends ThemeDefinition>(theme: T): T {
  return theme;
}

/**
 * Optionally register a theme by name so it can also be referenced via string (e.g. `theme: 'my-theme'`).
 */
export function registerTheme(theme: ThemeDefinition): void {
  themeRegistry.set(theme.name, theme);
}

export function getTheme(nameOrDef: ThemeInput): ThemeDefinition | undefined {
  if (typeof nameOrDef !== 'string') {
    return nameOrDef;
  }
  return themeRegistry.get(nameOrDef);
}

export function listThemes(): string[] {
  return Array.from(themeRegistry.keys());
}
