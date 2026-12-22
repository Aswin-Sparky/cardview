import type { SocialPlatform } from '../types/index.js';

export interface IconDefinition {
  id: string;
  label: string;
  viewBox: string;
  path: string;
  strokeOnly?: boolean;
  urlPrefix?: string;
}

export const SOCIAL_ICONS: Record<SocialPlatform, IconDefinition> = {
  github: {
    id: 'github',
    label: 'GitHub',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://github.com/',
    path: 'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z',
  },
  gitlab: {
    id: 'gitlab',
    label: 'GitLab',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://gitlab.com/',
    path: 'm22.65 14.39-1.4-4.3a.49.49 0 0 0-.06-.12L18.38 1.3a.5.5 0 0 0-.95 0l-2.81 8.65H9.38L6.57 1.3a.5.5 0 0 0-.95 0L2.81 9.97l-.06.12-1.4 4.3a.97.97 0 0 0 .35 1.08L12 22.95l10.3-7.48a.97.97 0 0 0 .35-1.08Z',
  },
  linkedin: {
    id: 'linkedin',
    label: 'LinkedIn',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://linkedin.com/in/',
    path: 'M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14ZM8.34 17.34V10.1H5.93v7.24h2.41ZM7.14 9.11a1.4 1.4 0 1 0 0-2.79 1.4 1.4 0 0 0 0 2.79ZM18.07 17.34v-3.97c0-2.13-1.14-3.12-2.66-3.12a2.3 2.3 0 0 0-2.08 1.14v-.98h-2.4v7.24h2.4v-3.9c0-.96.18-1.88 1.37-1.88 1.17 0 1.19 1.1 1.19 1.94v3.84h2.18Z',
  },
  instagram: {
    id: 'instagram',
    label: 'Instagram',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://instagram.com/',
    path: 'M12 2.2c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07ZM12 6.8a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Zm0 8.57a3.37 3.37 0 1 1 0-6.74 3.37 3.37 0 0 1 0 6.74Zm6.62-8.77a1.22 1.22 0 1 1-2.44 0 1.22 1.22 0 0 1 2.44 0Z',
  },
  x: {
    id: 'x',
    label: 'X',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://x.com/',
    path: 'M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z',
  },
  youtube: {
    id: 'youtube',
    label: 'YouTube',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://youtube.com/@',
    path: 'M23.5 6.19a3 3 0 0 0-2.12-2.13C19.51 3.55 12 3.55 12 3.55s-7.51 0-9.38.51A3 3 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3 3 0 0 0 2.12 2.13c1.87.51 9.38.51 9.38.51s7.51 0 9.38-.51a3 3 0 0 0 2.12-2.13C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z',
  },
  twitch: {
    id: 'twitch',
    label: 'Twitch',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://twitch.tv/',
    path: 'M11.57 4.71h1.72v5.15h-1.72V4.71Zm4.72 0H18v5.15h-1.71V4.71ZM6 0 1.71 4.29v15.42h5.15V24l4.28-4.29h3.43L22.29 12V0H6Zm14.57 11.14-3.43 3.43h-3.43l-3 3v-3H6.86V1.71h13.71v9.43Z',
  },
  discord: {
    id: 'discord',
    label: 'Discord',
    viewBox: '0 0 24 24',
    path: 'M20.32 4.37a19.8 19.8 0 0 0-4.93-1.51.08.08 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.27 18.27 0 0 0-5.4 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04c-1.7.29-3.36.8-4.93 1.51a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.1c.36.7.77 1.37 1.22 2a.08.08 0 0 0 .09.03 19.8 19.8 0 0 0 6-3.03.08.08 0 0 0 .04-.06c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z',
  },
  telegram: {
    id: 'telegram',
    label: 'Telegram',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://t.me/',
    path: 'M11.94 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0h-.06Zm4.96 7.22c.1 0 .32.02.47.14a.5.5 0 0 1 .17.32c.02.09.04.3.02.47-.18 1.9-.96 6.51-1.36 8.63-.17.9-.5 1.2-.82 1.23-.7.06-1.23-.46-1.9-.9-1.06-.7-1.66-1.13-2.68-1.8-1.19-.79-.42-1.22.26-1.92.17-.18 3.25-2.98 3.31-3.23a.24.24 0 0 0-.06-.21.27.27 0 0 0-.25-.02c-.11.02-1.8 1.14-5.07 3.35-.48.33-.92.49-1.3.48-.43-.01-1.26-.24-1.87-.44-.75-.24-1.35-.37-1.3-.79.03-.22.33-.44.9-.67 3.5-1.52 5.83-2.53 7-3.02 3.33-1.38 4.02-1.62 4.48-1.63Z',
  },
  reddit: {
    id: 'reddit',
    label: 'Reddit',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://reddit.com/u/',
    path: 'M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0Zm5.01 4.74c.69 0 1.25.56 1.25 1.25a1.25 1.25 0 0 1-2.5.06l-2.6-.55-.8 3.75c1.83.07 3.48.63 4.68 1.49a1.47 1.47 0 0 1 2.02.47 1.5 1.5 0 0 1-.42 2.06l-.04.03a2.9 2.9 0 0 1 .04.45c0 2.7-3.13 4.89-7 4.89s-7-2.19-7-4.89c0-.16.01-.31.04-.46a1.49 1.49 0 0 1-.51-2.04 1.47 1.47 0 0 1 2.04-.49c1.2-.86 2.86-1.42 4.69-1.49l.89-4.16a.46.46 0 0 1 .55-.35l2.89.62a1.25 1.25 0 0 1 1.78-.61ZM9.5 11.75a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm5 0a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm-5.13 4.3a.36.36 0 0 0-.25.62c.77.77 2.02 1.04 2.88 1.04s2.11-.27 2.88-1.04a.36.36 0 0 0-.51-.51c-.6.6-1.63.84-2.37.84-.74 0-1.77-.24-2.37-.84a.36.36 0 0 0-.26-.11Z',
  },
  facebook: {
    id: 'facebook',
    label: 'Facebook',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://facebook.com/',
    path: 'M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.69.24 2.69.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.08 24 18.09 24 12.07Z',
  },
  tiktok: {
    id: 'tiktok',
    label: 'TikTok',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://tiktok.com/@',
    path: 'M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.34 0 .66.06.96.16V8.99a6.34 6.34 0 0 0-.96-.08A6.34 6.34 0 0 0 3.15 15.25 6.34 6.34 0 0 0 9.49 21.6a6.34 6.34 0 0 0 6.33-6.34V8.69a8.26 8.26 0 0 0 4.79 1.52V6.76a4.84 4.84 0 0 1-1.02-.07Z',
  },
  website: {
    id: 'website',
    label: 'Website',
    viewBox: '0 0 24 24',
    strokeOnly: true,
    path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z',
  },
  email: {
    id: 'email',
    label: 'Email',
    viewBox: '0 0 24 24',
    strokeOnly: true,
    urlPrefix: 'mailto:',
    path: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm18 2-10 7L2 6',
  },
  spotify: {
    id: 'spotify',
    label: 'Spotify',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://open.spotify.com/user/',
    path: 'M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0Zm5.52 17.34c-.24.36-.66.48-1.02.24-2.82-1.74-6.36-2.1-10.56-1.14a.75.75 0 0 1-.34-1.46c4.56-1.02 8.52-.6 11.64 1.32.42.18.48.66.28 1.04Zm1.44-3.3c-.3.42-.84.6-1.26.3-3.24-1.98-8.16-2.58-11.94-1.38a.9.9 0 0 1-.54-1.72c4.38-1.32 9.78-.66 13.5 1.62.36.18.54.78.24 1.18Zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.3a1.08 1.08 0 1 1-.62-2.07c4.26-1.26 11.28-1.02 15.72 1.62a1.08 1.08 0 0 1-1.18 1.83Z',
  },
  stackoverflow: {
    id: 'stackoverflow',
    label: 'Stack Overflow',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://stackoverflow.com/users/',
    path: 'M18.99 21.84V15.4h2.13v8.57H2v-8.57h2.13v6.44h14.86ZM6.33 17.56h10.55v2.13H6.33v-2.13Zm.25-4.79 10.31 2.16-.44 2.09-10.31-2.16.44-2.09Zm1.36-4.96 9.54 4.46-.9 1.93-9.54-4.46.9-1.93Zm2.65-4.7 8.11 6.75-1.36 1.64-8.11-6.75 1.36-1.64ZM15.83 0 22.1 8.42l-1.71 1.28L14.12 1.28 15.83 0Z',
  },
  devto: {
    id: 'devto',
    label: 'Dev.to',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://dev.to/',
    path: 'M7.42 10.05c-.18-.16-.46-.23-.84-.23H6v4.36h.58c.37 0 .65-.08.84-.23.2-.16.3-.44.3-.83v-2.24c0-.4-.1-.67-.3-.83ZM22 3H2C.9 3 0 3.9 0 5v14c0 1.1.9 2 2 2h20c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2ZM8.59 13.34c0 1.07-.65 1.91-1.95 1.91H4.58V8.75h2.06c1.3 0 1.95.84 1.95 1.91v2.68Zm4.67-3.28H11.1v1.34h1.3v1.29h-1.3v1.34h2.16v1.22h-3.48V8.75h3.48v1.31Zm5.94 4.35c-.38.89-1.46.97-1.95.01l-1.98-5.67h1.45l1.51 4.44 1.49-4.44h1.43l-1.95 5.66Z',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    viewBox: '0 0 24 24',
    urlPrefix: 'https://medium.com/@',
    path: 'M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12Zm7.42 0c0 3.54-1.51 6.42-3.38 6.42S14.2 15.54 14.2 12s1.51-6.42 3.38-6.42 3.38 2.88 3.38 6.42Zm3.04 0c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75c.66 0 1.19 2.58 1.19 5.75Z',
  },
};

export const UI_ICONS: Record<string, IconDefinition> = {
  location: {
    id: 'location',
    label: 'Location',
    viewBox: '0 0 24 24',
    strokeOnly: true,
    path: 'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  },
  company: {
    id: 'company',
    label: 'Company',
    viewBox: '0 0 24 24',
    strokeOnly: true,
    path: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h1m4 0h1M9 13h1m4 0h1M9 17h6',
  },
  briefcase: {
    id: 'briefcase',
    label: 'Job Title',
    viewBox: '0 0 24 24',
    strokeOnly: true,
    path: 'M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2ZM16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2',
  },
  link: {
    id: 'link',
    label: 'Link',
    viewBox: '0 0 24 24',
    strokeOnly: true,
    path: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  },
  verified: {
    id: 'verified',
    label: 'Verified',
    viewBox: '0 0 24 24',
    path: 'M12 2 14.9 4.2l3.6-.1 1 3.5 3 2-1.2 3.4 1.2 3.4-3 2-1 3.5-3.6-.1L12 22l-2.9-2.2-3.6.1-1-3.5-3-2 1.2-3.4-1.2-3.4 3-2 1-3.5 3.6.1L12 2Zm-1.2 14.2 5.6-5.6-1.4-1.4-4.2 4.2-2.1-2.1-1.4 1.4 3.5 3.5Z',
  },
  sparkles: {
    id: 'sparkles',
    label: 'Sparkles',
    viewBox: '0 0 24 24',
    path: 'M12 2 14.4 9.6 22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z',
  },
  terminal: {
    id: 'terminal',
    label: 'Terminal',
    viewBox: '0 0 24 24',
    strokeOnly: true,
    path: 'm4 17 6-6-6-6M12 19h8',
  },
  code: {
    id: 'code',
    label: 'Code',
    viewBox: '0 0 24 24',
    strokeOnly: true,
    path: 'm16 18 6-6-6-6M8 6l-6 6 6 6',
  },
};

const PLATFORM_ALIASES: Record<string, SocialPlatform> = {
  twitter: 'x',
  site: 'website',
  web: 'website',
  mail: 'email',
  dev: 'devto',
  'dev.to': 'devto',
  so: 'stackoverflow',
  'stack-overflow': 'stackoverflow',
  ig: 'instagram',
  gh: 'github',
  gl: 'gitlab',
  li: 'linkedin',
  yt: 'youtube',
  tg: 'telegram',
  fb: 'facebook',
};

export function resolveSocialPlatform(raw: string): SocialPlatform | null {
  const key = raw.trim().toLowerCase();
  if (key in SOCIAL_ICONS) return key as SocialPlatform;
  return PLATFORM_ALIASES[key] ?? null;
}

export function getIcon(name: string): IconDefinition | undefined {
  const social = resolveSocialPlatform(name);
  if (social) return SOCIAL_ICONS[social];
  return UI_ICONS[name.trim().toLowerCase()];
}

export function listSocialPlatforms(): SocialPlatform[] {
  return Object.keys(SOCIAL_ICONS) as SocialPlatform[];
}

export function renderIconSvg(
  icon: IconDefinition,
  options: { x: number; y: number; size: number; color: string; opacity?: number; className?: string }
): string {
  const { x, y, size, color, opacity = 1, className } = options;
  const cls = className ? ` class="${className}"` : '';
  const op = opacity < 1 ? ` opacity="${opacity}"` : '';
  const paint = icon.strokeOnly
    ? `fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`
    : `fill="${color}"`;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${icon.viewBox}"${cls}${op} aria-hidden="true"><path d="${icon.path}" ${paint}/></svg>`;
}
