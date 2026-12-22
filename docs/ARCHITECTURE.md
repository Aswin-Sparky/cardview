# Cardview 2.0 Architecture

Cardview 2.0 decouples the **rendering engine** from the **HTTP transport layer** so the same core can power a hosted Vercel/Cloudflare API, an npm library, a CLI, a self-hosted Node service, or a future visual Design Studio.

## Module Graph

```text
src/
├── types/          Canonical TypeScript contracts (CardConfig, Theme, Layout, Animation)
├── security/       XML escaping, CSS color validation, SSRF URL guards, rate limiter
├── cache/          Generic TTL/LRU cache & deterministic FNV-1a ETag response cache
├── assets/         SSRF-safe image fetcher (timeout, size cap, MIME sniff) & font loader
├── icons/          Centralized registry of 18 social platform icons + 8 UI icons
├── typography/     Font stacks, width estimation, word-wrap, ellipsis truncation, auto-fit
├── backgrounds/    30 native SVG <pattern> definitions + multi-layer background engine
├── themes/         Typed ThemeRegistry + 64 themes across 7 distinct families
├── animations/     23 animation presets + scoped CSS/SVG compiler
├── components/     Avatar, badges, pills, skill tags, stats, socials, QR code, chrome
├── layouts/        Typed LayoutRegistry + 16 responsive native SVG layout builders
├── renderer/       Profile normalizer, SVG optimizer, main renderCard() orchestrator
├── validation/     Zod schemas & legacy-compatible URL query parser
├── export/         Data URI, URL builder, Markdown, HTML, JSON exporters
├── api/            Hono Web-Standard HTTP router (Node, Vercel, Cloudflare compatible)
└── server.ts       Standalone @hono/node-server entrypoint
```

## Rendering Pipeline

1. **Validate & Normalize** — Query parameters (v1 or v2) or JSON body are validated by Zod and normalized by `normalizeProfile()`.
2. **Resolve Assets** — Optional remote avatar URLs pass through `validateExternalImageUrl()` (SSRF protection), redirect verification, timeout, size limits, magic-byte MIME sniffing, and an LRU cache. If unavailable, a styled monogram avatar renders seamlessly.
3. **Resolve Design Registries** — `resolveTheme()` and `resolveLayout()` resolve IDs/aliases with safe defaults.
4. **Compile Layers** — `compileAnimation()`, `renderBackground()`, `renderChrome()`, and `layout.render(ctx)` produce pure native SVG markup, `<defs>`, and scoped CSS.
5. **Assemble & Optimize** — The SVG is wrapped with deterministic ID prefixes (safe for multiple cards on the same page), clipped cleanly, framed with border/shadow filters, escaped, and whitespace-optimized.
6. **Cache & Deliver** — Deterministic ETags, `Cache-Control` headers, `304 Not Modified`, and CSP headers are attached.

## Readiness for a Future Design Studio

Because `POST /api/render`, `GET /api/themes`, `GET /api/layouts`, `GET /api/animations`, `GET /api/patterns`, and `renderCard()` all share a single typed `CardConfig` JSON schema, a browser-based studio can:
- Discover every theme, layout, animation, pattern, and icon dynamically via the catalog API.
- Render live previews directly in-browser or via `POST /api/render`.
- Generate shareable URLs, Markdown snippets, HTML embeds, or raw `.svg` files using `src/export/`.
