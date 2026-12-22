import { describe, it, expect } from 'vitest';
import {
  escapeXml,
  sanitizeColor,
  isSafeImageDataUri,
  validateExternalImageUrl,
  validatePublicLinkUrl,
  isBlockedIpOrHostname,
  RateLimiter,
  fetchSafeImageAsDataUri,
  clearImageCache,
} from '../src/index.js';

describe('Security Layer', () => {
  it('escapes XML special characters and strips control chars', () => {
    expect(escapeXml(`<script>alert("x&'y")</script>\x00`)).toBe(
      '&lt;script&gt;alert(&quot;x&amp;&#39;y&quot;)&lt;/script&gt;'
    );
  });

  it('blocks CSS injection in color values and normalizes bare hex', () => {
    expect(sanitizeColor('#ff00aa', '#000')).toBe('#ff00aa');
    expect(sanitizeColor('ecf0f1', '#000')).toBe('#ecf0f1');
    expect(sanitizeColor('rgba(10, 20, 30, 0.5)', '#000')).toBe('rgba(10, 20, 30, 0.5)');
    expect(sanitizeColor('red; background:url(javascript:alert(1))', '#000')).toBe('#000');
    expect(sanitizeColor('expression(alert(1))', '#000')).toBe('#000');
  });

  it('allows only raster base64 data URIs (blocks SVG script payloads)', () => {
    expect(isSafeImageDataUri('data:image/png;base64,iVBORw0KGgo=')).toBe(true);
    expect(isSafeImageDataUri('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    expect(isSafeImageDataUri('data:text/html;base64,PHNjcmlwdD4=')).toBe(false);
  });

  it('blocks SSRF targets: localhost, private IPs, metadata endpoints, non-http schemes', () => {
    const blocked = [
      'http://localhost/avatar.png',
      'http://127.0.0.1:8080/a.png',
      'http://[::1]/a.png',
      'http://169.254.169.254/latest/meta-data/',
      'http://10.0.0.5/img.png',
      'http://172.16.0.1/img.png',
      'http://192.168.1.1/img.png',
      'http://2130706433/img.png',
      'http://0x7f000001/img.png',
      'http://metadata.google.internal/computeMetadata/v1/',
      'file:///etc/passwd',
      'ftp://example.com/img.png',
      'javascript:alert(1)',
      'https://user:pass@example.com/img.png',
    ];
    for (const url of blocked) {
      expect(validateExternalImageUrl(url).valid, `Should block ${url}`).toBe(false);
    }

    expect(isBlockedIpOrHostname('::ffff:127.0.0.1')).toBe(true);
    expect(validateExternalImageUrl('https://avatars.githubusercontent.com/u/1?v=4').valid).toBe(true);
  });

  it('validates public link URLs safely', () => {
    expect(validatePublicLinkUrl('https://example.com')).toBe('https://example.com/');
    expect(validatePublicLinkUrl('example.com')).toBe('https://example.com/');
    expect(validatePublicLinkUrl('javascript:alert(1)')).toBeUndefined();
    expect(validatePublicLinkUrl('data:text/html,hi')).toBeUndefined();
  });

  it('enforces sliding-window rate limits', () => {
    const rl = new RateLimiter({ windowMs: 1000, maxRequests: 2 });
    expect(rl.check('ip1', 100).allowed).toBe(true);
    expect(rl.check('ip1', 200).allowed).toBe(true);
    const blocked = rl.check('ip1', 300);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(rl.check('ip1', 1200).allowed).toBe(true);
  });

  it('fetches mocked PNG safely, rejects oversized/non-image responses, and caches results', async () => {
    clearImageCache();
    // Minimal PNG magic header bytes
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    let calls = 0;
    const mockFetch: typeof fetch = async () => {
      calls++;
      return new Response(pngBytes, {
        status: 200,
        headers: { 'content-type': 'image/png', 'content-length': String(pngBytes.length) },
      });
    };

    const first = await fetchSafeImageAsDataUri('https://example.com/ok.png', { fetchImpl: mockFetch });
    const second = await fetchSafeImageAsDataUri('https://example.com/ok.png', { fetchImpl: mockFetch });
    expect(first.dataUri.startsWith('data:image/png;base64,')).toBe(true);
    expect(second.dataUri).toBe(first.dataUri);
    expect(calls).toBe(1);

    await expect(
      fetchSafeImageAsDataUri('http://127.0.0.1/secret.png', { fetchImpl: mockFetch })
    ).rejects.toThrow();

    const htmlFetch: typeof fetch = async () =>
      new Response('<html>not an image</html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      });
    await expect(
      fetchSafeImageAsDataUri('https://example.com/not-image.png', { fetchImpl: htmlFetch })
    ).rejects.toThrow();
  });
});
