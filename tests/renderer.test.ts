import { describe, it, expect } from 'vitest';
import {
  renderCard,
  svgToDataUri,
  exportMarkdownSnippet,
  exportHtmlSnippet,
  buildCardUrl,
} from '../src/index.js';

describe('SVG Renderer & Exporters', () => {
  it('escapes untrusted XSS/XML payloads inside SVG text & attributes', () => {
    const result = renderCard({
      profile: {
        name: 'Alice <script> & "Friends"',
        description: 'Bio with <svg onload=alert(1)> & ampersand',
        location: 'Earth & Mars',
        skills: ['<TS>', 'A&B'],
        socials: [{ platform: 'github', handle: 'alice&co' }],
      },
      design: {
        theme: 'minimal-dark',
        layout: 'modern-developer',
        colors: { background: '#000;}</style><script>alert(1)</script>' },
        embedFonts: false,
      },
    });

    expect(result.svg).not.toContain('<script>');
    expect(result.svg).not.toContain('<svg onload');
    expect(result.svg).toContain('&lt;svg onload=alert(1)&gt;');
    expect(result.svg).toContain('&amp;');
    expect(result.svg).toContain('&lt;script&gt;');
    expect(result.svg).toContain('>AF</text>');
  });

  it('produces deterministic ETags and renders QR codes when enabled', () => {
    const config = {
      profile: {
        name: 'Kriz',
        description: 'Developer',
        website: 'https://example.com',
        qrValue: 'https://example.com',
      },
      design: { theme: 'github-dark', layout: 'classic', embedFonts: false },
      components: { qr: true },
    };

    const a = renderCard(config);
    const b = renderCard(config);
    expect(a.etag).toBe(b.etag);
    expect(a.svg).toContain('<path d="M');
  });

  it('renders initials monogram avatar when no image URL is provided', () => {
    const result = renderCard({
      profile: { name: 'Aswin Sparky' },
      design: { theme: 'aurora', embedFonts: false },
    });
    expect(result.svg).toContain('>AS</text>');
  });

  it('exports valid URL, Markdown, HTML, and Data URI snippets', () => {
    const cfg = {
      profile: { name: 'Dev', skills: ['TS', 'SVG'] },
      design: { theme: 'liquid-glass', layout: 'bento' },
    };
    const url = buildCardUrl('https://cardview.example', cfg);
    expect(url).toContain('theme=liquid-glass');
    expect(url).toContain('layout=bento');
    expect(exportMarkdownSnippet('https://cardview.example', cfg)).toContain('![Dev\'s profile card]');
    expect(exportHtmlSnippet('https://cardview.example', cfg)).toContain('<img src=');
    const dataUri = svgToDataUri(renderCard(cfg).svg);
    expect(dataUri.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
  });
});
