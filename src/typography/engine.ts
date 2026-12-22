export type FontRole = 'sans' | 'mono' | 'serif' | 'display' | 'embedded';

export const FONT_STACKS: Record<FontRole, string> = {
  sans: "Inter, 'SF Pro Display', 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif",
  display: "'CV Montserrat', 'Space Grotesk', 'Plus Jakarta Sans', 'Inter', 'Segoe UI', sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', 'SF Mono', 'Cascadia Code', ui-monospace, Menlo, Consolas, monospace",
  serif: "'Instrument Serif', 'Playfair Display', Georgia, Cambria, 'Times New Roman', serif",
  embedded: "'CV Montserrat', 'Segoe UI', -apple-system, BlinkMacSystemFont, Arial, sans-serif",
};

export function resolveFontStack(role: FontRole | undefined, embedFonts = false): string {
  if (!role) return embedFonts ? FONT_STACKS.embedded : FONT_STACKS.sans;
  if (role === 'embedded' && !embedFonts) return FONT_STACKS.sans;
  return FONT_STACKS[role] ?? FONT_STACKS.sans;
}

/**
 * Estimates character width factor relative to fontSize for SVG layout calculations
 * without requiring a headless browser or native font metrics library.
 */
function charWidthFactor(ch: string, isMono: boolean): number {
  if (isMono) return 0.61;
  if ('ijlI.,:;|!`\''.includes(ch)) return 0.28;
  if ('tfJr()-[]{}" '.includes(ch)) return 0.36;
  if ('mMwW@%#'.includes(ch)) return 0.86;
  if (ch >= 'A' && ch <= 'Z') return 0.66;
  if (ch >= '0' && ch <= '9') return 0.56;
  if (ch.charCodeAt(0) > 127) return 0.72;
  return 0.53;
}

export function estimateTextWidth(
  text: string,
  fontSize: number,
  options: { isMono?: boolean; letterSpacing?: number; fontWeight?: number } = {}
): number {
  const { isMono = false, letterSpacing = 0, fontWeight = 400 } = options;
  const weightBoost = fontWeight >= 700 ? 1.06 : fontWeight >= 600 ? 1.03 : 1;
  let units = 0;
  for (const ch of text) {
    units += charWidthFactor(ch, isMono);
  }
  return units * fontSize * weightBoost + Math.max(0, text.length - 1) * letterSpacing;
}

export function truncateText(
  text: string,
  maxWidth: number,
  fontSize: number,
  options: { isMono?: boolean; letterSpacing?: number; fontWeight?: number } = {}
): string {
  if (estimateTextWidth(text, fontSize, options) <= maxWidth) return text;
  const ellipsis = '…';
  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const candidate = `${text.slice(0, mid).trimEnd()}${ellipsis}`;
    if (estimateTextWidth(candidate, fontSize, options) <= maxWidth) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return low === 0 ? ellipsis : `${text.slice(0, low).trimEnd()}${ellipsis}`;
}

/**
 * Word-wraps text into at most `maxLines` lines fitting within `maxWidth`.
 */
export function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  maxLines: number,
  options: { isMono?: boolean; letterSpacing?: number; fontWeight?: number } = {}
): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized || maxLines <= 0) return [];
  if (maxWidth <= 0) return [truncateText(normalized, 60, fontSize, options)];

  const words = normalized.split(' ');
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i] ?? '';
    const candidate = current ? `${current} ${word}` : word;

    if (estimateTextWidth(candidate, fontSize, options) <= maxWidth) {
      current = candidate;
      continue;
    }

    if (lines.length === maxLines - 1) {
      const remaining = [current, ...words.slice(i)].filter(Boolean).join(' ');
      lines.push(truncateText(remaining, maxWidth, fontSize, options));
      return lines;
    }

    if (current) {
      lines.push(current);
      if (estimateTextWidth(word, fontSize, options) > maxWidth) {
        lines.push(truncateText(word, maxWidth, fontSize, options));
        current = '';
        if (lines.length === maxLines) return lines;
      } else {
        current = word;
      }
    } else {
      lines.push(truncateText(word, maxWidth, fontSize, options));
      current = '';
      if (lines.length === maxLines) return lines;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  return lines;
}

/**
 * Picks a readable heading font size so long names fit gracefully inside their container.
 */
export function fitFontSize(
  text: string,
  maxWidth: number,
  preferredSize: number,
  minSize: number,
  options: { isMono?: boolean; letterSpacing?: number; fontWeight?: number } = {}
): number {
  let size = preferredSize;
  while (size > minSize && estimateTextWidth(text, size, options) > maxWidth) {
    size -= 1;
  }
  return size;
}
