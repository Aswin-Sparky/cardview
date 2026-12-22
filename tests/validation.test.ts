import { describe, it, expect } from 'vitest';
import { parseQueryToCardConfig, cardConfigSchema } from '../src/index.js';

describe('Validation & Query Parsing', () => {
  it('parses rich Cardview 2.0 query params into validated CardConfig', () => {
    const params = new URLSearchParams({
      name: 'Kriz Dev',
      username: 'kriz',
      description: 'Building next-gen tools',
      theme: 'cyberpunk',
      layout: 'bento',
      animation: 'glitch',
      speed: 'fast',
      skills: 'TypeScript, Rust, WebGL',
      stats: 'Stars:4.2k,Repos:32',
      github: 'kriz',
      x: 'kriz_dev',
      verified: 'true',
      availability: 'available',
      width: '760',
      height: '340',
      socialStyle: 'pill',
    });

    const parsed = parseQueryToCardConfig(params);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(parsed.data.profile.name).toBe('Kriz Dev');
    expect(parsed.data.profile.skills).toEqual(['TypeScript', 'Rust', 'WebGL']);
    expect(parsed.data.profile.stats).toEqual([
      { label: 'Stars', value: '4.2k' },
      { label: 'Repos', value: '32' },
    ]);
    expect(parsed.data.profile.socials?.length).toBe(2);
    expect(parsed.data.design?.theme).toBe('cyberpunk');
    expect(parsed.data.design?.layout).toBe('bento');
    expect(parsed.data.design?.animation?.speed).toBe('fast');
    expect(parsed.data.components?.socialStyle).toBe('pill');
  });

  it('rejects invalid structured configs via Zod', () => {
    const bad = cardConfigSchema.safeParse({
      profile: { name: '' },
      design: { dimensions: { width: 50 } },
    });
    expect(bad.success).toBe(false);
  });
});
