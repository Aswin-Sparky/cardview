import type { ThemeCategory, ThemeDefinition } from '../types/index.js';

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object
    ? T[K] extends Array<unknown>
      ? T[K]
      : DeepPartial<T[K]>
    : T[K];
};

export interface ThemeSpec extends DeepPartial<ThemeDefinition> {
  id: string;
  name: string;
  category: ThemeCategory;
  description: string;
  isDark: boolean;
  palette: ThemeDefinition['palette'];
}

export function defineTheme(spec: ThemeSpec): ThemeDefinition {
  const { isDark } = spec;
  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    description: spec.description,
    isDark,
    aliases: spec.aliases ?? [],
    palette: spec.palette,
    typography: {
      headingFont: spec.typography?.headingFont ?? 'display',
      bodyFont: spec.typography?.bodyFont ?? 'sans',
      nameWeight: spec.typography?.nameWeight ?? 700,
      letterSpacing: spec.typography?.letterSpacing ?? -0.4,
      uppercaseName: spec.typography?.uppercaseName ?? false,
    },
    border: {
      width: spec.border?.width ?? 1,
      radius: spec.border?.radius ?? 18,
      style: spec.border?.style ?? 'solid',
      opacity: spec.border?.opacity ?? 1,
    },
    shadow: {
      enabled: spec.shadow?.enabled ?? true,
      blur: spec.shadow?.blur ?? 18,
      offsetY: spec.shadow?.offsetY ?? 6,
      opacity: spec.shadow?.opacity ?? (isDark ? 0.4 : 0.1),
    },
    avatar: {
      shape: spec.avatar?.shape ?? 'circle',
      ring: spec.avatar?.ring ?? true,
      ringWidth: spec.avatar?.ringWidth ?? 2.5,
      glow: spec.avatar?.glow ?? false,
    },
    icons: {
      style: spec.icons?.style ?? 'icon-label',
    },
    chrome: spec.chrome ?? 'none',
    backgroundLayers: spec.backgroundLayers ?? [
      { type: 'solid', color: spec.palette.background },
    ],
    defaultAnimation: spec.defaultAnimation ?? 'fade-in',
    compatibleLayouts: spec.compatibleLayouts ?? 'all',
    recommendedAnimations: spec.recommendedAnimations ?? ['fade-in', 'slide-up', 'shimmer'],
    decorations: spec.decorations,
  };
}
