import type { ComponentsConfig, NormalizedProfile } from './config.js';
import type { ThemeDefinition } from './theme.js';

export type LayoutCategory = 'profile' | 'developer' | 'editorial' | 'grid' | 'banner' | 'compact';

export interface LayoutDimensions {
  width: number;
  height: number;
  padding: number;
  gap: number;
  avatarSize: number;
  borderRadius: number;
  alignment: 'left' | 'center' | 'right';
}

export interface LayoutMetadata {
  id: string;
  name: string;
  category: LayoutCategory;
  description: string;
  defaultWidth: number;
  defaultHeight: number;
  defaultPadding: number;
  defaultGap: number;
  defaultAvatarSize: number;
  defaultAlignment: 'left' | 'center' | 'right';
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
  aliases?: string[];
}

export interface LayoutRenderContext {
  idPrefix: string;
  width: number;
  height: number;
  padding: number;
  gap: number;
  avatarSize: number;
  borderRadius: number;
  alignment: 'left' | 'center' | 'right';
  profile: NormalizedProfile;
  theme: ThemeDefinition;
  components: Required<Pick<ComponentsConfig,
    | 'avatar'
    | 'name'
    | 'username'
    | 'description'
    | 'location'
    | 'website'
    | 'company'
    | 'jobTitle'
    | 'status'
    | 'availability'
    | 'socials'
    | 'skills'
    | 'stats'
    | 'divider'
    | 'verified'
    | 'qr'
    | 'label'
    | 'chrome'
  >> & {
    socialStyle: NonNullable<ComponentsConfig['socialStyle']>;
    iconColor: string;
  };
  typography: {
    headingFontStack: string;
    bodyFontStack: string;
    monoFontStack: string;
    nameSize: number;
    descriptionSize: number;
    nameWeight: number;
    letterSpacing: number;
    lineHeight: number;
    uppercaseName: boolean;
  };
  avatarShape: NonNullable<ThemeDefinition['avatar']['shape']>;
  avatarBorder: boolean;
  avatarBorderWidth: number;
  avatarBorderColor: string;
  avatarGlow: boolean;
  animateClass: (slot: string, index?: number) => string;
  defs: string[];
}

export interface LayoutDefinition extends LayoutMetadata {
  render: (ctx: LayoutRenderContext) => string;
}
