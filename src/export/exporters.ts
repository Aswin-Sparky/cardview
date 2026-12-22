import type { CardConfig } from '../types/index.js';
import { escapeXml } from '../security/escape.js';

/**
 * Converts a raw SVG string into a UTF-8 Data URI suitable for CSS or `<img>`.
 */
export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Builds a shareable Cardview API URL from a structured `CardConfig`.
 */
export function buildCardUrl(baseUrl: string, config: CardConfig): string {
  const url = new URL('/api', baseUrl);
  const p = config.profile;
  const d = config.design;
  const c = config.components;

  url.searchParams.set('name', p.name);
  if (p.username) url.searchParams.set('username', p.username);
  if (p.description) url.searchParams.set('description', p.description);
  if (p.avatar) url.searchParams.set('avatar', p.avatar);
  if (p.location) url.searchParams.set('location', p.location);
  if (p.website) url.searchParams.set('website', p.website);
  if (p.company) url.searchParams.set('company', p.company);
  if (p.jobTitle) url.searchParams.set('jobTitle', p.jobTitle);
  if (p.availability && p.availability !== 'none') url.searchParams.set('availability', p.availability);
  if (p.verified) url.searchParams.set('verified', 'true');
  if (p.skills?.length) url.searchParams.set('skills', p.skills.join(','));
  if (p.stats?.length) {
    url.searchParams.set('stats', p.stats.map((s) => `${s.label}:${s.value}`).join(','));
  }
  for (const s of p.socials ?? []) {
    url.searchParams.set(s.platform, s.handle);
  }

  if (d?.theme) url.searchParams.set('theme', d.theme);
  if (d?.layout) url.searchParams.set('layout', d.layout);
  if (d?.animation?.preset) url.searchParams.set('animation', d.animation.preset);
  if (d?.animation?.speed) url.searchParams.set('speed', d.animation.speed);
  if (d?.animation?.disabled) url.searchParams.set('disableAnimation', 'true');
  if (d?.background?.pattern) url.searchParams.set('pattern', d.background.pattern);
  if (d?.colors?.accent) url.searchParams.set('accentColor', d.colors.accent);
  if (d?.colors?.background) url.searchParams.set('backgroundColor', d.colors.background);
  if (d?.dimensions?.width) url.searchParams.set('width', String(d.dimensions.width));
  if (d?.dimensions?.height) url.searchParams.set('height', String(d.dimensions.height));

  if (c?.socialStyle) url.searchParams.set('socialStyle', c.socialStyle);
  if (c?.qr) url.searchParams.set('showQr', 'true');

  return url.toString();
}

export function exportMarkdownSnippet(baseUrl: string, config: CardConfig): string {
  const url = buildCardUrl(baseUrl, config);
  return `![${config.profile.name}'s profile card](${url})`;
}

export function exportHtmlSnippet(baseUrl: string, config: CardConfig): string {
  const url = buildCardUrl(baseUrl, config);
  return `<img src="${escapeXml(url)}" alt="${escapeXml(config.profile.name)}'s profile card" />`;
}

export function exportConfigJson(config: CardConfig, pretty = true): string {
  return JSON.stringify(config, null, pretty ? 2 : 0);
}
