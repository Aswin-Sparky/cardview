import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { CardConfig, ThemeCategory } from '../types/index.js';
import { parseQueryToCardConfig, cardConfigSchema } from '../validation/index.js';
import { renderCard } from '../renderer/svg-renderer.js';
import { fetchSafeImageAsDataUri } from '../assets/image-fetcher.js';
import { listThemes, getThemeCategories, themeRegistry } from '../themes/index.js';
import { listLayouts } from '../layouts/index.js';
import { listAnimations } from '../animations/presets.js';
import { listPatterns } from '../backgrounds/patterns.js';
import { listSocialPlatforms, UI_ICONS } from '../icons/registry.js';
import { buildCacheControlHeader, computeEtag, defaultResponseCache, ResponseCache } from '../cache/response-cache.js';
import { RateLimiter } from '../security/rate-limit.js';
import { svgToDataUri } from '../export/exporters.js';
import { renderDocsPage } from './docs-page.js';
import { renderGalleryPage } from './gallery-page.js';

export interface CreateAppOptions {
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
  cache?: ResponseCache;
  imageFetchImpl?: typeof fetch;
}

function getClientKey(headers: Headers): string {
  const fwd = headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]?.trim() || 'unknown';
  return headers.get('cf-connecting-ip') || headers.get('x-real-ip') || 'anonymous';
}

export function createCardviewApp(options: CreateAppOptions = {}) {
  const app = new Hono();
  const cache = options.cache ?? defaultResponseCache;
  const limiter = new RateLimiter({
    windowMs: options.rateLimitWindowMs ?? 60_000,
    maxRequests: options.rateLimitMax ?? 120,
  });

  app.use('*', cors({ origin: '*', allowMethods: ['GET', 'POST', 'OPTIONS'] }));

  // Global lightweight security headers
  app.use('*', async (c, next) => {
    await next();
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('Referrer-Policy', 'no-referrer');
  });

  async function renderWithAvatar(config: CardConfig) {
    const cacheKey = computeEtag(JSON.stringify(config));
    const cached = cache.get(cacheKey);
    if (cached) return { result: cached, cacheHit: true };

    const profile = { ...config.profile };
    if (profile.avatar && !profile.avatarDataUri) {
      try {
        const fetched = await fetchSafeImageAsDataUri(profile.avatar, {
          fetchImpl: options.imageFetchImpl,
        });
        profile.avatarDataUri = fetched.dataUri;
      } catch {
        // Gracefully degrade to crisp monogram avatar instead of exposing internal errors
        profile.avatarDataUri = undefined;
      }
    }

    const result = renderCard({ ...config, profile });
    cache.set(cacheKey, result);
    return { result, cacheHit: false };
  }

  function applySvgHeaders(
    c: {
      header: (name: string, value: string) => void;
    },
    etag: string,
    cacheHit: boolean,
    result: { themeId: string; layoutId: string; animationId: string }
  ) {
    c.header('Content-Type', 'image/svg+xml; charset=utf-8');
    c.header('Cache-Control', buildCacheControlHeader(cache.policy));
    c.header('ETag', etag);
    c.header('X-Cardview-Version', '2.0.0');
    c.header('X-Cardview-Cache', cacheHit ? 'HIT' : 'MISS');
    c.header('X-Cardview-Theme', result.themeId);
    c.header('X-Cardview-Layout', result.layoutId);
    c.header('X-Cardview-Animation', result.animationId);
    c.header('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; img-src data:;");
  }

  function checkRateLimit(headers: Headers) {
    return limiter.check(getClientKey(headers));
  }

  async function serveDocs(c: { req: { url: string; header: (name: string) => string | undefined }; html: (body: string) => Response | Promise<Response>; json: (body: unknown) => Response | Promise<Response> }) {
    const url = new URL(c.req.url);
    const accept = c.req.header('accept') ?? '';
    const wantsJson =
      url.searchParams.get('format') === 'json' ||
      (accept.includes('application/json') && !accept.includes('text/html'));

    if (wantsJson) {
      return c.json({
        name: 'Cardview',
        version: '2.0.0',
        description: 'Modern, extensible, native SVG profile card generation engine.',
        endpoints: {
          docs: 'GET /',
          gallery: 'GET /gallery',
          renderQuery: 'GET /api?name=Developer&theme=liquid-glass&layout=bento&animation=fade-in',
          renderJson: 'POST /api/render',
          themes: 'GET /api/themes',
          layouts: 'GET /api/layouts',
          animations: 'GET /api/animations',
          patterns: 'GET /api/patterns',
          icons: 'GET /api/icons',
          health: 'GET /api/health',
        },
        counts: {
          themes: listThemes().length,
          layouts: listLayouts().length,
          animations: listAnimations().length,
          patterns: listPatterns().length,
          socialIcons: listSocialPlatforms().length,
        },
      });
    }

    let heroAvatarDataUri: string | undefined;
    if (url.searchParams.get('embedAvatar') !== 'false') {
      try {
        const fetched = await fetchSafeImageAsDataUri(
          'https://avatars.githubusercontent.com/u/113657908?v=4',
          { fetchImpl: options.imageFetchImpl }
        );
        heroAvatarDataUri = fetched.dataUri;
      } catch {
        heroAvatarDataUri = undefined;
      }
    }

    return c.html(renderDocsPage(url.origin, heroAvatarDataUri));
  }

  app.get('/', (c) => serveDocs(c));
  app.get('/docs', (c) => serveDocs(c));

  app.get('/gallery', async (c) => {
    const url = new URL(c.req.url);
    const overrides: Partial<CardConfig['profile']> = {};
    const parsed = parseQueryToCardConfig(url.searchParams);
    if (parsed.success) {
      if (url.searchParams.has('name')) overrides.name = parsed.data.profile.name;
      if (url.searchParams.has('username')) overrides.username = parsed.data.profile.username;
      if (url.searchParams.has('description') || url.searchParams.has('bio')) {
        overrides.description = parsed.data.profile.description;
      }
      if (url.searchParams.has('avatar') || url.searchParams.has('image')) {
        overrides.avatar = parsed.data.profile.avatar;
      }
      if (url.searchParams.has('jobTitle') || url.searchParams.has('role')) {
        overrides.jobTitle = parsed.data.profile.jobTitle;
      }
      if (url.searchParams.has('company')) overrides.company = parsed.data.profile.company;
      if (url.searchParams.has('location')) overrides.location = parsed.data.profile.location;
      if (url.searchParams.has('skills')) overrides.skills = parsed.data.profile.skills;
      if (url.searchParams.has('availability')) {
        overrides.availability = parsed.data.profile.availability;
      }
    }

    let avatarDataUri: string | undefined;
    const avatarUrl = overrides.avatar ?? 'https://avatars.githubusercontent.com/u/113657908?v=4';
    if (url.searchParams.get('embedAvatar') !== 'false') {
      try {
        const fetched = await fetchSafeImageAsDataUri(avatarUrl, {
          fetchImpl: options.imageFetchImpl,
        });
        avatarDataUri = fetched.dataUri;
      } catch {
        avatarDataUri = undefined;
      }
    }

    return c.html(renderGalleryPage(url.origin, overrides, avatarDataUri));
  });

  app.get('/api/health', (c) => {
    return c.json({
      status: 'ok',
      version: '2.0.0',
      themes: listThemes().length,
      layouts: listLayouts().length,
      animations: listAnimations().length,
      patterns: listPatterns().length,
      cacheEntries: cache.size,
    });
  });

  app.get('/api/themes', (c) => {
    const category = c.req.query('category') as ThemeCategory | undefined;
    const themes = listThemes(category).map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      description: t.description,
      isDark: t.isDark,
      aliases: t.aliases ?? [],
      chrome: t.chrome,
      defaultAnimation: t.defaultAnimation,
      recommendedAnimations: t.recommendedAnimations,
      palette: t.palette,
    }));
    return c.json({
      total: themes.length,
      categories: getThemeCategories(),
      themes,
    });
  });

  app.get('/api/themes/:id', (c) => {
    const theme = themeRegistry.get(c.req.param('id'));
    if (!theme) {
      return c.json({ error: 'Theme not found' }, 404);
    }
    return c.json(theme);
  });

  app.get('/api/layouts', (c) => {
    const layouts = listLayouts();
    return c.json({ total: layouts.length, layouts });
  });

  app.get('/api/animations', (c) => {
    const animations = listAnimations();
    return c.json({ total: animations.length, animations });
  });

  app.get('/api/patterns', (c) => {
    const patterns = listPatterns();
    return c.json({ total: patterns.length, patterns });
  });

  app.get('/api/icons', (c) => {
    return c.json({
      social: listSocialPlatforms(),
      ui: Object.keys(UI_ICONS),
    });
  });

  // Main GET /api endpoint (backward-compatible with Cardview v1 + full v2 params)
  app.get('/api', async (c) => {
    const rl = checkRateLimit(c.req.raw.headers);
    c.header('X-RateLimit-Remaining', String(rl.remaining));
    if (!rl.allowed) {
      c.header('Retry-After', String(rl.retryAfterSeconds));
      return c.json({ error: 'Rate limit exceeded. Please try again shortly.' }, 429);
    }

    const url = new URL(c.req.url);
    const parsed = parseQueryToCardConfig(url.searchParams);
    if (!parsed.success) {
      return c.json({ error: 'Invalid query parameters', details: parsed.errors }, 400);
    }

    try {
      const { result, cacheHit } = await renderWithAvatar(parsed.data);

      const ifNoneMatch = c.req.header('if-none-match');
      if (ifNoneMatch && ifNoneMatch === result.etag) {
        applySvgHeaders(c, result.etag, cacheHit, result);
        return c.body(null, 304);
      }

      if (url.searchParams.get('format') === 'json') {
        return c.json({
          ...result,
          dataUri: svgToDataUri(result.svg),
        });
      }

      applySvgHeaders(c, result.etag, cacheHit, result);
      return c.body(result.svg, 200);
    } catch {
      return c.json({ error: 'Failed to render card' }, 500);
    }
  });

  // Structured POST /api/render endpoint (ideal for future Design Studio & SDK clients)
  app.post('/api/render', async (c) => {
    const rl = checkRateLimit(c.req.raw.headers);
    c.header('X-RateLimit-Remaining', String(rl.remaining));
    if (!rl.allowed) {
      c.header('Retry-After', String(rl.retryAfterSeconds));
      return c.json({ error: 'Rate limit exceeded. Please try again shortly.' }, 429);
    }

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: 'Invalid JSON request body' }, 400);
    }

    const parsed = cardConfigSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: 'Invalid card configuration',
          details: parsed.error.issues.map((i) => `${i.path.join('.') || 'config'}: ${i.message}`),
        },
        400
      );
    }

    try {
      const { result, cacheHit } = await renderWithAvatar(parsed.data);
      const format = c.req.query('format');
      if (format === 'json' || c.req.header('accept')?.includes('application/json')) {
        return c.json({
          ...result,
          dataUri: svgToDataUri(result.svg),
        });
      }

      applySvgHeaders(c, result.etag, cacheHit, result);
      return c.body(result.svg, 200);
    } catch {
      return c.json({ error: 'Failed to render card' }, 500);
    }
  });

  app.notFound((c) => c.json({ error: 'Endpoint not found' }, 404));

  app.onError((_err, c) => c.json({ error: 'Internal server error' }, 500));

  return app;
}

export const app = createCardviewApp();
