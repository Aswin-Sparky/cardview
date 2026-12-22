import type { AvailabilityStatus, LayoutRenderContext } from '../types/index.js';
import { escapeXml } from '../security/escape.js';
import { UI_ICONS, renderIconSvg } from '../icons/registry.js';
import { estimateTextWidth, truncateText } from '../typography/engine.js';

const AVAILABILITY_META: Record<Exclude<AvailabilityStatus, 'none'>, { label: string; color: string }> = {
  available: { label: 'Available for work', color: '#22c55e' },
  open: { label: 'Open to collaborate', color: '#3b82f6' },
  busy: { label: 'Busy', color: '#f59e0b' },
  offline: { label: 'Offline', color: '#6b7280' },
};

export function renderVerifiedBadge(
  ctx: LayoutRenderContext,
  x: number,
  y: number,
  size = 18
): string {
  const icon = UI_ICONS.verified;
  if (!icon) return '';
  return renderIconSvg(icon, { x, y, size, color: ctx.theme.palette.accent });
}

export function renderPill(
  ctx: LayoutRenderContext,
  text: string,
  x: number,
  y: number,
  options: {
    height?: number;
    fontSize?: number;
    bg?: string;
    color?: string;
    border?: string;
    dotColor?: string;
    maxWidth?: number;
  } = {}
): { svg: string; width: number } {
  const height = options.height ?? 22;
  const fontSize = options.fontSize ?? 11;
  const bg = options.bg ?? ctx.theme.palette.badgeBg;
  const color = options.color ?? ctx.theme.palette.badgeText;
  const border = options.border ?? ctx.theme.palette.badgeBorder;
  const padX = 9;
  const dotSpace = options.dotColor ? 11 : 0;

  let display = text;
  if (options.maxWidth) {
    display = truncateText(text, Math.max(24, options.maxWidth - padX * 2 - dotSpace), fontSize);
  }
  const textW = estimateTextWidth(display, fontSize, { fontWeight: 500 });
  const width = Math.ceil(textW + padX * 2 + dotSpace);

  const dot = options.dotColor
    ? `<circle cx="${x + padX + 3}" cy="${y + height / 2}" r="3.2" fill="${options.dotColor}"/>`
    : '';
  const textX = x + padX + dotSpace;

  const svg = `<g>
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${Math.round(height / 2)}" fill="${bg}" stroke="${border}" stroke-width="1"/>
    ${dot}
    <text x="${textX}" y="${y + height / 2 + fontSize * 0.34}" font-family="${ctx.typography.bodyFontStack}" font-size="${fontSize}" font-weight="500" fill="${color}">${escapeXml(display)}</text>
  </g>`;

  return { svg, width };
}

export function renderAvailabilityPill(
  ctx: LayoutRenderContext,
  x: number,
  y: number,
  maxWidth: number
): { svg: string; width: number } {
  const avail = ctx.profile.availability;
  if (!avail || avail === 'none') return { svg: '', width: 0 };
  const meta = AVAILABILITY_META[avail];
  const label = ctx.profile.status && ctx.components.status ? ctx.profile.status : meta.label;
  return renderPill(ctx, label, x, y, {
    height: 21,
    fontSize: 10.5,
    dotColor: meta.color,
    maxWidth,
  });
}

export function renderSkillTags(
  ctx: LayoutRenderContext,
  x: number,
  y: number,
  maxWidth: number,
  options: { maxTags?: number; align?: 'left' | 'center' | 'right'; gap?: number; height?: number } = {}
): string {
  if (!ctx.components.skills || ctx.profile.skills.length === 0) return '';
  const gap = options.gap ?? 6;
  const height = options.height ?? 21;
  const maxTags = options.maxTags ?? 6;
  const align = options.align ?? 'left';

  const rendered: Array<{ svg: string; width: number }> = [];
  let totalW = 0;

  for (const skill of ctx.profile.skills.slice(0, maxTags)) {
    const remaining = maxWidth - totalW - (rendered.length > 0 ? gap : 0);
    if (remaining < 36) break;
    const pill = renderPill(ctx, skill, 0, 0, {
      height,
      fontSize: 10.5,
      maxWidth: remaining,
    });
    rendered.push(pill);
    totalW += pill.width + (rendered.length > 1 ? gap : 0);
  }

  let cursorX = x;
  if (align === 'center') cursorX = x + (maxWidth - totalW) / 2;
  if (align === 'right') cursorX = x + maxWidth - totalW;

  const out: string[] = [];
  for (const pill of rendered) {
    out.push(`<g transform="translate(${Math.round(cursorX)} ${Math.round(y)})">${pill.svg}</g>`);
    cursorX += pill.width + gap;
  }

  return out.join('');
}
