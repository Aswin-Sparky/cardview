import type { AvatarShape, BackgroundLayerConfig, SocialStyle } from './config.js';

export type ThemeCategory =
  | 'minimal'
  | 'modern-ui'
  | 'futuristic'
  | 'gradient'
  | 'nature'
  | 'developer'
  | 'premium';

export type ChromeStyle =
  | 'none'
  | 'macos-dots'
  | 'terminal-bar'
  | 'hud-brackets'
  | 'swiss-grid'
  | 'glass-specular'
  | 'luxury-frame'
  | 'blueprint-ticks'
  | 'editorial-rule'
  | 'ide-tabs'
  | 'notch-top'
  | 'corner-accents';

export interface ThemePalette {
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceBorder: string;
  text: string;
  mutedText: string;
  accent: string;
  secondaryAccent: string;
  icon: string;
  border: string;
  divider: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  statBg: string;
  shadow: string;
  glow: string;
}

export interface ThemeTypography {
  headingFont: 'sans' | 'mono' | 'serif' | 'display' | 'embedded';
  bodyFont: 'sans' | 'mono' | 'serif' | 'display' | 'embedded';
  nameWeight: number;
  letterSpacing: number;
  uppercaseName: boolean;
}

export interface ThemeDefinition {
  id: string;
  name: string;
  category: ThemeCategory;
  description: string;
  isDark: boolean;
  aliases?: string[];
  palette: ThemePalette;
  typography: ThemeTypography;
  border: {
    width: number;
    radius: number;
    style: 'solid' | 'dashed' | 'double' | 'glow';
    opacity: number;
  };
  shadow: {
    enabled: boolean;
    blur: number;
    offsetY: number;
    opacity: number;
  };
  avatar: {
    shape: AvatarShape;
    ring: boolean;
    ringWidth: number;
    glow: boolean;
  };
  icons: {
    style: SocialStyle;
  };
  chrome: ChromeStyle;
  backgroundLayers: BackgroundLayerConfig[];
  defaultAnimation: string;
  compatibleLayouts: 'all' | string[];
  recommendedAnimations: string[];
  decorations?: {
    scanlines?: boolean;
    glassHighlight?: boolean;
    accentStripe?: 'none' | 'left' | 'top' | 'bottom';
    cornerGlow?: boolean;
    noiseOpacity?: number;
  };
}
