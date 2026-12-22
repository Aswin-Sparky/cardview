import { encode } from 'uqr';
import type { LayoutRenderContext } from '../types/index.js';

export function renderQrCode(
  ctx: LayoutRenderContext,
  value: string,
  x: number,
  y: number,
  size: number
): string {
  if (!value.trim()) return '';
  try {
    const qr = encode(value.trim().slice(0, 200), { ecc: 'M', border: 1 });
    const count = qr.size;
    const cell = size / count;
    const paths: string[] = [];

    for (let r = 0; r < count; r++) {
      const row = qr.data[r];
      if (!row) continue;
      for (let c = 0; c < count; c++) {
        if (row[c]) {
          paths.push(
            `M${(x + c * cell).toFixed(2)},${(y + r * cell).toFixed(2)}h${cell.toFixed(2)}v${cell.toFixed(2)}h-${cell.toFixed(2)}z`
          );
        }
      }
    }

    const fg = ctx.theme.isDark ? '#09090b' : ctx.theme.palette.text;
    const bg = '#ffffff';
    return `<g>
      <rect x="${x - 4}" y="${y - 4}" width="${size + 8}" height="${size + 8}" rx="8" fill="${bg}" fill-opacity="0.96"/>
      <path d="${paths.join('')}" fill="${fg}"/>
    </g>`;
  } catch {
    return '';
  }
}
