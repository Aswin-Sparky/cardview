export type SocialPlatform =
  | 'github'
  | 'gitlab'
  | 'linkedin'
  | 'instagram'
  | 'x'
  | 'youtube'
  | 'twitch'
  | 'discord'
  | 'telegram'
  | 'reddit'
  | 'facebook'
  | 'tiktok'
  | 'website'
  | 'email'
  | 'spotify'
  | 'stackoverflow'
  | 'devto'
  | 'medium';

export interface SocialLink {
  platform: SocialPlatform;
  handle: string;
  url?: string;
}

export interface StatItem {
  label: string;
  value: string;
}

export type AvailabilityStatus = 'available' | 'open' | 'busy' | 'offline' | 'none';

export type AvatarShape = 'circle' | 'rounded' | 'squircle' | 'square' | 'hexagon';

export type SocialStyle = 'icon-label' | 'icon-only' | 'pill' | 'circle' | 'square' | 'minimal';

export type BackgroundLayerType =
  | 'solid'
  | 'linear-gradient'
  | 'radial-gradient'
  | 'mesh-gradient'
  | 'animated-gradient'
  | 'pattern'
  | 'grid'
  | 'dots'
  | 'noise'
  | 'orbits'
  | 'glow'
  | 'waves'
  | 'particles'
  | 'mountains'
  | 'aurora'
  | 'horizon';

export interface BackgroundLayerConfig {
  type: BackgroundLayerType;
  color?: string;
  colors?: string[];
  pattern?: string;
  opacity?: number;
  angle?: number;
  scale?: number;
  rotation?: number;
  x?: number;
  y?: number;
  blur?: number;
  blendMode?: 'normal' | 'multiply' | 'screen' | 'overlay' | 'soft-light' | 'lighten';
  animated?: boolean;
  spacing?: number;
  size?: number;
}

export interface BackgroundConfig {
  type?: BackgroundLayerType;
  color?: string;
  colors?: string[];
  pattern?: string;
  patternColor?: string;
  patternOpacity?: number;
  animated?: boolean;
  angle?: number;
  layers?: BackgroundLayerConfig[];
}

export interface TypographyConfig {
  fontFamily?: 'sans' | 'mono' | 'serif' | 'display' | 'embedded';
  nameSize?: number;
  descriptionSize?: number;
  letterSpacing?: number;
  nameWeight?: number;
  lineHeight?: number;
  uppercaseName?: boolean;
}

export interface BorderConfig {
  width?: number;
  color?: string;
  radius?: number;
  style?: 'solid' | 'dashed' | 'double' | 'glow';
  opacity?: number;
}

export interface ShadowConfig {
  enabled?: boolean;
  color?: string;
  blur?: number;
  offsetY?: number;
  opacity?: number;
}

export interface DimensionConfig {
  width?: number;
  height?: number;
  padding?: number;
  gap?: number;
  alignment?: 'left' | 'center' | 'right';
}

export interface AvatarConfig {
  size?: number;
  shape?: AvatarShape;
  border?: boolean;
  borderWidth?: number;
  borderColor?: string;
  glow?: boolean;
  status?: AvailabilityStatus;
}

export interface ComponentsConfig {
  avatar?: boolean;
  name?: boolean;
  username?: boolean;
  description?: boolean;
  location?: boolean;
  website?: boolean;
  company?: boolean;
  jobTitle?: boolean;
  status?: boolean;
  availability?: boolean;
  socials?: boolean;
  skills?: boolean;
  stats?: boolean;
  divider?: boolean;
  verified?: boolean;
  qr?: boolean;
  label?: boolean;
  chrome?: boolean;
  socialStyle?: SocialStyle;
  iconColor?: string;
  customText?: string;
}

export interface ProfileConfig {
  name: string;
  username?: string;
  description?: string;
  avatar?: string;
  /** Pre-resolved safe data URI for avatar (internal or SDK use). */
  avatarDataUri?: string;
  location?: string;
  website?: string;
  company?: string;
  jobTitle?: string;
  status?: string;
  availability?: AvailabilityStatus;
  verified?: boolean;
  label?: string;
  customText?: string;
  qrValue?: string;
  skills?: string[];
  stats?: StatItem[];
  socials?: SocialLink[];
}

export interface ColorOverrides {
  background?: string;
  surface?: string;
  text?: string;
  mutedText?: string;
  accent?: string;
  secondaryAccent?: string;
  icon?: string;
  border?: string;
  pattern?: string;
}

export type AnimationSpeed = 'slow' | 'normal' | 'fast';

export interface AnimationOptions {
  preset?: string;
  speed?: AnimationSpeed;
  /** Custom duration in milliseconds (overrides speed). */
  durationMs?: number;
  /** Delay in milliseconds before animation starts. */
  delayMs?: number;
  /** Whether to stagger child elements. */
  stagger?: boolean;
  /** Whether looping animations run infinitely or play once. */
  loop?: boolean;
  /** Wrap animations in prefers-reduced-motion media query. */
  reducedMotion?: boolean;
  /** Completely disable all animations. */
  disabled?: boolean;
}

export interface DesignConfig {
  theme?: string;
  layout?: string;
  colors?: ColorOverrides;
  background?: BackgroundConfig;
  typography?: TypographyConfig;
  border?: BorderConfig;
  shadow?: ShadowConfig;
  dimensions?: DimensionConfig;
  avatar?: AvatarConfig;
  animation?: AnimationOptions;
  /** Optimize SVG whitespace and remove redundant attributes. */
  optimize?: boolean;
  /** Embed local Montserrat WOFF2 font subset for consistent rendering. */
  embedFonts?: boolean;
}

export interface CardConfig {
  profile: ProfileConfig;
  design?: DesignConfig;
  components?: ComponentsConfig;
}

export interface NormalizedProfile extends ProfileConfig {
  initials: string;
  displayHandle: string;
  displayWebsite: string;
  socials: SocialLink[];
  skills: string[];
  stats: StatItem[];
  availability: AvailabilityStatus;
}

export interface RenderResult {
  svg: string;
  width: number;
  height: number;
  themeId: string;
  layoutId: string;
  animationId: string;
  etag: string;
  bytes: number;
}
