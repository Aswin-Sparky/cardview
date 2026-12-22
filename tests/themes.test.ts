import { describe, it, expect } from 'vitest';
import { listThemes, resolveTheme, getThemeCategories, themeRegistry, renderCard } from '../src/index.js';

describe('Theme Registry', () => {
  it('registers all 64 themes across 7 distinct categories', () => {
    const themes = listThemes();
    expect(themes.length).toBe(64);

    const categories = getThemeCategories().map((c) => c.category).sort();
    expect(categories).toEqual([
      'developer',
      'futuristic',
      'gradient',
      'minimal',
      'modern-ui',
      'nature',
      'premium',
    ]);
  });

  it('has unique IDs for every theme', () => {
    const ids = listThemes().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('resolves aliases and falls back gracefully on unknown themes', () => {
    expect(resolveTheme('apple-liquid-glass').id).toBe('liquid-glass');
    expect(resolveTheme('gh-dark').id).toBe('github-dark');
    expect(resolveTheme('swiss').id).toBe('swiss-design');
    expect(resolveTheme('black-gold').id).toBe('luxury-gold');
    expect(resolveTheme('does-not-exist').id).toBe('minimal-light');
    expect(themeRegistry.has('cyberpunk')).toBe(true);
    expect(themeRegistry.has('unknown-theme')).toBe(false);
  });

  it('renders every single registered theme without error or foreignObject', () => {
    for (const theme of listThemes()) {
      const result = renderCard({
        profile: {
          name: 'Ada Lovelace',
          username: 'ada',
          description: 'Pioneer of computing & analytical engines.',
          skills: ['TypeScript', 'SVG', 'Design'],
          stats: [
            { label: 'Stars', value: '4.2k' },
            { label: 'Repos', value: '48' },
          ],
          socials: [{ platform: 'github', handle: 'ada' }],
          availability: 'available',
          verified: true,
        },
        design: {
          theme: theme.id,
          embedFonts: false,
        },
      });
      expect(result.svg.startsWith('<svg ')).toBe(true);
      expect(result.svg.endsWith('</svg>')).toBe(true);
      expect(result.svg).not.toContain('<foreignObject');
      expect(result.themeId).toBe(theme.id);
    }
  });
});
