import type { LayoutRenderContext } from '../types/index.js';
import { escapeXml } from '../security/escape.js';
import { truncateText } from '../typography/engine.js';

export function renderStatsRow(
  ctx: LayoutRenderContext,
  x: number,
  y: number,
  maxWidth: number,
  height = 48,
  gap = 10
): string {
  if (!ctx.components.stats || ctx.profile.stats.length === 0) return '';
  const items = ctx.profile.stats.slice(0, 4);
  const count = items.length;
  const tileW = Math.floor((maxWidth - gap * (count - 1)) / count);

  return items
    .map((stat, i) => {
      const tx = x + i * (tileW + gap);
      const val = truncateText(stat.value, tileW - 14, 15, { fontWeight: 700 });
      const lbl = truncateText(stat.label, tileW - 14, 10);
      return `<g>
        <rect x="${tx}" y="${y}" width="${tileW}" height="${height}" rx="10" fill="${ctx.theme.palette.statBg}" stroke="${ctx.theme.palette.surfaceBorder}" stroke-width="1"/>
        <text x="${tx + tileW / 2}" y="${y + Math.round(height * 0.48)}" text-anchor="middle" font-family="${ctx.typography.headingFontStack}" font-size="15" font-weight="700" fill="${ctx.theme.palette.text}">${escapeXml(val)}</text>
        <text x="${tx + tileW / 2}" y="${y + Math.round(height * 0.78)}" text-anchor="middle" font-family="${ctx.typography.bodyFontStack}" font-size="9.5" font-weight="500" fill="${ctx.theme.palette.mutedText}" letter-spacing="0.4">${escapeXml(lbl.toUpperCase())}</text>
      </g>`;
    })
    .join('');
}
