import { describe, it, expect } from 'vitest';
import { createCardviewApp } from '../src/api/app.js';
import { ResponseCache } from '../src/cache/response-cache.js';

describe('Cardview v1 Backward Compatibility', () => {
  it('supports legacy v1 query parameters and polkadots/polkaDots aliases', async () => {
    const app = createCardviewApp({ cache: new ResponseCache() });
    const res = await app.request(
      'http://localhost/api?name=ASWIN%20SPARKY&description=Full%20Stack%20Dev&backgroundColor=%23ecf0f1&fontColor=%23111111&iconColor=%23e64a19&site=https://sparky.biz.id&pattern=polkadots&colorPattern=%231abc9c&opacity=0.25&instagram=sparky.drip&linkedin=aswin&github=A-S-W-I-N-S-P-A-R-K-Y&twitter=sparky_drip&disableAnimation=true'
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    expect(res.headers.get('x-cardview-animation')).toBe('none');
    const svg = await res.text();
    expect(svg).toContain('ASWIN SPARKY');
    expect(svg).toContain('#ecf0f1');
    expect(svg).toContain('#e64a19');
    expect(svg).toContain('sparky.biz.id');
    expect(svg).toContain('<pattern ');
    expect(svg).not.toContain('@keyframes');
  });
});
