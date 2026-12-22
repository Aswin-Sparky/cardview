import { describe, it, expect } from 'vitest';
import { listLayouts, resolveLayout, renderCard } from '../src/index.js';

describe('Layout Engine', () => {
  it('registers all 16 card layouts with unique IDs', () => {
    const layouts = listLayouts();
    expect(layouts.length).toBe(16);
    expect(new Set(layouts.map((l) => l.id)).size).toBe(16);
  });

  it('resolves aliases and falls back to classic for invalid layouts', () => {
    expect(resolveLayout('developer').id).toBe('modern-developer');
    expect(resolveLayout('hero').id).toBe('wide-hero');
    expect(resolveLayout('mini').id).toBe('compact');
    expect(resolveLayout('nonexistent').id).toBe('classic');
  });

  it('renders every layout cleanly with no foreignObject and valid dimensions', () => {
    for (const layout of listLayouts()) {
      const result = renderCard({
        profile: {
          name: 'Grace Hopper',
          username: 'grace',
          description: 'Compiler architect, educator, and systems pioneer.',
          location: 'Arlington, VA',
          company: 'US Navy',
          jobTitle: 'Rear Admiral',
          website: 'https://example.com',
          availability: 'open',
          verified: true,
          skills: ['COBOL', 'Compilers', 'Systems', 'Architecture'],
          stats: [
            { label: 'Commits', value: '12k' },
            { label: 'Stars', value: '8.9k' },
          ],
          socials: [
            { platform: 'github', handle: 'grace' },
            { platform: 'x', handle: 'grace' },
            { platform: 'linkedin', handle: 'grace-hopper' },
          ],
        },
        design: {
          theme: 'liquid-glass',
          layout: layout.id,
          embedFonts: false,
        },
        components: {
          qr: layout.id === 'horizontal' || layout.id === 'classic',
        },
      });
      expect(result.svg.startsWith('<svg ')).toBe(true);
      expect(result.svg.endsWith('</svg>')).toBe(true);
      expect(result.svg).not.toContain('<foreignObject');
      expect(result.width).toBeGreaterThanOrEqual(layout.minWidth);
      expect(result.height).toBeGreaterThanOrEqual(layout.minHeight);
    }
  });

  it('respects custom width, height, and clamps out-of-range dimensions', () => {
    const custom = renderCard({
      profile: { name: 'Tester' },
      design: {
        layout: 'classic',
        dimensions: { width: 800, height: 320 },
        shadow: { enabled: false },
        embedFonts: false,
      },
    });
    expect(custom.width).toBe(800);
    expect(custom.height).toBe(320);

    const clamped = renderCard({
      profile: { name: 'Tester' },
      design: {
        layout: 'classic',
        dimensions: { width: 10, height: 9999 },
        shadow: { enabled: false },
        embedFonts: false,
      },
    });
    expect(clamped.width).toBe(420);
    expect(clamped.height).toBe(600);
  });
});
