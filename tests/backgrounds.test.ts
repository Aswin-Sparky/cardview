import { describe, it, expect } from 'vitest';
import { listPatterns, getPatternDef, renderBackground, resolveTheme } from '../src/index.js';

describe('Background & Pattern Engine', () => {
  const theme = resolveTheme('minimal-dark');

  it('registers all 30 native SVG patterns including legacy Hero Patterns', () => {
    const patterns = listPatterns();
    expect(patterns.length).toBeGreaterThanOrEqual(30);

    // Check legacy v1 README mismatch alias works both ways
    expect(getPatternDef('polkaDots')?.id).toBe('polkaDots');
    expect(getPatternDef('polkadots')?.id).toBe('polkaDots');
    expect(getPatternDef('fallingTriangles')?.id).toBe('fallingTriangles');
    expect(getPatternDef('topography')?.id).toBe('topography');
    expect(getPatternDef('hexGrid')?.id).toBe('hexGrid');
    expect(getPatternDef('circuit')?.id).toBe('circuit');
  });

  it('renders every pattern into native SVG <pattern> defs', () => {
    for (const pat of listPatterns()) {
      const rendered = renderBackground(
        theme,
        { pattern: pat.id, patternColor: '#38bdf8', patternOpacity: 0.2 },
        680,
        280,
        'cvp'
      );
      expect(rendered.defs.join('')).toContain('<pattern ');
      expect(rendered.markup).toContain('fill="url(#cvp-bg-');
    }
  });

  it('supports multi-layer backgrounds (solid, mesh-gradient, orbits, waves, aurora, horizon, particles, noise)', () => {
    const rendered = renderBackground(
      theme,
      {
        layers: [
          { type: 'solid', color: '#050814' },
          { type: 'mesh-gradient', colors: ['#38bdf8', '#a855f7'], opacity: 0.5 },
          { type: 'orbits', color: '#38bdf8' },
          { type: 'waves', colors: ['#0ea5e9', '#6366f1'] },
          { type: 'aurora', colors: ['#2dd4bf', '#a78bfa'] },
          { type: 'horizon', color: '#ff71ce' },
          { type: 'particles', color: '#ffffff' },
          { type: 'noise', opacity: 0.3 },
        ],
      },
      700,
      300,
      'cvml'
    );
    expect(rendered.markup.length).toBeGreaterThan(200);
    expect(rendered.defs.length).toBeGreaterThan(4);
  });

  it('gracefully ignores unknown patterns instead of throwing', () => {
    const rendered = renderBackground(
      theme,
      { pattern: 'nonexistent-pattern' },
      680,
      280,
      'cvu'
    );
    expect(rendered.markup.length).toBeGreaterThan(0);
  });
});
