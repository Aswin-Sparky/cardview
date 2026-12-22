import { themeRegistry } from './registry.js';
import { minimalThemes } from './families/minimal.js';
import { modernUiThemes } from './families/modern-ui.js';
import { futuristicThemes } from './families/futuristic.js';
import { gradientThemes } from './families/gradient.js';
import { natureThemes } from './families/nature.js';
import { developerThemes } from './families/developer.js';
import { premiumThemes } from './families/premium.js';
import type { ThemeCategory, ThemeDefinition } from '../types/index.js';

themeRegistry.registerMany([
  ...minimalThemes,
  ...modernUiThemes,
  ...futuristicThemes,
  ...gradientThemes,
  ...natureThemes,
  ...developerThemes,
  ...premiumThemes,
]);

export const DEFAULT_THEME_ID = 'minimal-light';

export function resolveTheme(id: string | undefined): ThemeDefinition {
  const found = themeRegistry.get(id);
  if (found) return found;
  return themeRegistry.get(DEFAULT_THEME_ID)!;
}

export function listThemes(category?: ThemeCategory): ThemeDefinition[] {
  return themeRegistry.list(category);
}

export function getThemeCategories(): Array<{ category: ThemeCategory; count: number }> {
  return themeRegistry.categories();
}

export { themeRegistry, ThemeRegistry } from './registry.js';
export { defineTheme } from './helpers.js';
