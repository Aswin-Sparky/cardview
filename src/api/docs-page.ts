import { listThemes } from '../themes/index.js';
import { listLayouts } from '../layouts/index.js';
import { listAnimations } from '../animations/presets.js';
import { listPatterns } from '../backgrounds/patterns.js';
import { listSocialPlatforms } from '../icons/registry.js';
import { renderCard } from '../renderer/svg-renderer.js';
import { escapeXml } from '../security/escape.js';

export function renderDocsPage(origin: string, heroAvatarDataUri?: string): string {
  const themes = listThemes();
  const layouts = listLayouts();
  const animations = listAnimations().filter((a) => a.id !== 'none');
  const patterns = listPatterns();
  const socials = listSocialPlatforms();

  const heroCard = renderCard({
    profile: {
      name: 'Aswin Sparky',
      username: 'Aswin-Sparky',
      label: 'Full-Stack · Cross-Platform · AI / LLM',
      description:
        'Full-stack developer, cross-platform software engineer, and AI/LLM enthusiast. Building modern web applications, desktop and mobile software, developer tools, and custom AI models.',
      avatar: 'https://avatars.githubusercontent.com/u/113657908?v=4',
      avatarDataUri: heroAvatarDataUri,
      jobTitle: 'Full-Stack & Cross-Platform Developer',
      company: 'Independent Developer',
      location: 'Kerala, India',
      availability: 'available',
      verified: true,
      skills: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Python', 'AI / LLMs', 'Ollama', 'WebGPU'],
    },
    design: {
      theme: 'luxury-gold',
      layout: 'premium',
      animation: { preset: 'shimmer' },
      embedFonts: false,
    },
  });

  const mdExample = `![My Profile Card](${origin}/api?name=Aswin+Sparky&username=Aswin-Sparky&description=Full-stack+developer+%26+AI+enthusiast&theme=liquid-glass&layout=bento&animation=shimmer&skills=TypeScript,React,Python,AI)`;
  const htmlExample = `<img src="${origin}/api?name=Aswin+Sparky&theme=aurora&layout=modern-developer" alt="Profile Card" />`;
  const curlExample = `curl -X POST ${origin}/api/render \\
  -H "Content-Type: application/json" \\
  -d '{
    "profile": {
      "name": "Aswin Sparky",
      "username": "Aswin-Sparky",
      "description": "Building modern apps & local LLM tools.",
      "skills": ["TypeScript", "React", "Python", "Ollama"]
    },
    "design": {
      "theme": "liquid-glass",
      "layout": "bento",
      "animation": { "preset": "shimmer" }
    }
  }'`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Cardview 2.0 — Dynamic SVG Profile Card Generator</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #08080c;
      --surface: #111119;
      --surface-2: #171723;
      --border: #262638;
      --text: #f4f4f8;
      --muted: #9a9ab4;
      --accent: #60a5fa;
      --accent-2: #a78bfa;
      --green: #34d399;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, 'Segoe UI', system-ui, -apple-system, sans-serif;
      background:
        radial-gradient(circle at 18% 0%, rgba(59,130,246,0.14), transparent 42%),
        radial-gradient(circle at 82% 8%, rgba(168,85,247,0.12), transparent 40%),
        var(--bg);
      color: var(--text);
      line-height: 1.6;
    }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    nav {
      position: sticky;
      top: 0;
      z-index: 20;
      backdrop-filter: blur(14px);
      background: rgba(8,8,12,0.85);
      border-bottom: 1px solid var(--border);
    }
    .nav-inner {
      max-width: 1120px;
      margin: 0 auto;
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand { font-weight: 700; font-size: 16px; color: var(--text); letter-spacing: -0.02em; }
    .brand span { color: var(--accent); }
    .nav-links { display: flex; flex-wrap: wrap; gap: 18px; font-size: 13px; align-items: center; }
    .nav-links a { color: var(--muted); }
    .nav-links a:hover { color: var(--text); text-decoration: none; }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 9px 16px;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 600;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      cursor: pointer;
      transition: .15s;
    }
    .btn:hover { border-color: var(--accent); text-decoration: none; }
    .btn-primary {
      background: linear-gradient(135deg, #2563eb, #7c3aed);
      border-color: transparent;
      color: #fff;
    }
    .btn-primary:hover { filter: brightness(1.08); }
    main { max-width: 1120px; margin: 0 auto; padding: 48px 24px 80px; }
    .hero { text-align: center; padding: 24px 0 44px; }
    .badge {
      display: inline-block;
      font-size: 12px;
      font-weight: 600;
      color: var(--accent);
      background: rgba(96,165,250,0.12);
      border: 1px solid rgba(96,165,250,0.28);
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 16px;
    }
    h1 {
      font-size: clamp(32px, 5vw, 52px);
      line-height: 1.1;
      letter-spacing: -0.03em;
      margin: 0 0 16px;
    }
    .hero p {
      max-width: 680px;
      margin: 0 auto 24px;
      color: var(--muted);
      font-size: 16px;
    }
    .cta { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-bottom: 36px; }
    .hero-card {
      max-width: 740px;
      margin: 0 auto;
      padding: 16px;
      border-radius: 20px;
      background: rgba(255,255,255,0.03);
      border: 1px solid var(--border);
    }
    .hero-card svg { width: 100%; height: auto; display: block; }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 14px;
      margin: 36px 0 56px;
    }
    .stat {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px;
      text-align: center;
    }
    .stat strong { display: block; font-size: 28px; color: var(--text); }
    .stat span { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; }
    section { margin-bottom: 56px; }
    h2 { font-size: 24px; letter-spacing: -0.02em; margin: 0 0 12px; }
    .lead { color: var(--muted); margin: 0 0 20px; font-size: 14.5px; }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 16px;
    }
    .feature {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px;
    }
    .feature h3 { margin: 0 0 6px; font-size: 15px; }
    .feature p { margin: 0; font-size: 13px; color: var(--muted); }
    .code-box {
      position: relative;
      background: #0c0c14;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px 16px;
      margin-bottom: 16px;
      overflow-x: auto;
    }
    .code-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-size: 11.5px;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .copy-btn {
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--text);
      border-radius: 6px;
      padding: 3px 9px;
      font-size: 11px;
      cursor: pointer;
    }
    .copy-btn:hover { border-color: var(--accent); color: var(--accent); }
    pre {
      margin: 0;
      font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, Menlo, Consolas, monospace;
      font-size: 12.5px;
      color: #dbeafe;
      white-space: pre-wrap;
      word-break: break-word;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      font-size: 13px;
    }
    th, td {
      padding: 11px 14px;
      text-align: left;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }
    th {
      background: var(--surface-2);
      color: var(--muted);
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    tr:last-child td { border-bottom: none; }
    code {
      font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, Menlo, Consolas, monospace;
      font-size: 12px;
      color: #93c5fd;
      background: rgba(59,130,246,0.1);
      padding: 1px 5px;
      border-radius: 5px;
    }
    footer {
      border-top: 1px solid var(--border);
      padding: 24px;
      text-align: center;
      color: var(--muted);
      font-size: 13px;
    }
    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #16a34a;
      color: #fff;
      padding: 9px 15px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 600;
      opacity: 0;
      transform: translateY(8px);
      transition: .2s;
      pointer-events: none;
    }
    .toast.show { opacity: 1; transform: translateY(0); }
  </style>
</head>
<body>
  <nav>
    <div class="nav-inner">
      <a class="brand" href="/">Cardview <span>2.0</span></a>
      <div class="nav-links">
        <a href="#what-is-it">About</a>
        <a href="#how-to-use">How to Use</a>
        <a href="#parameters">Parameters</a>
        <a href="#endpoints">API</a>
        <a class="btn btn-primary" href="/gallery">Browse Gallery (${themes.length + layouts.length})</a>
      </div>
    </div>
  </nav>

  <main>
    <section class="hero">
      <div class="badge">v2.0.0 · 100% Native SVG · Zero foreignObject</div>
      <h1>Beautiful, embeddable profile cards for developers.</h1>
      <p>
        Cardview is a modern, high-performance SVG profile card generator for GitHub READMEs,
        portfolios, team pages, and developer widgets — powered by TypeScript, Hono, and Zod.
      </p>
      <div class="cta">
        <a class="btn btn-primary" href="/gallery">Open Interactive Gallery →</a>
        <a class="btn" href="/api/themes">View Themes JSON</a>
        <a class="btn" href="#how-to-use">Quick Start Docs</a>
      </div>
      <div class="hero-card">${heroCard.svg}</div>
    </section>

    <div class="stats">
      <div class="stat"><strong>${themes.length}</strong><span>Themes</span></div>
      <div class="stat"><strong>${layouts.length}</strong><span>Layouts</span></div>
      <div class="stat"><strong>${animations.length}</strong><span>Animations</span></div>
      <div class="stat"><strong>${patterns.length}</strong><span>SVG Patterns</span></div>
      <div class="stat"><strong>${socials.length}</strong><span>Social Icons</span></div>
    </div>

    <section id="what-is-it">
      <h2>What is Cardview?</h2>
      <p class="lead">
        Pass your profile details as URL query parameters (or a structured JSON payload) and Cardview
        returns a crisp, cacheable, self-contained <strong>SVG image</strong> that renders cleanly anywhere.
      </p>
      <div class="grid-3">
        <div class="feature">
          <h3>🎨 7 Distinct Theme Families</h3>
          <p>Minimal, Modern UI (Apple Liquid Glass, Frosted, Bento), Futuristic (Cyberpunk, HUD, Synthwave), Gradient, Nature, Developer, and Premium.</p>
        </div>
        <div class="feature">
          <h3>📐 16 Responsive Layouts</h3>
          <p>From sleek <code>compact</code> badges and <code>wide-hero</code> banners to modular <code>bento</code> grids and <code>terminal</code> cards.</p>
        </div>
        <div class="feature">
          <h3>✨ Pure CSS/SVG Animations</h3>
          <p>23 configurable entrance, ambient, and effect presets with speed, delay, stagger, loop, and <code>prefers-reduced-motion</code> support.</p>
        </div>
        <div class="feature">
          <h3>🛡️ Secure by Design</h3>
          <p>SSRF-guarded avatar fetching, XML escaping, CSS color allow-lists, strict Zod validation, rate limiting, and CSP headers.</p>
        </div>
        <div class="feature">
          <h3>⚡ Fast &amp; Cacheable</h3>
          <p>LRU response and avatar caches, deterministic FNV-1a ETags (<code>304 Not Modified</code>), and CDN-ready <code>Cache-Control</code> headers.</p>
        </div>
        <div class="feature">
          <h3>🔁 v1 Backward Compatible</h3>
          <p>Every original Cardview v1 query parameter continues to work seamlessly, including both <code>polkadots</code> and <code>polkaDots</code>.</p>
        </div>
      </div>
    </section>

    <section id="how-to-use">
      <h2>How to Use</h2>
      <p class="lead">Copy and paste any snippet into your GitHub README, website, or terminal.</p>

      <div class="code-box">
        <div class="code-label">
          <span>Markdown (GitHub / GitLab README)</span>
          <button class="copy-btn" data-copy="${escapeXml(mdExample)}">Copy</button>
        </div>
        <pre>${escapeXml(mdExample)}</pre>
      </div>

      <div class="code-box">
        <div class="code-label">
          <span>HTML Embed</span>
          <button class="copy-btn" data-copy="${escapeXml(htmlExample)}">Copy</button>
        </div>
        <pre>${escapeXml(htmlExample)}</pre>
      </div>

      <div class="code-box">
        <div class="code-label">
          <span>POST /api/render (Structured JSON)</span>
          <button class="copy-btn" data-copy="${escapeXml(curlExample)}">Copy</button>
        </div>
        <pre>${escapeXml(curlExample)}</pre>
      </div>
    </section>

    <section id="parameters">
      <h2>Key Query Parameters</h2>
      <p class="lead">All parameters work on <code>GET /api</code>. Use the <a href="/gallery">Gallery</a> to visually explore themes, layouts, and animations.</p>
      <table>
        <thead>
          <tr><th>Parameter</th><th>Example</th><th>Description</th></tr>
        </thead>
        <tbody>
          <tr><td><code>name</code></td><td><code>Aswin Sparky</code></td><td>Display name shown as the card heading.</td></tr>
          <tr><td><code>username</code></td><td><code>Aswin-Sparky</code></td><td>Handle displayed as <code>@username</code>.</td></tr>
          <tr><td><code>description</code></td><td><code>Full-stack dev</code></td><td>Bio text (automatically wrapped &amp; truncated safely).</td></tr>
          <tr><td><code>avatar</code> / <code>image</code></td><td><code>https://.../avatar.png</code></td><td>Remote avatar URL (safe monogram fallback if omitted/blocked).</td></tr>
          <tr><td><code>theme</code></td><td><code>liquid-glass</code></td><td>Select any of the ${themes.length} themes.</td></tr>
          <tr><td><code>layout</code></td><td><code>bento</code></td><td>Select any of the ${layouts.length} layouts.</td></tr>
          <tr><td><code>animation</code></td><td><code>shimmer</code></td><td>Select any of the ${animations.length} animations, or <code>none</code>.</td></tr>
          <tr><td><code>skills</code></td><td><code>TypeScript,React,AI</code></td><td>Comma-separated tech badges (up to 12).</td></tr>
          <tr><td><code>stats</code></td><td><code>Stars:4.2k,Repos:38</code></td><td>Comma-separated <code>label:value</code> stat tiles.</td></tr>
          <tr><td><code>availability</code></td><td><code>available</code></td><td>Status dot/pill: <code>available</code>, <code>open</code>, <code>busy</code>, <code>offline</code>.</td></tr>
          <tr><td><code>pattern</code></td><td><code>hexGrid</code></td><td>Overlay any of ${patterns.length} native SVG patterns.</td></tr>
          <tr><td><code>width</code> / <code>height</code></td><td><code>760</code> / <code>320</code></td><td>Custom card dimensions (clamped to layout bounds).</td></tr>
          <tr><td><code>socialStyle</code></td><td><code>pill</code></td><td><code>icon-label</code>, <code>icon-only</code>, <code>pill</code>, <code>circle</code>, <code>square</code>, <code>minimal</code>.</td></tr>
          <tr><td><code>qr</code></td><td><code>https://example.com</code></td><td>Renders a real scannable SVG QR code.</td></tr>
          <tr><td><code>disableAnimation</code></td><td><code>true</code></td><td>Strip all animation CSS and overlays.</td></tr>
        </tbody>
      </table>
    </section>

    <section id="endpoints">
      <h2>API Endpoints</h2>
      <table>
        <thead>
          <tr><th>Method</th><th>Endpoint</th><th>Description</th></tr>
        </thead>
        <tbody>
          <tr><td><code>GET</code></td><td><a href="/">/</a></td><td>This documentation &amp; landing page (pass <code>?format=json</code> for JSON metadata).</td></tr>
          <tr><td><code>GET</code></td><td><a href="/gallery">/gallery</a></td><td>Interactive gallery of all themes, layouts &amp; animations. Pass profile query params to preview with your own details!</td></tr>
          <tr><td><code>GET</code></td><td><a href="/api?name=Aswin+Sparky&theme=liquid-glass&layout=bento">/api</a></td><td>Render SVG card from query parameters (<code>?format=json</code> returns metadata + Data URI).</td></tr>
          <tr><td><code>POST</code></td><td><code>/api/render</code></td><td>Render SVG card from structured JSON <code>CardConfig</code>.</td></tr>
          <tr><td><code>GET</code></td><td><a href="/api/themes">/api/themes</a></td><td>List all ${themes.length} themes (filterable by <code>?category=</code>).</td></tr>
          <tr><td><code>GET</code></td><td><a href="/api/layouts">/api/layouts</a></td><td>List all ${layouts.length} layouts and bounds.</td></tr>
          <tr><td><code>GET</code></td><td><a href="/api/animations">/api/animations</a></td><td>List all animation presets &amp; GitHub support levels.</td></tr>
          <tr><td><code>GET</code></td><td><a href="/api/patterns">/api/patterns</a></td><td>List all ${patterns.length} native SVG background patterns.</td></tr>
          <tr><td><code>GET</code></td><td><a href="/api/icons">/api/icons</a></td><td>List all ${socials.length} social icons and UI icons.</td></tr>
          <tr><td><code>GET</code></td><td><a href="/api/health">/api/health</a></td><td>Health check &amp; cache statistics.</td></tr>
        </tbody>
      </table>
    </section>
  </main>

  <footer>
    Cardview 2.0 · Open-source Apache-2.0 · <a href="/gallery">Interactive Gallery</a> · <a href="/api/health">Health</a>
  </footer>

  <div class="toast" id="toast">Copied to clipboard!</div>
  <script>
    const toast = document.getElementById('toast');
    let timer;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.copy-btn');
      if (!btn) return;
      navigator.clipboard.writeText(btn.dataset.copy).then(() => {
        toast.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(() => toast.classList.remove('show'), 1400);
      });
    });
  </script>
</body>
</html>`;
}
