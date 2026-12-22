import type { LayoutRenderContext } from '../types/index.js';
import { escapeXml } from '../security/escape.js';
import { SOCIAL_ICONS, renderIconSvg } from '../icons/registry.js';
import { estimateTextWidth, truncateText } from '../typography/engine.js';

export interface RenderSocialsOptions {
  x: number;
  y: number;
  maxWidth: number;
  align?: 'left' | 'center' | 'right';
  gap?: number;
  iconSize?: number;
  fontSize?: number;
  maxItems?: number;
}

export function renderSocials(ctx: LayoutRenderContext, opts: RenderSocialsOptions): string {
  if (!ctx.components.socials || ctx.profile.socials.length === 0) return '';

  const style = ctx.components.socialStyle;
  const iconColor = ctx.components.iconColor;
  const align = opts.align ?? 'left';
  const iconSize = opts.iconSize ?? 14;
  const fontSize = opts.fontSize ?? 11.5;
  const gap = opts.gap ?? (style === 'icon-only' || style === 'circle' || style === 'square' ? 10 : 12);
  const maxItems = opts.maxItems ?? 6;

  const items: Array<{ svg: string; width: number }> = [];
  let totalWidth = 0;

  for (const link of ctx.profile.socials.slice(0, maxItems)) {
    const icon = SOCIAL_ICONS[link.platform];
    if (!icon) continue;

    const remaining = opts.maxWidth - totalWidth - (items.length > 0 ? gap : 0);
    if (remaining < 24) break;

    if (style === 'icon-only') {
      const box = iconSize + 4;
      items.push({
        width: box,
        svg: renderIconSvg(icon, { x: 2, y: 2, size: iconSize, color: iconColor }),
      });
      totalWidth += box + (items.length > 1 ? gap : 0);
    } else if (style === 'circle' || style === 'square') {
      const box = iconSize + 14;
      const rx = style === 'circle' ? box / 2 : 7;
      items.push({
        width: box,
        svg: `<rect width="${box}" height="${box}" rx="${rx}" fill="${ctx.theme.palette.badgeBg}" stroke="${ctx.theme.palette.badgeBorder}" stroke-width="1"/>
          ${renderIconSvg(icon, { x: 7, y: 7, size: iconSize, color: iconColor })}`,
      });
      totalWidth += box + (items.length > 1 ? gap : 0);
    } else if (style === 'pill') {
      const handleMax = Math.max(40, Math.min(130, remaining - iconSize - 24));
      const handle = truncateText(link.handle, handleMax, fontSize);
      const textW = estimateTextWidth(handle, fontSize);
      const w = Math.ceil(iconSize + textW + 22);
      const h = 24;
      items.push({
        width: w,
        svg: `<rect width="${w}" height="${h}" rx="12" fill="${ctx.theme.palette.badgeBg}" stroke="${ctx.theme.palette.badgeBorder}" stroke-width="1"/>
          ${renderIconSvg(icon, { x: 8, y: (h - iconSize) / 2, size: iconSize, color: iconColor })}
          <text x="${8 + iconSize + 5}" y="${h / 2 + fontSize * 0.34}" font-family="${ctx.typography.bodyFontStack}" font-size="${fontSize}" font-weight="500" fill="${ctx.theme.palette.text}">${escapeXml(handle)}</text>`,
      });
      totalWidth += w + (items.length > 1 ? gap : 0);
    } else {
      // 'icon-label' or 'minimal'
      const handleMax = Math.max(40, Math.min(140, remaining - iconSize - 6));
      const handle = truncateText(link.handle, handleMax, fontSize);
      const textW = estimateTextWidth(handle, fontSize);
      const w = Math.ceil(iconSize + textW + 6);
      items.push({
        width: w,
        svg: `${renderIconSvg(icon, { x: 0, y: 0, size: iconSize, color: iconColor })}
          <text x="${iconSize + 5}" y="${iconSize / 2 + fontSize * 0.34}" font-family="${ctx.typography.bodyFontStack}" font-size="${fontSize}" font-weight="500" fill="${ctx.theme.palette.mutedText}">${escapeXml(handle)}</text>`,
      });
      totalWidth += w + (items.length > 1 ? gap : 0);
    }
  }

  let cursorX = opts.x;
  if (align === 'center') cursorX = opts.x + (opts.maxWidth - totalWidth) / 2;
  if (align === 'right') cursorX = opts.x + opts.maxWidth - totalWidth;

  return items
    .map((item) => {
      const g = `<g transform="translate(${Math.round(cursorX)} ${Math.round(opts.y)})">${item.svg}</g>`;
      cursorX += item.width + gap;
      return g;
    })
    .join('');
}
