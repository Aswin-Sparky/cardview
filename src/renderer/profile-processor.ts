import type { NormalizedProfile, ProfileConfig, SocialLink } from '../types/index.js';
import { SOCIAL_ICONS } from '../icons/registry.js';
import { validatePublicLinkUrl } from '../security/url.js';

function extractInitials(name: string): string {
  const cleaned = name.replace(/<[^>]*>/g, '').replace(/[^a-zA-Z0-9\s]/g, ' ');
  const parts = cleaned
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) {
    return (parts[0] ?? 'C').slice(0, 2).toUpperCase();
  }
  const first = parts[0]?.[0] ?? '';
  const last = parts[parts.length - 1]?.[0] ?? '';
  return `${first}${last}`.toUpperCase() || 'CV';
}

function formatDisplayWebsite(raw: string | undefined): string {
  if (!raw) return '';
  const safe = validatePublicLinkUrl(raw);
  if (!safe) return '';
  return safe
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}

function normalizeSocials(raw: SocialLink[] | undefined): SocialLink[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const result: SocialLink[] = [];

  for (const item of raw) {
    const icon = SOCIAL_ICONS[item.platform];
    if (!icon) continue;
    const handle = item.handle.trim();
    if (!handle) continue;
    const key = `${item.platform}:${handle.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    let url = item.url ? validatePublicLinkUrl(item.url) : undefined;
    if (!url && icon.urlPrefix) {
      const cleanedHandle = handle.replace(/^@/, '');
      url = validatePublicLinkUrl(`${icon.urlPrefix}${cleanedHandle}`);
    }

    result.push({
      platform: item.platform,
      handle,
      url,
    });
  }

  return result;
}

export function normalizeProfile(profile: ProfileConfig): NormalizedProfile {
  const name = profile.name.trim() || 'Developer';
  const username = profile.username?.trim().replace(/^@/, '');
  const displayHandle = username ? `@${username}` : '';
  const displayWebsite = formatDisplayWebsite(profile.website);

  return {
    ...profile,
    name,
    username,
    displayHandle,
    displayWebsite,
    initials: extractInitials(name),
    socials: normalizeSocials(profile.socials),
    skills: (profile.skills ?? []).map((s) => s.trim()).filter(Boolean).slice(0, 12),
    stats: (profile.stats ?? []).filter((s) => s.label.trim() && s.value.trim()).slice(0, 6),
    availability: profile.availability ?? 'none',
  };
}
