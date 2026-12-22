export interface PatternDef {
  id: string;
  name: string;
  width: number;
  height: number;
  aliases?: string[];
  render: (color: string, opacity: number) => string;
}

const PATTERN_LIST: PatternDef[] = [
  // --- 15 Legacy Hero Patterns (pure native SVG <pattern>!) ---
  {
    id: 'plus',
    name: 'Plus',
    width: 40,
    height: 40,
    render: (c, o) =>
      `<path d="M18 10h4v8h8v4h-8v8h-4v-8h-8v-4h8v-8z" fill="${c}" fill-opacity="${o}"/>`,
  },
  {
    id: 'topography',
    name: 'Topography',
    width: 120,
    height: 120,
    render: (c, o) =>
      `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.2">
        <path d="M0 30c20-18 40 18 60 0s40-18 60 0"/>
        <path d="M0 60c25-22 35 22 60 0s35-22 60 0"/>
        <path d="M0 90c20 18 40-18 60 0s40 18 60 0"/>
        <ellipse cx="30" cy="45" rx="18" ry="10"/>
        <ellipse cx="90" cy="78" rx="20" ry="11"/>
      </g>`,
  },
  {
    id: 'texture',
    name: 'Texture',
    width: 24,
    height: 24,
    render: (c, o) =>
      `<path d="M0 24L24 0h-3L0 21v3zm24-6L18 24h3l3-3v-3zM0 6l6-6H3L0 3v3z" fill="${c}" fill-opacity="${o}"/>`,
  },
  {
    id: 'hideout',
    name: 'Hideout',
    width: 40,
    height: 40,
    render: (c, o) =>
      `<g fill="${c}" fill-opacity="${o}">
        <path d="M0 20h10v2H0zM30 20h10v2H30zM15 0h10v2H15zM15 38h10v2H15z"/>
        <circle cx="20" cy="21" r="2.5"/>
      </g>`,
  },
  {
    id: 'fallingTriangles',
    name: 'Falling Triangles',
    width: 36,
    height: 36,
    aliases: ['falling-triangles', 'fallingtriangles'],
    render: (c, o) =>
      `<g fill="${c}" fill-opacity="${o}">
        <polygon points="6,4 14,4 10,12"/>
        <polygon points="24,14 32,14 28,22"/>
        <polygon points="10,24 18,24 14,32"/>
      </g>`,
  },
  {
    id: 'iLikeFood',
    name: 'I Like Food',
    width: 44,
    height: 44,
    aliases: ['i-like-food', 'ilikefood'],
    render: (c, o) =>
      `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.3">
        <circle cx="11" cy="11" r="5"/>
        <circle cx="33" cy="31" r="4"/>
        <path d="M28 10h8M32 6v8M7 33l6-6m-6 0 6 6"/>
      </g>`,
  },
  {
    id: 'fourPointStars',
    name: 'Four Point Stars',
    width: 32,
    height: 32,
    aliases: ['four-point-stars', 'fourpointstars', 'stars'],
    render: (c, o) =>
      `<path d="M16 4l2.2 9.8L28 16l-9.8 2.2L16 28l-2.2-9.8L4 16l9.8-2.2L16 4z" fill="${c}" fill-opacity="${o}"/>`,
  },
  {
    id: 'brickWall',
    name: 'Brick Wall',
    width: 42,
    height: 28,
    aliases: ['brick-wall', 'brickwall'],
    render: (c, o) =>
      `<path d="M0 0h42v14H0V0zm1 1v12h19V1H1zm21 0v12h19V1H22zM0 14h42v14H0V14zm-10 1v12h20V15H-10zm22 0v12h20V15H12zm22 0v12h20V15H34z" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1"/>`,
  },
  {
    id: 'wiggle',
    name: 'Wiggle',
    width: 48,
    height: 24,
    render: (c, o) =>
      `<path d="M0 12c6-8 12 8 18 0s12-8 18 0 12 8 12 0" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.6"/>`,
  },
  {
    id: 'bubbles',
    name: 'Bubbles',
    width: 48,
    height: 48,
    render: (c, o) =>
      `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.2">
        <circle cx="12" cy="12" r="7"/>
        <circle cx="36" cy="18" r="4"/>
        <circle cx="24" cy="36" r="6"/>
        <circle cx="40" cy="40" r="2.5"/>
      </g>`,
  },
  {
    id: 'floatingCogs',
    name: 'Floating Cogs',
    width: 56,
    height: 56,
    aliases: ['floating-cogs', 'floatingcogs'],
    render: (c, o) =>
      `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.4">
        <circle cx="16" cy="16" r="7"/>
        <circle cx="16" cy="16" r="2.5"/>
        <path d="M16 6v3M16 23v3M6 16h3M23 16h3"/>
        <circle cx="42" cy="40" r="6"/>
        <circle cx="42" cy="40" r="2"/>
        <path d="M42 31v3M42 46v3M33 40h3M48 40h3"/>
      </g>`,
  },
  {
    id: 'leaf',
    name: 'Leaf',
    width: 48,
    height: 48,
    render: (c, o) =>
      `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.2">
        <path d="M10 22c0-8 8-14 14-14 0 8-6 14-14 14zm0 0l14-14"/>
        <path d="M38 40c0-7-7-12-12-12 0 7 5 12 12 12zm0 0l-12-12"/>
      </g>`,
  },
  {
    id: 'rain',
    name: 'Rain',
    width: 24,
    height: 32,
    render: (c, o) =>
      `<g stroke="${c}" stroke-opacity="${o}" stroke-width="1.4" stroke-linecap="round">
        <line x1="6" y1="2" x2="6" y2="12"/>
        <line x1="18" y1="14" x2="18" y2="26"/>
      </g>`,
  },
  {
    id: 'polkaDots',
    name: 'Polka Dots',
    width: 24,
    height: 24,
    aliases: ['polkadots', 'polka-dots'],
    render: (c, o) =>
      `<g fill="${c}" fill-opacity="${o}">
        <circle cx="6" cy="6" r="2"/>
        <circle cx="18" cy="18" r="2"/>
      </g>`,
  },
  {
    id: 'ticTacToe',
    name: 'Tic Tac Toe',
    width: 48,
    height: 48,
    aliases: ['tic-tac-toe', 'tictactoe'],
    render: (c, o) =>
      `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.4" stroke-linecap="round">
        <path d="M8 8l8 8m0-8l-8 8"/>
        <circle cx="36" cy="12" r="4.5"/>
        <circle cx="12" cy="36" r="4.5"/>
        <path d="M32 32l8 8m0-8l-8 8"/>
      </g>`,
  },

  // --- Modern Cardview 2.0 Patterns ---
  {
    id: 'grid',
    name: 'Grid',
    width: 32,
    height: 32,
    render: (c, o) =>
      `<path d="M32 0H0v32" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1"/>`,
  },
  {
    id: 'dotGrid',
    name: 'Dot Grid',
    width: 20,
    height: 20,
    aliases: ['dot-grid', 'dots'],
    render: (c, o) => `<circle cx="2" cy="2" r="1.25" fill="${c}" fill-opacity="${o}"/>`,
  },
  {
    id: 'diagonalLines',
    name: 'Diagonal Lines',
    width: 16,
    height: 16,
    aliases: ['diagonal-lines', 'stripes'],
    render: (c, o) =>
      `<path d="M-4,4 l8,-8 M0,16 l16,-16 M12,20 l8,-8" stroke="${c}" stroke-opacity="${o}" stroke-width="1"/>`,
  },
  {
    id: 'hexGrid',
    name: 'Hex Grid',
    width: 48,
    height: 41.57,
    aliases: ['hex-grid', 'hexagon', 'hex'],
    render: (c, o) =>
      `<path d="M24 0l12 6.93v13.86L24 27.71 12 20.79V6.93L24 0zM0 20.79l12 6.92v13.86M48 20.79l-12 6.92v13.86" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1"/>`,
  },
  {
    id: 'crosshair',
    name: 'Crosshair',
    width: 36,
    height: 36,
    render: (c, o) =>
      `<path d="M18 14v8M14 18h8" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.1" stroke-linecap="round"/>`,
  },
  {
    id: 'circuit',
    name: 'Circuit Board',
    width: 64,
    height: 64,
    render: (c, o) =>
      `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.2">
        <path d="M0 16h18l8 8h18M64 48H46l-8-8H16M32 0v14m0 36v14"/>
        <circle cx="44" cy="24" r="2.5"/>
        <circle cx="16" cy="40" r="2.5"/>
        <circle cx="32" cy="16" r="2"/>
        <circle cx="32" cy="48" r="2"/>
      </g>`,
  },
  {
    id: 'isometric',
    name: 'Isometric Cubes',
    width: 48,
    height: 55.42,
    render: (c, o) =>
      `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="0.9">
        <path d="M24 0l24 13.85v27.71L24 55.42 0 41.56V13.85L24 0z"/>
        <path d="M24 0v27.71m0 0L0 13.85m24 13.86L48 13.85"/>
      </g>`,
  },
  {
    id: 'waves',
    name: 'Waves',
    width: 60,
    height: 20,
    render: (c, o) =>
      `<path d="M0 10c15-10 15 10 30 0s15-10 30 0" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.2"/>`,
  },
  {
    id: 'concentric',
    name: 'Concentric Rings',
    width: 60,
    height: 60,
    render: (c, o) =>
      `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="0.9">
        <circle cx="30" cy="30" r="8"/>
        <circle cx="30" cy="30" r="16"/>
        <circle cx="30" cy="30" r="24"/>
      </g>`,
  },
  {
    id: 'chevron',
    name: 'Chevron',
    width: 32,
    height: 24,
    render: (c, o) =>
      `<path d="M0 18l16-12 16 12" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.2"/>`,
  },
  {
    id: 'starfield',
    name: 'Starfield',
    width: 80,
    height: 80,
    render: (c, o) =>
      `<g fill="${c}" fill-opacity="${o}">
        <circle cx="12" cy="14" r="1.2"/>
        <circle cx="48" cy="10" r="0.9"/>
        <circle cx="70" cy="28" r="1.5"/>
        <circle cx="24" cy="46" r="0.8"/>
        <circle cx="58" cy="62" r="1.1"/>
        <circle cx="14" cy="70" r="1.3"/>
        <circle cx="38" cy="32" r="0.7"/>
      </g>`,
  },
  {
    id: 'carbon',
    name: 'Carbon Weave',
    width: 16,
    height: 16,
    aliases: ['carbon-fiber', 'weave'],
    render: (c, o) =>
      `<g fill="${c}" fill-opacity="${o}">
        <rect x="0" y="0" width="8" height="4"/>
        <rect x="8" y="4" width="8" height="4"/>
        <rect x="0" y="8" width="8" height="4"/>
        <rect x="8" y="12" width="8" height="4"/>
      </g>`,
  },
  {
    id: 'matrix',
    name: 'Matrix Glyphs',
    width: 40,
    height: 60,
    render: (c, o) =>
      `<g fill="${c}" fill-opacity="${o}" font-family="monospace" font-size="9">
        <text x="4" y="12">1</text><text x="4" y="24">0</text><text x="4" y="36">1</text>
        <text x="20" y="20">0</text><text x="20" y="32">1</text><text x="20" y="48">0</text>
        <text x="32" y="10">1</text><text x="32" y="54">1</text>
      </g>`,
  },
  {
    id: 'blueprint',
    name: 'Blueprint',
    width: 64,
    height: 64,
    render: (c, o) =>
      `<g fill="none" stroke="${c}">
        <path d="M16 0v64M32 0v64M48 0v64M0 16h64M0 32h64M0 48h64" stroke-opacity="${(o * 0.4).toFixed(3)}" stroke-width="0.6"/>
        <path d="M64 0H0v64" stroke-opacity="${o}" stroke-width="1.1"/>
      </g>`,
  },
  {
    id: 'triangles',
    name: 'Geometric Triangles',
    width: 40,
    height: 40,
    render: (c, o) =>
      `<path d="M0 40L20 0l20 40H0z" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1"/>`,
  },
];

const patternMap = new Map<string, PatternDef>();
for (const def of PATTERN_LIST) {
  patternMap.set(def.id.toLowerCase(), def);
  for (const alias of def.aliases ?? []) {
    patternMap.set(alias.toLowerCase(), def);
  }
}

export function getPatternDef(name: string | undefined): PatternDef | undefined {
  if (!name) return undefined;
  return patternMap.get(name.trim().toLowerCase());
}

export function listPatterns(): Array<{ id: string; name: string; aliases: string[] }> {
  return PATTERN_LIST.map((p) => ({
    id: p.id,
    name: p.name,
    aliases: p.aliases ?? [],
  }));
}
