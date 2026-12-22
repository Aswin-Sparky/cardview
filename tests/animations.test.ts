import { describe, it, expect } from 'vitest';
import { listAnimations, compileAnimation, resolveTheme, resolveAnimationPreset } from '../src/index.js';

describe('Animation Engine', () => {
  const theme = resolveTheme('liquid-glass');

  it('includes none plus 23 animation presets', () => {
    const anims = listAnimations();
    expect(anims.length).toBe(24);
    expect(resolveAnimationPreset('fade')?.id).toBe('fade-in');
    expect(resolveAnimationPreset('float')?.id).toBe('floating');
    expect(resolveAnimationPreset('off')?.id).toBe('none');
  });

  it('compiles every animation preset with reduced-motion wrapper', () => {
    for (const preset of listAnimations()) {
      const compiled = compileAnimation(
        { preset: preset.id, speed: 'fast', delayMs: 100, stagger: true, reducedMotion: true },
        theme,
        680,
        280,
        'cvtest'
      );
      expect(compiled.id).toBe(preset.id);
      if (preset.id === 'none') {
        expect(compiled.css).toBe('');
      } else {
        expect(compiled.css).toContain('prefers-reduced-motion: no-preference');
        expect(compiled.css).toContain('@keyframes');
      }
    }
  });

  it('completely disables animation when disabled=true', () => {
    const compiled = compileAnimation(
      { preset: 'glitch', disabled: true },
      theme,
      680,
      280,
      'cvtest'
    );
    expect(compiled.id).toBe('none');
    expect(compiled.css).toBe('');
    expect(compiled.overlays).toEqual([]);
  });

  it('omits reduced-motion wrapper when reducedMotion=false and honors custom durationMs', () => {
    const compiled = compileAnimation(
      { preset: 'shimmer', durationMs: 2500, reducedMotion: false },
      theme,
      680,
      280,
      'cvtest'
    );
    expect(compiled.css).not.toContain('prefers-reduced-motion');
    expect(compiled.css).toContain('2.50s');
  });
});
