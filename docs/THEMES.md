# Themes Catalog (64 Themes)

Every theme defines a complete design system: palette, typography, border & radius, shadow, avatar shape, chrome style, background layers, and recommended animations.

Use `?theme=<id>` or query `GET /api/themes` (optionally filtered by `?category=`).

## Minimal (9)
`minimal-light`, `minimal-dark`, `pure-white`, `pure-black`, `monochrome`, `clean-developer`, `swiss-design`, `editorial`, `soft-neutral`

## Modern UI (9)
`liquid-glass` (alias `apple-liquid-glass`), `frosted-glass`, `glassmorphism` (alias `glass`), `neumorphism`, `soft-ui`, `modern-dashboard`, `material`, `fluent`, `minimal-bento` (alias `bento`)

## Futuristic (12)
`cyberpunk`, `neon-grid`, `cyber-grid`, `holographic`, `sci-fi`, `hud-interface` (alias `hud`), `digital-matrix` (alias `matrix`), `synthwave` (alias `outrun`), `vaporwave`, `retro-futurism`, `quantum`, `ai-interface` (alias `ai`)

## Gradient (9)
`aurora`, `sunset`, `ocean`, `midnight-gradient` (alias `midnight`), `purple-haze`, `cosmic-gradient` (alias `cosmic`), `mesh-gradient` (alias `mesh`), `iridescent`, `liquid-gradient`

## Nature (8)
`forest`, `ocean-waves`, `mountain`, `sakura`, `desert`, `northern-lights` (alias `borealis`), `botanical`, `earth-tones`

## Developer (9)
`terminal`, `vscode`, `github-dark` (alias `gh-dark`), `github-light` (alias `gh-light`), `ide-interface` (alias `one-dark`), `code-editor` (alias `tokyo-night`), `hacker-terminal`, `command-line` (alias `dracula`), `system-console`

## Premium (8)
`luxury-gold` (alias `black-gold`), `midnight-gold`, `platinum`, `premium-editorial`, `carbon-fiber` (alias `carbon`), `obsidian`, `titanium`, `royal-purple`

## Adding a Custom Theme

```ts
import { defineTheme, themeRegistry } from 'cardview';

themeRegistry.register(
  defineTheme({
    id: 'my-theme',
    name: 'My Theme',
    category: 'minimal',
    description: 'Custom brand card.',
    isDark: true,
    palette: {
      background: '#0a0a0c',
      backgroundAlt: '#141418',
      surface: '#18181f',
      surfaceBorder: '#2c2c38',
      text: '#fafafa',
      mutedText: '#a1a1aa',
      accent: '#38bdf8',
      secondaryAccent: '#818cf8',
      icon: '#e4e4e7',
      border: '#2c2c38',
      divider: '#27272a',
      badgeBg: 'rgba(56,189,248,0.12)',
      badgeText: '#7dd3fc',
      badgeBorder: 'rgba(56,189,248,0.35)',
      statBg: '#16161d',
      shadow: '#000000',
      glow: '#38bdf8',
    },
  })
);
```
