import type { AvailabilityStatus, AvatarShape, LayoutRenderContext } from '../types/index.js';
import { escapeXml, isSafeImageDataUri } from '../security/escape.js';

const STATUS_COLORS: Record<Exclude<AvailabilityStatus, 'none'>, string> = {
  available: '#22c55e',
  open: '#3b82f6',
  busy: '#f59e0b',
  offline: '#6b7280',
};

function hexagonPath(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function shapeElement(
  shape: AvatarShape,
  x: number,
  y: number,
  size: number,
  attrs: string
): string {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size / 2;
  switch (shape) {
    case 'circle':
      return `<circle cx="${cx}" cy="${cy}" r="${r}" ${attrs}/>`;
    case 'rounded':
      return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${Math.round(size * 0.18)}" ${attrs}/>`;
    case 'squircle':
      return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${Math.round(size * 0.3)}" ${attrs}/>`;
    case 'square':
      return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2" ${attrs}/>`;
    case 'hexagon':
      return `<polygon points="${hexagonPath(cx, cy, r)}" ${attrs}/>`;
  }
}

export interface RenderAvatarOptions {
  x: number;
  y: number;
  size?: number;
  className?: string;
}

export function renderAvatar(ctx: LayoutRenderContext, opts: RenderAvatarOptions): string {
  const size = opts.size ?? ctx.avatarSize;
  const { x, y } = opts;
  const { theme, profile, idPrefix, avatarShape } = ctx;
  const clipId = `${idPrefix}-av-clip-${Math.round(x)}-${Math.round(y)}`;
  const gradId = `${idPrefix}-av-grad`;

  ctx.defs.push(`<clipPath id="${clipId}">${shapeElement(avatarShape, x, y, size, '')}</clipPath>`);

  const hasSafeImage = Boolean(profile.avatarDataUri && isSafeImageDataUri(profile.avatarDataUri));
  let inner = '';

  if (hasSafeImage && profile.avatarDataUri) {
    inner = `<image href="${escapeXml(profile.avatarDataUri)}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`;
  } else {
    ctx.defs.push(
      `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${theme.palette.accent}"/>
        <stop offset="100%" stop-color="${theme.palette.secondaryAccent}"/>
      </linearGradient>`
    );
    const fontSize = Math.round(size * 0.38);
    inner = `${shapeElement(avatarShape, x, y, size, `fill="url(#${gradId})"`)}
      <text x="${x + size / 2}" y="${y + size / 2 + fontSize * 0.34}" text-anchor="middle" font-family="${ctx.typography.headingFontStack}" font-size="${fontSize}" font-weight="700" fill="${theme.isDark ? '#09090b' : '#ffffff'}" letter-spacing="1">${escapeXml(profile.initials)}</text>`;
  }

  let ring = '';
  if (ctx.avatarBorder && ctx.avatarBorderWidth > 0) {
    const pad = ctx.avatarBorderWidth / 2 + 1.5;
    ring = shapeElement(
      avatarShape,
      x - pad,
      y - pad,
      size + pad * 2,
      `fill="none" stroke="${ctx.avatarBorderColor}" stroke-width="${ctx.avatarBorderWidth}" stroke-opacity="0.9"`
    );
  }

  let glow = '';
  if (ctx.avatarGlow) {
    const glowId = `${idPrefix}-av-glow`;
    const cx = x + size / 2;
    const cy = y + size / 2;
    ctx.defs.push(
      `<radialGradient id="${glowId}" cx="50%" cy="50%" r="50%">
        <stop offset="40%" stop-color="${theme.palette.glow}" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="${theme.palette.glow}" stop-opacity="0"/>
      </radialGradient>`
    );
    glow = `<circle cx="${cx}" cy="${cy}" r="${Math.round(size * 0.78)}" fill="url(#${glowId})"/>`;
  }

  let statusDot = '';
  const showDot =
    ctx.components.availability &&
    profile.availability &&
    profile.availability !== 'none';
  if (showDot) {
    const dotColor = STATUS_COLORS[profile.availability as Exclude<AvailabilityStatus, 'none'>];
    const dotR = Math.max(5, Math.round(size * 0.1));
    const dx = x + size - Math.round(dotR * 0.9);
    const dy = y + size - Math.round(dotR * 0.9);
    statusDot = `<circle cx="${dx}" cy="${dy}" r="${dotR + 2.5}" fill="${theme.palette.background}"/><circle cx="${dx}" cy="${dy}" r="${dotR}" fill="${dotColor}"/>`;
  }

  const cls = opts.className ? ` class="${opts.className}"` : '';
  return `<g${cls}>${glow}${inner}${ring}${statusDot}</g>`;
}
