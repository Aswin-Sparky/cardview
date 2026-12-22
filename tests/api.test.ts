import { describe, it, expect } from 'vitest';
import { createCardviewApp } from '../src/api/app.js';
import { ResponseCache } from '../src/cache/response-cache.js';

describe('Hono API Integration', () => {
  it('serves HTML docs on /, JSON metadata on /?format=json, interactive /gallery, and catalog endpoints', async () => {
    const app = createCardviewApp({ cache: new ResponseCache() });

    const rootHtml = await app.request('/?embedAvatar=false');
    expect(rootHtml.status).toBe(200);
    expect(rootHtml.headers.get('content-type')).toContain('text/html');
    const docsBody = await rootHtml.text();
    expect(docsBody).toContain('Cardview 2.0');
    expect(docsBody).toContain('Aswin Sparky');
    expect(docsBody).toContain('Kerala, India');
    expect(docsBody).toContain('/gallery');
    expect(docsBody).toContain('How to Use');

    const galleryRes = await app.request('/gallery?embedAvatar=false&name=Ada+Lovelace');
    expect(galleryRes.status).toBe(200);
    expect(galleryRes.headers.get('content-type')).toContain('text/html');
    const galleryBody = await galleryRes.text();
    expect(galleryBody).toContain('All 64 Themes');
    expect(galleryBody).toContain('All 16 Layouts');
    expect(galleryBody).toContain('Ada Lovelace');

    const root = await app.request('/?format=json');
    expect(root.status).toBe(200);
    const rootJson = await root.json();
    expect(rootJson.version).toBe('2.0.0');
    expect(rootJson.counts.themes).toBe(64);
    expect(rootJson.counts.layouts).toBe(16);

    const themesRes = await app.request('/api/themes?category=futuristic');
    expect(themesRes.status).toBe(200);
    const themesJson = await themesRes.json();
    expect(themesJson.total).toBe(12);

    const layoutsRes = await app.request('/api/layouts');
    expect((await layoutsRes.json()).total).toBe(16);

    const animsRes = await app.request('/api/animations');
    expect((await animsRes.json()).total).toBe(24);

    const patternsRes = await app.request('/api/patterns');
    expect((await patternsRes.json()).total).toBeGreaterThanOrEqual(30);

    const iconsRes = await app.request('/api/icons');
    expect((await iconsRes.json()).social.length).toBe(18);
  });

  it('renders SVG on GET /api with caching headers, LRU HIT, and 304 ETag support', async () => {
    const app = createCardviewApp({ cache: new ResponseCache() });
    const reqUrl = 'http://localhost/api?name=Kriz&theme=liquid-glass&layout=bento&animation=fade-in';

    const first = await app.request(reqUrl);
    expect(first.status).toBe(200);
    expect(first.headers.get('content-type')).toContain('image/svg+xml');
    expect(first.headers.get('x-cardview-cache')).toBe('MISS');
    const etag = first.headers.get('etag');
    expect(etag).toBeTruthy();
    const svg = await first.text();
    expect(svg.startsWith('<svg ')).toBe(true);

    const second = await app.request(reqUrl);
    expect(second.headers.get('x-cardview-cache')).toBe('HIT');

    const notModified = await app.request(reqUrl, {
      headers: { 'if-none-match': etag! },
    });
    expect(notModified.status).toBe(304);
  });

  it('renders structured JSON config on POST /api/render', async () => {
    const app = createCardviewApp({ cache: new ResponseCache() });
    const res = await app.request('http://localhost/api/render', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        profile: {
          name: 'Developer',
          description: 'Building the future',
          skills: ['TS', 'Hono', 'SVG'],
        },
        design: {
          theme: 'aurora',
          layout: 'modern-developer',
          animation: { preset: 'aurora-motion' },
        },
        components: {
          socials: true,
          skills: true,
        },
      }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('x-cardview-theme')).toBe('aurora');
    const svg = await res.text();
    expect(svg).toContain('Developer');
  });

  it('returns 400 on invalid JSON body and 429 when rate limited', async () => {
    const app = createCardviewApp({ cache: new ResponseCache(), rateLimitMax: 2, rateLimitWindowMs: 60_000 });
    expect((await app.request('http://localhost/api?name=A')).status).toBe(200);
    expect((await app.request('http://localhost/api?name=B')).status).toBe(200);
    expect((await app.request('http://localhost/api?name=C')).status).toBe(429);

    const freshApp = createCardviewApp({ cache: new ResponseCache() });
    const badRes = await freshApp.request('http://localhost/api/render', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{"profile":{"name":""}}',
    });
    expect(badRes.status).toBe(400);
  });
});
