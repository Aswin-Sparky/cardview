import type { BackgroundConfig, BackgroundLayerConfig, ThemeDefinition } from '../types/index.js';
import { clampNumber, sanitizeColor } from '../security/escape.js';
import { getPatternDef } from './patterns.js';

export interface RenderedBackground {
  defs: string[];
  markup: string;
}

function renderLinearGradient(
  id: string,
  colors: string[],
  angle: number,
  animated: boolean
): string {
  const rad = ((angle - 90) * Math.PI) / 180;
  const x1 = (50 + Math.cos(rad + Math.PI) * 50).toFixed(1);
  const y1 = (50 + Math.sin(rad + Math.PI) * 50).toFixed(1);
  const x2 = (50 + Math.cos(rad) * 50).toFixed(1);
  const y2 = (50 + Math.sin(rad) * 50).toFixed(1);

  const stops = colors
    .map((color, i) => {
      const offset = colors.length === 1 ? 0 : Math.round((i / (colors.length - 1)) * 100);
      if (animated && colors.length >= 2) {
        const rotated = [...colors.slice(i), ...colors.slice(0, i), colors[i] ?? color];
        return `<stop offset="${offset}%" stop-color="${color}"><animate attributeName="stop-color" values="${rotated.join(';')}" dur="12s" repeatCount="indefinite"/></stop>`;
      }
      return `<stop offset="${offset}%" stop-color="${color}"/>`;
    })
    .join('');

  return `<linearGradient id="${id}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">${stops}</linearGradient>`;
}

function renderBackgroundLayer(
  layer: BackgroundLayerConfig,
  index: number,
  width: number,
  height: number,
  idPrefix: string,
  theme: ThemeDefinition,
  defs: string[]
): string {
  const opacity = clampNumber(layer.opacity ?? 1, 0, 1, 1);
  const opAttr = opacity < 1 ? ` opacity="${Number(opacity.toFixed(3))}"` : '';
  const consumesPosition =
    layer.type === 'glow' || layer.type === 'orbits' || layer.type === 'radial-gradient';
  const transformParts: string[] = [];
  if (!consumesPosition && (layer.x || layer.y)) {
    transformParts.push(`translate(${layer.x ?? 0} ${layer.y ?? 0})`);
  }
  if (layer.rotation) {
    transformParts.push(`rotate(${layer.rotation} ${width / 2} ${height / 2})`);
  }
  if (layer.scale && layer.scale !== 1) {
    const s = clampNumber(layer.scale, 0.1, 5, 1);
    transformParts.push(`translate(${width / 2} ${height / 2}) scale(${s}) translate(${-width / 2} ${-height / 2})`);
  }
  const transformAttr = transformParts.length > 0 ? ` transform="${transformParts.join(' ')}"` : '';
  const blendAttr =
    layer.blendMode && layer.blendMode !== 'normal'
      ? ` style="mix-blend-mode:${layer.blendMode}"`
      : '';
  const layerId = `${idPrefix}-bg-${index}`;

  switch (layer.type) {
    case 'solid': {
      const color = sanitizeColor(layer.color, theme.palette.background);
      return `<rect width="${width}" height="${height}" fill="${color}"${opAttr}${transformAttr}/>`;
    }

    case 'linear-gradient':
    case 'animated-gradient': {
      const rawColors =
        layer.colors && layer.colors.length >= 2
          ? layer.colors
          : [theme.palette.background, theme.palette.backgroundAlt];
      const colors = rawColors.map((c, i) =>
        sanitizeColor(c, i === 0 ? theme.palette.background : theme.palette.backgroundAlt)
      );
      const animated = layer.type === 'animated-gradient' || Boolean(layer.animated);
      defs.push(renderLinearGradient(layerId, colors, layer.angle ?? 135, animated));
      return `<rect width="${width}" height="${height}" fill="url(#${layerId})"${opAttr}${transformAttr}${blendAttr}/>`;
    }

    case 'radial-gradient': {
      const c0 = sanitizeColor(layer.colors?.[0] ?? layer.color, theme.palette.accent);
      const c1 = sanitizeColor(layer.colors?.[1], theme.palette.background);
      const cx = layer.x ?? 78;
      const cy = layer.y ?? 20;
      const r = clampNumber(layer.size ?? 70, 10, 150, 70);
      defs.push(
        `<radialGradient id="${layerId}" cx="${cx}%" cy="${cy}%" r="${r}%">
          <stop offset="0%" stop-color="${c0}" stop-opacity="${opacity}"/>
          <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
        </radialGradient>`
      );
      return `<rect width="${width}" height="${height}" fill="url(#${layerId})"${transformAttr}${blendAttr}/>`;
    }

    case 'mesh-gradient': {
      const colors = (
        layer.colors && layer.colors.length >= 2
          ? layer.colors
          : [theme.palette.accent, theme.palette.secondaryAccent, theme.palette.backgroundAlt]
      ).map((c) => sanitizeColor(c, theme.palette.accent));
      const blobs = [
        { cx: 18, cy: 20, r: 58, color: colors[0] ?? theme.palette.accent },
        { cx: 82, cy: 18, r: 52, color: colors[1] ?? theme.palette.secondaryAccent },
        { cx: 68, cy: 86, r: 56, color: colors[2] ?? colors[0] ?? theme.palette.accent },
        { cx: 22, cy: 84, r: 44, color: colors[3] ?? colors[1] ?? theme.palette.secondaryAccent },
      ];
      const parts: string[] = [];
      blobs.forEach((blob, bi) => {
        const bid = `${layerId}-m${bi}`;
        defs.push(
          `<radialGradient id="${bid}" cx="${blob.cx}%" cy="${blob.cy}%" r="${blob.r}%">
            <stop offset="0%" stop-color="${blob.color}" stop-opacity="${Number((opacity * 0.55).toFixed(3))}"/>
            <stop offset="100%" stop-color="${blob.color}" stop-opacity="0"/>
          </radialGradient>`
        );
        parts.push(`<rect width="${width}" height="${height}" fill="url(#${bid})"/>`);
      });
      return `<g${transformAttr}${blendAttr}>${parts.join('')}</g>`;
    }

    case 'pattern': {
      const def = getPatternDef(layer.pattern ?? 'grid');
      if (!def) return '';
      const color = sanitizeColor(layer.color, theme.palette.border);
      const scale = clampNumber(layer.scale ?? 1, 0.25, 4, 1);
      const patTransform = scale !== 1 ? ` patternTransform="scale(${scale})"` : '';
      defs.push(
        `<pattern id="${layerId}" width="${def.width}" height="${def.height}" patternUnits="userSpaceOnUse"${patTransform}>${def.render(color, opacity)}</pattern>`
      );
      return `<rect width="${width}" height="${height}" fill="url(#${layerId})"${transformAttr}${blendAttr}/>`;
    }

    case 'grid': {
      const spacing = clampNumber(layer.spacing ?? 32, 8, 120, 32);
      const color = sanitizeColor(layer.color, theme.palette.border);
      defs.push(
        `<pattern id="${layerId}" width="${spacing}" height="${spacing}" patternUnits="userSpaceOnUse"><path d="M${spacing} 0H0v${spacing}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="1"/></pattern>`
      );
      return `<rect width="${width}" height="${height}" fill="url(#${layerId})"${transformAttr}${blendAttr}/>`;
    }

    case 'dots': {
      const spacing = clampNumber(layer.spacing ?? 20, 6, 80, 20);
      const r = clampNumber(layer.size ?? 1.2, 0.5, 6, 1.2);
      const color = sanitizeColor(layer.color, theme.palette.border);
      defs.push(
        `<pattern id="${layerId}" width="${spacing}" height="${spacing}" patternUnits="userSpaceOnUse"><circle cx="${spacing / 2}" cy="${spacing / 2}" r="${r}" fill="${color}" fill-opacity="${opacity}"/></pattern>`
      );
      return `<rect width="${width}" height="${height}" fill="url(#${layerId})"${transformAttr}${blendAttr}/>`;
    }

    case 'noise': {
      defs.push(
        `<filter id="${layerId}" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>`
      );
      return `<rect width="${width}" height="${height}" filter="url(#${layerId})" opacity="${Number((opacity * 0.12).toFixed(3))}"/>`;
    }

    case 'glow': {
      const color = sanitizeColor(layer.color, theme.palette.accent);
      const cx = layer.x ?? Math.round(width * 0.8);
      const cy = layer.y ?? Math.round(height * 0.22);
      const r = clampNumber(layer.size ?? Math.round(Math.max(width, height) * 0.42), 30, 800, 260);
      defs.push(
        `<radialGradient id="${layerId}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${color}" stop-opacity="${Number((opacity * 0.65).toFixed(3))}"/>
          <stop offset="60%" stop-color="${color}" stop-opacity="${Number((opacity * 0.16).toFixed(3))}"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
        </radialGradient>`
      );
      return `<circle class="cv-bg-glow" cx="${cx}" cy="${cy}" r="${r}" fill="url(#${layerId})"${transformAttr}${blendAttr}/>`;
    }

    case 'orbits': {
      const color = sanitizeColor(layer.color, theme.palette.accent);
      const cx = layer.x ?? Math.round(width * 0.82);
      const cy = layer.y ?? Math.round(height * 0.5);
      const baseR = clampNumber(layer.size ?? Math.round(height * 0.34), 24, 400, 110);
      return `<g class="cv-bg-orbit" fill="none" stroke="${color}"${opAttr}${transformAttr}${blendAttr}>
        <circle cx="${cx}" cy="${cy}" r="${baseR}" stroke-opacity="0.28" stroke-width="1"/>
        <circle cx="${cx}" cy="${cy}" r="${Math.round(baseR * 1.48)}" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="4 6"/>
        <circle cx="${cx}" cy="${cy}" r="${Math.round(baseR * 1.98)}" stroke-opacity="0.1" stroke-width="1"/>
        <circle cx="${cx + baseR}" cy="${cy}" r="3.5" fill="${color}" stroke="none" opacity="0.8"/>
        <circle cx="${cx - Math.round(baseR * 1.05)}" cy="${cy - Math.round(baseR * 1.05)}" r="2.5" fill="${color}" stroke="none" opacity="0.55"/>
      </g>`;
    }

    case 'waves': {
      const c1 = sanitizeColor(layer.colors?.[0] ?? layer.color, theme.palette.accent);
      const c2 = sanitizeColor(layer.colors?.[1], theme.palette.secondaryAccent);
      const h = height;
      const w = width;
      return `<g class="cv-bg-waves"${opAttr}${transformAttr}${blendAttr}>
        <path d="M0 ${Math.round(h * 0.72)} C ${Math.round(w * 0.25)} ${Math.round(h * 0.58)}, ${Math.round(w * 0.5)} ${Math.round(h * 0.88)}, ${Math.round(w * 0.75)} ${Math.round(h * 0.72)} C ${Math.round(w * 0.88)} ${Math.round(h * 0.64)}, ${Math.round(w * 0.95)} ${Math.round(h * 0.74)}, ${w} ${Math.round(h * 0.68)} L ${w} ${h} L 0 ${h} Z" fill="${c1}" fill-opacity="0.22"/>
        <path d="M0 ${Math.round(h * 0.82)} C ${Math.round(w * 0.3)} ${Math.round(h * 0.92)}, ${Math.round(w * 0.55)} ${Math.round(h * 0.68)}, ${w} ${Math.round(h * 0.84)} L ${w} ${h} L 0 ${h} Z" fill="${c2}" fill-opacity="0.28"/>
      </g>`;
    }

    case 'mountains': {
      const c1 = sanitizeColor(layer.colors?.[0] ?? layer.color, theme.palette.surface);
      const c2 = sanitizeColor(layer.colors?.[1], theme.palette.accent);
      const w = width;
      const h = height;
      return `<g${opAttr}${transformAttr}>
        <polygon points="0,${h} ${Math.round(w * 0.18)},${Math.round(h * 0.56)} ${Math.round(w * 0.38)},${Math.round(h * 0.76)} ${Math.round(w * 0.62)},${Math.round(h * 0.44)} ${Math.round(w * 0.84)},${Math.round(h * 0.68)} ${w},${Math.round(h * 0.5)} ${w},${h}" fill="${c2}" fill-opacity="0.16"/>
        <polygon points="0,${h} ${Math.round(w * 0.12)},${Math.round(h * 0.72)} ${Math.round(w * 0.3)},${Math.round(h * 0.6)} ${Math.round(w * 0.52)},${Math.round(h * 0.82)} ${Math.round(w * 0.74)},${Math.round(h * 0.58)} ${w},${Math.round(h * 0.76)} ${w},${h}" fill="${c1}" fill-opacity="0.34"/>
      </g>`;
    }

    case 'aurora': {
      const c1 = sanitizeColor(layer.colors?.[0], theme.palette.accent);
      const c2 = sanitizeColor(layer.colors?.[1], theme.palette.secondaryAccent);
      const c3 = sanitizeColor(layer.colors?.[2] ?? c1, theme.palette.accent);
      const w = width;
      const h = height;
      defs.push(
        `<linearGradient id="${layerId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${c1}" stop-opacity="0"/>
          <stop offset="35%" stop-color="${c1}" stop-opacity="0.55"/>
          <stop offset="65%" stop-color="${c2}" stop-opacity="0.5"/>
          <stop offset="100%" stop-color="${c3}" stop-opacity="0"/>
        </linearGradient>
        <filter id="${layerId}-b" x="-15%" y="-25%" width="130%" height="150%">
          <feGaussianBlur stdDeviation="24"/>
        </filter>`
      );
      return `<g class="cv-bg-aurora"${opAttr} filter="url(#${layerId}-b)">
        <path d="M-20 ${Math.round(h * 0.25)} Q ${Math.round(w * 0.3)} ${Math.round(h * 0.02)} ${Math.round(w * 0.6)} ${Math.round(h * 0.32)} T ${w + 20} ${Math.round(h * 0.16)} L ${w + 20} ${Math.round(h * 0.54)} Q ${Math.round(w * 0.65)} ${Math.round(h * 0.68)} ${Math.round(w * 0.3)} ${Math.round(h * 0.36)} T -20 ${Math.round(h * 0.52)} Z" fill="url(#${layerId})"/>
      </g>`;
    }

    case 'horizon': {
      const color = sanitizeColor(layer.color, theme.palette.accent);
      const y0 = Math.round(height * 0.58);
      const lines: string[] = [];
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const y = Math.round(y0 + t * t * (height - y0));
        lines.push(`<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke-opacity="${(0.14 + t * 0.28).toFixed(2)}"/>`);
      }
      for (let i = -5; i <= 5; i++) {
        const xTop = Math.round(width / 2 + i * 26);
        const xBot = Math.round(width / 2 + i * 115);
        lines.push(`<line x1="${xTop}" y1="${y0}" x2="${xBot}" y2="${height}" stroke-opacity="0.22"/>`);
      }
      return `<g stroke="${color}" stroke-width="1"${opAttr}${transformAttr}>
        <line x1="0" y1="${y0}" x2="${width}" y2="${y0}" stroke-opacity="0.55" stroke-width="1.4"/>
        ${lines.join('')}
      </g>`;
    }

    case 'particles': {
      const color = sanitizeColor(layer.color, theme.palette.accent);
      // Deterministic pseudo-random constellation so renders are cacheable & reproducible
      const seeds = [
        [0.08, 0.16, 1.8], [0.16, 0.78, 1.2], [0.24, 0.28, 1.0], [0.36, 0.86, 1.5],
        [0.44, 0.14, 1.2], [0.58, 0.76, 1.6], [0.68, 0.22, 2.0], [0.76, 0.64, 1.1],
        [0.86, 0.18, 1.6], [0.92, 0.74, 1.8], [0.81, 0.42, 1.3], [0.63, 0.48, 0.9],
      ];
      const dots = seeds
        .map(
          ([px = 0.5, py = 0.5, r = 1.2], i) =>
            `<circle cx="${Math.round(px * width)}" cy="${Math.round(py * height)}" r="${r}" opacity="${(0.28 + (i % 4) * 0.18).toFixed(2)}"/>`
        )
        .join('');
      return `<g class="cv-bg-particles" fill="${color}"${opAttr}${transformAttr}>${dots}</g>`;
    }

    default:
      return '';
  }
}

export function renderBackground(
  theme: ThemeDefinition,
  override: BackgroundConfig | undefined,
  width: number,
  height: number,
  idPrefix: string,
  colorOverrides?: { background?: string; pattern?: string; accent?: string }
): RenderedBackground {
  const defs: string[] = [];
  const baseLayers: BackgroundLayerConfig[] = [];

  if (override?.layers && override.layers.length > 0) {
    baseLayers.push(...override.layers);
  } else {
    baseLayers.push(...theme.backgroundLayers);
  }

  // Apply explicit background color override cleanly on top of base solid/gradient
  if (override?.color || colorOverrides?.background) {
    const bgColor = sanitizeColor(override?.color ?? colorOverrides?.background, theme.palette.background);
    if (override?.type === 'linear-gradient' || override?.type === 'animated-gradient') {
      baseLayers.length = 0;
      baseLayers.push({
        type: override.type,
        colors: override.colors ?? [bgColor, theme.palette.backgroundAlt],
        angle: override.angle ?? 135,
        animated: override.animated,
      });
    } else if (override?.type === 'mesh-gradient') {
      baseLayers.length = 0;
      baseLayers.push({ type: 'solid', color: bgColor });
      baseLayers.push({
        type: 'mesh-gradient',
        colors: override.colors ?? [theme.palette.accent, theme.palette.secondaryAccent],
        opacity: 0.9,
      });
    } else {
      const idx = baseLayers.findIndex(
        (l) => l.type === 'solid' || l.type === 'linear-gradient' || l.type === 'animated-gradient'
      );
      if (idx >= 0) {
        baseLayers[idx] = { type: 'solid', color: bgColor };
      } else {
        baseLayers.unshift({ type: 'solid', color: bgColor });
      }
    }
  } else if (override?.type) {
    baseLayers.length = 0;
    baseLayers.push({
      type: override.type,
      color: override.color,
      colors: override.colors,
      pattern: override.pattern,
      opacity: override.patternOpacity ?? 0.35,
      angle: override.angle ?? 135,
      animated: override.animated,
    });
    if (override.type !== 'solid' && override.type !== 'linear-gradient' && override.type !== 'animated-gradient') {
      baseLayers.unshift({ type: 'solid', color: theme.palette.background });
    }
  }

  // Add explicit pattern overlay (also supports v1 legacy query params!)
  if (override?.pattern) {
    baseLayers.push({
      type: 'pattern',
      pattern: override.pattern,
      color: sanitizeColor(
        override.patternColor ?? colorOverrides?.pattern,
        theme.isDark ? '#ffffff' : '#000000'
      ),
      opacity: clampNumber(override.patternOpacity ?? (theme.isDark ? 0.08 : 0.09), 0, 1, 0.08),
    });
  }

  const markup = baseLayers
    .map((layer, index) => renderBackgroundLayer(layer, index, width, height, idPrefix, theme, defs))
    .filter(Boolean)
    .join('');

  return { defs, markup };
}
