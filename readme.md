<div align="center">

# Cardview 2.0

**Next-generation, extensible, native SVG profile card generation engine.**

64 themes · 16 layouts · 23 animations · 30 native SVG patterns · 18 social icons · Zero `<foreignObject>`

</div>

---

## What's New in 2.0

Cardview 2.0 is a complete architectural rebuild moving from legacy 2020 `<foreignObject>` HTML-inside-SVG rendering to a **100% native SVG rendering engine** built with strict TypeScript, Hono, Zod, and Vitest.

- **100% Native SVG** — Renders reliably across GitHub READMEs, GitLab READMEs, browsers, Markdown renderers, and design tools without `<foreignObject>`.
- **64 Distinct Themes** across 7 families: Minimal, Modern UI, Futuristic, Gradient, Nature, Developer, and Premium.
- **16 Responsive Layouts**: Classic, Modern Developer, Horizontal, Vertical, Bento Grid, Split, Glass, Terminal, Portfolio, Social Creator, Minimal Typography, Premium, Avatar Focused, Banner, Compact, and Wide Hero.
- **23 Configurable Animations** (+ `none`) with speed presets, custom duration, delay, stagger, loop/once, and `prefers-reduced-motion` support.
- **30 Native SVG Patterns** (all 15 original Hero Patterns including both `polkaDots` and `polkadots` aliases, plus 15 modern geometric & tech patterns).
- **18 Social Platform Icons** + UI icons (`location`, `company`, `briefcase`, `link`, `verified`, `sparkles`, `terminal`, `code`).
- **Hardened Security**: SSRF protection (blocks localhost, private IPv4/IPv6, cloud metadata, integer/hex IP bypasses, non-HTTP schemes), XML/SVG escaping, CSS color validation, MIME sniffing, redirect validation, request timeouts, byte limits, and sliding-window rate limiting.
- **Performance & Caching**: LRU response & avatar caching, deterministic ETags (`304 Not Modified`), `Cache-Control` / `stale-while-revalidate` headers, and safe SVG optimization.
- **Dual API & SDK**: Backward-compatible `GET /api`, structured `POST /api/render`, catalog endpoints (`/api/themes`, `/api/layouts`, `/api/animations`, `/api/patterns`, `/api/icons`), and a framework-independent npm SDK (`renderCard()`).

---

## Quick Start

### Embed in your GitHub README

```md
![My Card](https://your-deployment.vercel.app/api?name=Developer&username=dev&description=Building+the+future&theme=liquid-glass&layout=bento&animation=shimmer&github=dev&x=dev&skills=TypeScript,Rust,SVG)
```

### Backward-compatible v1 URL

Every legacy v1 query parameter continues to work out of the box:

```md
![Aswin Sparky](https://your-deployment.vercel.app/api?name=ASWIN%20SPARKY&description=Full%20Stack%20Dev&backgroundColor=%23ecf0f1&fontColor=%23111111&iconColor=%23e64a19&site=https://sparky.biz.id&pattern=polkadots&colorPattern=%231abc9c&opacity=0.25&github=A-S-W-I-N-S-P-A-R-K-Y&twitter=sparky_drip&disableAnimation=true)
```

---

## Local Development

```bash
npm install
npm run dev       # Start Hono Node server on http://localhost:3000 with hot reload
npm run check     # Run typecheck + lint + test + build
```

Try it locally:

- `http://localhost:3000/api?name=Ada+Lovelace&description=Pioneer+of+computing&theme=aurora&layout=modern-developer&skills=Math,Algorithms,SVG&stats=Papers:12,Stars:4.2k&github=ada`
- `http://localhost:3000/api/themes`
- `http://localhost:3000/api/layouts`
- `http://localhost:3000/api/animations`
- `http://localhost:3000/api/patterns`

---

## Programmatic SDK Usage

```ts
import { renderCard, exportMarkdownSnippet } from 'cardview';

const { svg, etag, width, height } = renderCard({
  profile: {
    name: 'Kriz',
    username: 'kriz',
    description: 'Designing fast developer tools.',
    location: 'Bengaluru, IN',
    availability: 'available',
    verified: true,
    skills: ['TypeScript', 'Hono', 'SVG'],
    stats: [
      { label: 'Stars', value: '4.2k' },
      { label: 'Repos', value: '38' },
    ],
    socials: [
      { platform: 'github', handle: 'kriz' },
      { platform: 'x', handle: 'kriz_dev' },
    ],
  },
  design: {
    theme: 'liquid-glass',
    layout: 'bento',
    animation: { preset: 'shimmer', speed: 'normal' },
  },
  components: {
    qr: true,
    socialStyle: 'pill',
  },
});

const markdown = exportMarkdownSnippet('https://your-host.vercel.app', {
  profile: { name: 'Kriz' },
  design: { theme: 'liquid-glass', layout: 'bento' },
});
```

---

## API Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Interactive documentation & landing page (add `?format=json` for JSON metadata) |
| `GET` | `/docs` | Alias to the documentation page |
| `GET` | `/gallery` | Interactive gallery of all 64 themes, 16 layouts & 23 animations (supports profile query params) |
| `GET` | `/api` | Render SVG card from query params (supports `format=json` & v1 params) |
| `POST` | `/api/render` | Render SVG card from structured JSON `CardConfig` |
| `GET` | `/api/themes` | List all 64 themes (optional `?category=`) |
| `GET` | `/api/themes/:id` | Inspect full definition of a single theme |
| `GET` | `/api/layouts` | List all 16 layouts and dimension bounds |
| `GET` | `/api/animations` | List all animation presets & GitHub support ratings |
| `GET` | `/api/patterns` | List all 30 native SVG background patterns |
| `GET` | `/api/icons` | List all social & UI icons |
| `GET` | `/api/health` | Health check & cache statistics |

---

## Documentation

- [Architecture Guide](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Themes Catalog (64 Themes)](docs/THEMES.md)
- [Layouts Reference (16 Layouts)](docs/LAYOUTS.md)
- [Animation Engine & Renderer Compatibility](docs/ANIMATIONS.md)
- [Deployment & Self-Hosting Guide](docs/DEPLOYMENT.md)
- [Contributing Guide](docs/CONTRIBUTING.md)

---

## License

Licensed under the [Apache License 2.0](LICENSE).
