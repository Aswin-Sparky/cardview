import type {
  AvailabilityStatus,
  AvatarShape,
  BackgroundLayerType,
  CardConfig,
  SocialLink,
  SocialPlatform,
  SocialStyle,
  StatItem,
} from '../types/index.js';
import { resolveSocialPlatform, listSocialPlatforms } from '../icons/registry.js';
import { cardConfigSchema } from './schema.js';

function parseBool(value: string | undefined): boolean | undefined {
  if (value === undefined) return undefined;
  const v = value.trim().toLowerCase();
  if (v === 'true' || v === '1' || v === 'yes') return true;
  if (v === 'false' || v === '0' || v === 'no') return false;
  return undefined;
}

function parseNum(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function parseList(value: string | undefined): string[] | undefined {
  if (!value) return undefined;
  const items = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

function parseStats(value: string | undefined): StatItem[] | undefined {
  if (!value) return undefined;
  const stats: StatItem[] = [];
  for (const part of value.split(',')) {
    const [label, val] = part.split(':').map((s) => s.trim());
    if (label && val) {
      stats.push({ label, value: val });
    }
  }
  return stats.length > 0 ? stats : undefined;
}

function pick(params: Record<string, string | undefined>, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const val = params[key];
    if (val !== undefined && val !== '') return val;
  }
  return undefined;
}

/**
 * Parses URL query parameters (supporting both Cardview v1 legacy params and v2 params)
 * into a strictly Zod-validated `CardConfig`.
 */
export function parseQueryToCardConfig(
  rawInput: URLSearchParams | Record<string, string | string[] | undefined>
): { success: true; data: CardConfig } | { success: false; errors: string[] } {
  const params: Record<string, string | undefined> = {};

  if (rawInput instanceof URLSearchParams) {
    rawInput.forEach((value, key) => {
      if (!(key in params)) params[key] = value;
    });
  } else {
    for (const [key, value] of Object.entries(rawInput)) {
      params[key] = Array.isArray(value) ? value[0] : value;
    }
  }

  // Collect all social links from platform params (e.g. ?github=alice&twitter=alice)
  const socials: SocialLink[] = [];
  const seenPlatforms = new Set<SocialPlatform>();

  const candidateSocialKeys = [...listSocialPlatforms(), 'twitter', 'mail', 'dev.to', 'stack-overflow'];
  for (const key of candidateSocialKeys) {
    const val = params[key];
    if (!val || !val.trim()) continue;
    const platform = resolveSocialPlatform(key);
    if (!platform || seenPlatforms.has(platform)) continue;
    seenPlatforms.add(platform);
    socials.push({ platform, handle: val.trim() });
  }

  const name = pick(params, 'name') ?? 'Developer';
  const disableAnim = parseBool(pick(params, 'disableAnimation', 'noAnimation'));
  const animParam = pick(params, 'animation', 'anim');

  const rawConfig: CardConfig = {
    profile: {
      name,
      username: pick(params, 'username', 'handle'),
      description: pick(params, 'description', 'bio', 'desc'),
      avatar: pick(params, 'avatar', 'image', 'img'),
      location: pick(params, 'location', 'loc'),
      website: pick(params, 'website', 'site', 'url'),
      company: pick(params, 'company', 'org'),
      jobTitle: pick(params, 'jobTitle', 'role', 'title'),
      status: pick(params, 'status'),
      availability: pick(params, 'availability') as AvailabilityStatus | undefined,
      verified: parseBool(pick(params, 'verified')),
      label: pick(params, 'label', 'tag'),
      customText: pick(params, 'customText'),
      qrValue: pick(params, 'qr', 'qrValue'),
      skills: parseList(pick(params, 'skills', 'tech', 'tags')),
      stats: parseStats(pick(params, 'stats')),
      socials: socials.length > 0 ? socials : undefined,
    },
    design: {
      theme: pick(params, 'theme'),
      layout: pick(params, 'layout'),
      colors: {
        background: pick(params, 'backgroundColor', 'bgColor', 'bg'),
        surface: pick(params, 'surfaceColor'),
        text: pick(params, 'fontColor', 'textColor', 'color'),
        mutedText: pick(params, 'mutedColor', 'subColor'),
        accent: pick(params, 'accentColor', 'accent'),
        secondaryAccent: pick(params, 'secondaryAccent'),
        icon: pick(params, 'iconColor'),
        border: pick(params, 'borderColor'),
        pattern: pick(params, 'colorPattern', 'patternColor'),
      },
      background: {
        type: pick(params, 'bgType', 'backgroundType') as BackgroundLayerType | undefined,
        colors: parseList(pick(params, 'bgColors', 'gradient')),
        pattern: pick(params, 'pattern'),
        patternColor: pick(params, 'colorPattern', 'patternColor'),
        patternOpacity: parseNum(pick(params, 'opacity', 'patternOpacity')),
        angle: parseNum(pick(params, 'bgAngle', 'angle')),
        animated: parseBool(pick(params, 'bgAnimated')),
      },
      typography: {
        fontFamily: pick(params, 'font', 'fontFamily') as
          | 'sans'
          | 'mono'
          | 'serif'
          | 'display'
          | 'embedded'
          | undefined,
        nameSize: parseNum(pick(params, 'nameSize')),
        descriptionSize: parseNum(pick(params, 'descriptionSize', 'descSize')),
        letterSpacing: parseNum(pick(params, 'letterSpacing')),
        nameWeight: parseNum(pick(params, 'nameWeight')),
        uppercaseName: parseBool(pick(params, 'uppercase', 'uppercaseName')),
      },
      border: {
        width: parseNum(pick(params, 'borderWidth')),
        color: pick(params, 'borderColor'),
        radius: parseNum(pick(params, 'radius', 'borderRadius')),
        style: pick(params, 'borderStyle') as 'solid' | 'dashed' | 'double' | 'glow' | undefined,
      },
      shadow: {
        enabled: parseBool(pick(params, 'shadow')),
      },
      dimensions: {
        width: parseNum(pick(params, 'width', 'w')),
        height: parseNum(pick(params, 'height', 'h')),
        padding: parseNum(pick(params, 'padding', 'p')),
        gap: parseNum(pick(params, 'gap')),
        alignment: pick(params, 'align', 'alignment') as 'left' | 'center' | 'right' | undefined,
      },
      avatar: {
        size: parseNum(pick(params, 'avatarSize')),
        shape: pick(params, 'avatarShape') as AvatarShape | undefined,
        border: parseBool(pick(params, 'avatarBorder')),
        borderWidth: parseNum(pick(params, 'avatarBorderWidth')),
        borderColor: pick(params, 'avatarBorderColor'),
        glow: parseBool(pick(params, 'avatarGlow')),
      },
      animation: {
        preset: animParam,
        speed: pick(params, 'animSpeed', 'speed') as 'slow' | 'normal' | 'fast' | undefined,
        durationMs: parseNum(pick(params, 'animDuration', 'duration')),
        delayMs: parseNum(pick(params, 'animDelay', 'delay')),
        stagger: parseBool(pick(params, 'stagger')),
        loop: parseBool(pick(params, 'loop')),
        reducedMotion: parseBool(pick(params, 'reducedMotion')),
        disabled: disableAnim === true || animParam?.toLowerCase() === 'none',
      },
      optimize: parseBool(pick(params, 'optimize')),
      embedFonts: parseBool(pick(params, 'embedFonts')),
    },
    components: {
      avatar: parseBool(pick(params, 'showAvatar')),
      name: parseBool(pick(params, 'showName')),
      username: parseBool(pick(params, 'showUsername')),
      description: parseBool(pick(params, 'showDescription')),
      location: parseBool(pick(params, 'showLocation')),
      website: parseBool(pick(params, 'showWebsite')),
      company: parseBool(pick(params, 'showCompany')),
      jobTitle: parseBool(pick(params, 'showJobTitle')),
      status: parseBool(pick(params, 'showStatus')),
      availability: parseBool(pick(params, 'showAvailability')),
      socials: parseBool(pick(params, 'showSocials')),
      skills: parseBool(pick(params, 'showSkills')),
      stats: parseBool(pick(params, 'showStats')),
      divider: parseBool(pick(params, 'showDivider', 'divider')),
      verified: parseBool(pick(params, 'verified')),
      qr: parseBool(pick(params, 'showQr')) ?? Boolean(pick(params, 'qr', 'qrValue')),
      chrome: parseBool(pick(params, 'showChrome', 'chrome')),
      socialStyle: pick(params, 'socialStyle') as SocialStyle | undefined,
      iconColor: pick(params, 'iconColor'),
    },
  };

  // Validate with Zod
  const parsed = cardConfigSchema.safeParse(rawConfig);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.issues.map((issue) => `${issue.path.join('.') || 'config'}: ${issue.message}`),
    };
  }

  return { success: true, data: parsed.data };
}
