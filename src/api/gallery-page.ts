import type { AvailabilityStatus, ProfileConfig } from '../types/index.js';
import { listThemes } from '../themes/index.js';
import { listLayouts } from '../layouts/index.js';
import { listAnimations } from '../animations/presets.js';
import { renderCard } from '../renderer/svg-renderer.js';
import { buildCardUrl, exportMarkdownSnippet } from '../export/exporters.js';
import { escapeXml } from '../security/escape.js';

const DEFAULT_PROFILE: ProfileConfig = {
  name: 'Aswin Sparky',
  username: 'Aswin-Sparky',
  description:
    'Full-stack developer, cross-platform software engineer, and AI/LLM enthusiast. Building modern web apps, desktop and mobile software, developer tools, and custom AI models.',
  avatar: 'https://avatars.githubusercontent.com/u/113657908?v=4',
  jobTitle: 'Full-Stack & Cross-Platform Developer',
  company: 'Independent Developer',
  location: 'Kerala, India',
  skills: [
    'TypeScript',
    'React',
    'Next.js',
    'Node.js',
    'Python',
    'Kotlin',
    'Swift',
    'AI / LLMs',
    'Ollama',
    'Docker',
    'WebGPU',
    'Cloudflare',
  ],
};

const AVAILABILITY_POOL: AvailabilityStatus[] = ['available', 'open', 'busy', 'offline'];

export function renderGalleryPage(
  origin: string,
  overrides: Partial<ProfileConfig> = {},
  avatarDataUri?: string
): string {
  const baseProfile: ProfileConfig = {
    ...DEFAULT_PROFILE,
    ...overrides,
    skills:
      overrides.skills && overrides.skills.length > 0
        ? overrides.skills.slice(0, 12)
        : DEFAULT_PROFILE.skills,
  };

  const themes = listThemes();
  const layouts = listLayouts();
  const animations = listAnimations().filter((a) => a.id !== 'none');
  const categories = ['all', 'minimal', 'modern-ui', 'futuristic', 'gradient', 'nature', 'developer', 'premium'];

  const themeCards = themes.map((theme, i) => {
    const availability = baseProfile.availability ?? AVAILABILITY_POOL[i % AVAILABILITY_POOL.length];
    const config = {
      profile: { ...baseProfile, availability },
      design: { theme: theme.id, layout: 'classic', embedFonts: false },
    };
    const rendered = renderCard({
      profile: { ...baseProfile, avatarDataUri, availability },
      design: { theme: theme.id, layout: 'classic', embedFonts: false },
    });
    return {
      theme,
      availability,
      url: buildCardUrl(origin, config),
      md: exportMarkdownSnippet(origin, config),
      svg: rendered.svg,
    };
  });

  const layoutCards = layouts.map((layout, i) => {
    const availability = baseProfile.availability ?? AVAILABILITY_POOL[(i + 1) % AVAILABILITY_POOL.length];
    const themeId = i % 2 === 0 ? 'liquid-glass' : 'github-dark';
    const config = {
      profile: { ...baseProfile, availability },
      design: { theme: themeId, layout: layout.id, embedFonts: false },
    };
    const rendered = renderCard({
      profile: { ...baseProfile, avatarDataUri, availability },
      design: { theme: themeId, layout: layout.id, embedFonts: false },
    });
    return {
      layout,
      themeId,
      availability,
      url: buildCardUrl(origin, config),
      md: exportMarkdownSnippet(origin, config),
      svg: rendered.svg,
    };
  });

  const animationCards = animations.map((anim, i) => {
    const availability = baseProfile.availability ?? AVAILABILITY_POOL[(i + 2) % AVAILABILITY_POOL.length];
    const config = {
      profile: { ...baseProfile, availability },
      design: { theme: 'aurora', layout: 'modern-developer', animation: { preset: anim.id }, embedFonts: false },
    };
    const rendered = renderCard({
      profile: { ...baseProfile, avatarDataUri, availability },
      design: { theme: 'aurora', layout: 'modern-developer', animation: { preset: anim.id }, embedFonts: false },
    });
    return {
      anim,
      url: buildCardUrl(origin, config),
      md: exportMarkdownSnippet(origin, config),
      svg: rendered.svg,
    };
  });

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Cardview 2.0 Gallery — ${escapeXml(baseProfile.name)}</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #09090d;
      --panel: #12121a;
      --border: #252534;
      --text: #f4f4f8;
      --muted: #9898b0;
      --accent: #60a5fa;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    a { color: var(--accent); text-decoration: none; }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(9,9,13,0.9);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
      padding: 14px 24px;
    }
    .header-inner {
      max-width: 1520px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    h1 { margin: 0; font-size: 18px; letter-spacing: -0.02em; }
    .sub { font-size: 12.5px; color: var(--muted); }
    .controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    input[type="search"] {
      background: var(--panel);
      border: 1px solid var(--border);
      color: var(--text);
      padding: 7px 12px;
      border-radius: 999px;
      font-size: 13px;
      width: 210px;
    }
    .pill {
      background: var(--panel);
      border: 1px solid var(--border);
      color: var(--muted);
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 12px;
      cursor: pointer;
    }
    .pill:hover, .pill.active { background: #1d4ed8; border-color: #3b82f6; color: #fff; }
    .docs-link {
      background: #1a1a28;
      border: 1px solid var(--border);
      color: var(--text);
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
    }
    main { max-width: 1520px; margin: 0 auto; padding: 24px 24px 80px; }
    section { margin-bottom: 48px; }
    h2 { font-size: 18px; margin: 0 0 16px; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(460px, 1fr)); gap: 20px; }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .preview {
      display: flex;
      align-items: center;
      justify-content: center;
      background: repeating-conic-gradient(#14141d 0% 25%, #101018 0% 50%) 50% / 16px 16px;
      border-radius: 12px;
      padding: 10px;
      overflow: hidden;
    }
    .preview svg { width: 100%; height: auto; max-height: 360px; display: block; }
    .meta { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
    .meta strong { font-size: 14px; }
    .tag {
      font-size: 11px;
      color: var(--accent);
      background: rgba(96,165,250,0.12);
      border: 1px solid rgba(96,165,250,0.28);
      padding: 2px 8px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .desc { font-size: 12px; color: var(--muted); margin: 0; }
    .actions { display: flex; gap: 8px; }
    button.copy {
      flex: 1;
      background: #1a1a26;
      border: 1px solid var(--border);
      color: var(--text);
      padding: 6px 10px;
      border-radius: 8px;
      font-size: 12px;
      cursor: pointer;
    }
    button.copy:hover { border-color: var(--accent); color: var(--accent); }
    .hidden { display: none !important; }
    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #16a34a;
      color: #fff;
      padding: 10px 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      opacity: 0;
      transform: translateY(10px);
      transition: .2s;
      pointer-events: none;
    }
    .toast.show { opacity: 1; transform: translateY(0); }
    @media (max-width: 540px) { .grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <div>
        <h1>Cardview 2.0 — Interactive Gallery</h1>
        <div class="sub">${themes.length} Themes · ${layouts.length} Layouts · ${animations.length} Animations · Showing: <strong>${escapeXml(baseProfile.name)}</strong></div>
      </div>
      <div class="controls">
        <a class="docs-link" href="/">← Docs</a>
        <input id="search" type="search" placeholder="Search themes, layouts..." />
        ${categories.map((c, i) => `<button class="pill${i === 0 ? ' active' : ''}" data-cat="${c}">${c}</button>`).join('')}
      </div>
    </div>
  </header>

  <main>
    <section id="themes-sec">
      <h2>All ${themes.length} Themes (Classic Layout)</h2>
      <div class="grid">
        ${themeCards
          .map(
            (tc) => `<article class="card item" data-cat="${tc.theme.category}" data-q="${escapeXml(`${tc.theme.id} ${tc.theme.name} ${tc.theme.category} ${tc.theme.description}`.toLowerCase())}">
              <div class="preview">${tc.svg}</div>
              <div class="meta">
                <div>
                  <strong>${escapeXml(tc.theme.name)}</strong>
                  <div class="sub"><code>${escapeXml(tc.theme.id)}</code> · status: <code>${escapeXml(String(tc.availability))}</code></div>
                </div>
                <span class="tag">${escapeXml(tc.theme.category)}</span>
              </div>
              <p class="desc">${escapeXml(tc.theme.description)}</p>
              <div class="actions">
                <button class="copy" data-copy="${escapeXml(tc.url)}">Copy URL</button>
                <button class="copy" data-copy="${escapeXml(tc.md)}">Copy Markdown</button>
              </div>
            </article>`
          )
          .join('')}
      </div>
    </section>

    <section id="layouts-sec">
      <h2>All ${layouts.length} Layouts</h2>
      <div class="grid">
        ${layoutCards
          .map(
            (lc) => `<article class="card item" data-cat="layout" data-q="${escapeXml(`${lc.layout.id} ${lc.layout.name} ${lc.layout.category} ${lc.layout.description}`.toLowerCase())}">
              <div class="preview">${lc.svg}</div>
              <div class="meta">
                <div>
                  <strong>${escapeXml(lc.layout.name)}</strong>
                  <div class="sub"><code>${escapeXml(lc.layout.id)}</code> · ${lc.layout.defaultWidth}×${lc.layout.defaultHeight} · theme: <code>${lc.themeId}</code></div>
                </div>
                <span class="tag">${escapeXml(lc.layout.category)}</span>
              </div>
              <p class="desc">${escapeXml(lc.layout.description)}</p>
              <div class="actions">
                <button class="copy" data-copy="${escapeXml(lc.url)}">Copy URL</button>
                <button class="copy" data-copy="${escapeXml(lc.md)}">Copy Markdown</button>
              </div>
            </article>`
          )
          .join('')}
      </div>
    </section>

    <section id="animations-sec">
      <h2>All ${animations.length} Animations (Aurora · Modern Developer)</h2>
      <div class="grid">
        ${animationCards
          .map(
            (ac) => `<article class="card item" data-cat="animation" data-q="${escapeXml(`${ac.anim.id} ${ac.anim.name} ${ac.anim.category} ${ac.anim.description}`.toLowerCase())}">
              <div class="preview">${ac.svg}</div>
              <div class="meta">
                <div>
                  <strong>${escapeXml(ac.anim.name)}</strong>
                  <div class="sub"><code>${escapeXml(ac.anim.id)}</code> · GitHub support: <code>${ac.anim.githubSupport}</code></div>
                </div>
                <span class="tag">${escapeXml(ac.anim.category)}</span>
              </div>
              <p class="desc">${escapeXml(ac.anim.description)}</p>
              <div class="actions">
                <button class="copy" data-copy="${escapeXml(ac.url)}">Copy URL</button>
                <button class="copy" data-copy="${escapeXml(ac.md)}">Copy Markdown</button>
              </div>
            </article>`
          )
          .join('')}
      </div>
    </section>
  </main>

  <div class="toast" id="toast">Copied to clipboard!</div>
  <script>
    const toast = document.getElementById('toast');
    let timer;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button.copy');
      if (!btn) return;
      navigator.clipboard.writeText(btn.dataset.copy).then(() => {
        toast.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(() => toast.classList.remove('show'), 1400);
      });
    });
    const search = document.getElementById('search');
    const pills = document.querySelectorAll('.pill');
    let activeCat = 'all';
    function applyFilter() {
      const q = search.value.trim().toLowerCase();
      document.querySelectorAll('.item').forEach((el) => {
        const cat = el.dataset.cat;
        const matchQ = !q || el.dataset.q.includes(q);
        const matchCat = activeCat === 'all' || cat === activeCat;
        el.classList.toggle('hidden', !(matchQ && matchCat));
      });
    }
    search.addEventListener('input', applyFilter);
    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeCat = pill.dataset.cat;
        applyFilter();
      });
    });
  </script>
</body>
</html>`;
}
