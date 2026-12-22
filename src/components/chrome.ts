import type { LayoutRenderContext } from '../types/index.js';
import { escapeXml } from '../security/escape.js';

export function renderChrome(ctx: LayoutRenderContext): string {
  if (!ctx.components.chrome) return '';
  const { width, height, theme, borderRadius, borderClass } = {
    ...ctx,
    borderClass: '',
  };
  void borderClass;
  const parts: string[] = [];

  // Accent stripes
  const stripe = theme.decorations?.accentStripe;
  if (stripe === 'top') {
    parts.push(`<rect x="0" y="0" width="${width}" height="4" fill="${theme.palette.accent}"/>`);
  } else if (stripe === 'left') {
    parts.push(`<rect x="0" y="0" width="5" height="${height}" fill="${theme.palette.accent}"/>`);
  } else if (stripe === 'bottom') {
    parts.push(`<rect x="0" y="${height - 4}" width="${width}" height="4" fill="${theme.palette.accent}"/>`);
  }

  // Subtle glass specular edge
  if (theme.decorations?.glassHighlight || theme.chrome === 'glass-specular') {
    const specId = `${ctx.idPrefix}-spec`;
    ctx.defs.push(
      `<linearGradient id="${specId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="${theme.isDark ? '0.22' : '0.65'}"/>
        <stop offset="35%" stop-color="#ffffff" stop-opacity="${theme.isDark ? '0.04' : '0.12'}"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>`
    );
    parts.push(
      `<path d="M0 0 H${width} V${Math.round(height * 0.42)} Q${Math.round(width * 0.5)} ${Math.round(height * 0.22)} 0 ${Math.round(height * 0.52)} Z" fill="url(#${specId})" pointer-events="none"/>`
    );
  }

  // Scanlines overlay
  if (theme.decorations?.scanlines) {
    const scanPatId = `${ctx.idPrefix}-scanpat`;
    ctx.defs.push(
      `<pattern id="${scanPatId}" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="1" fill="#000000" fill-opacity="0.22"/>
      </pattern>`
    );
    parts.push(`<rect width="${width}" height="${height}" fill="url(#${scanPatId})" opacity="0.55"/>`);
  }

  // Theme chrome styles
  switch (theme.chrome) {
    case 'macos-dots': {
      parts.push(
        `<g transform="translate(20 18)">
          <circle cx="0" cy="0" r="5" fill="#ff5f57"/>
          <circle cx="17" cy="0" r="5" fill="#febc2e"/>
          <circle cx="34" cy="0" r="5" fill="#28c840"/>
        </g>`
      );
      break;
    }

    case 'terminal-bar': {
      const prompt = `${ctx.profile.username ? `@${ctx.profile.username}` : 'dev'} ~ profile`;
      parts.push(
        `<g>
          <rect x="0" y="0" width="${width}" height="32" fill="${theme.palette.backgroundAlt}" fill-opacity="0.9"/>
          <line x1="0" y1="32" x2="${width}" y2="32" stroke="${theme.palette.border}" stroke-width="1"/>
          <circle cx="18" cy="16" r="5" fill="#ff5f57"/>
          <circle cx="35" cy="16" r="5" fill="#febc2e"/>
          <circle cx="52" cy="16" r="5" fill="#28c840"/>
          <text x="${Math.round(width / 2)}" y="20" text-anchor="middle" font-family="${ctx.typography.monoFontStack}" font-size="11" fill="${theme.palette.mutedText}">${escapeXml(prompt)}</text>
        </g>`
      );
      break;
    }

    case 'ide-tabs': {
      const file = `${(ctx.profile.username || ctx.profile.name).toLowerCase().replace(/[^a-z0-9]/g, '-') || 'profile'}.ts`;
      parts.push(
        `<g>
          <rect x="0" y="0" width="${width}" height="30" fill="${theme.palette.backgroundAlt}"/>
          <line x1="0" y1="30" x2="${width}" y2="30" stroke="${theme.palette.border}" stroke-width="1"/>
          <rect x="54" y="0" width="150" height="30" fill="${theme.palette.background}"/>
          <rect x="54" y="0" width="150" height="2" fill="${theme.palette.accent}"/>
          <circle cx="16" cy="15" r="4.2" fill="#ff5f57"/>
          <circle cx="30" cy="15" r="4.2" fill="#febc2e"/>
          <circle cx="44" cy="15" r="4.2" fill="#28c840"/>
          <text x="68" y="19" font-family="${ctx.typography.monoFontStack}" font-size="10.5" fill="${theme.palette.text}">${escapeXml(file.slice(0, 20))}</text>
        </g>`
      );
      break;
    }

    case 'hud-brackets': {
      const len = 20;
      const m = 10;
      const c = theme.palette.accent;
      parts.push(
        `<g stroke="${c}" stroke-width="2" fill="none" stroke-linecap="square">
          <path d="M${m} ${m + len}V${m}H${m + len}"/>
          <path d="M${width - m - len} ${m}H${width - m}V${m + len}"/>
          <path d="M${m} ${height - m - len}V${height - m}H${m + len}"/>
          <path d="M${width - m - len} ${height - m}H${width - m}V${height - m - len}"/>
        </g>`
      );
      break;
    }

    case 'corner-accents': {
      const c = theme.palette.accent;
      parts.push(
        `<g stroke="${c}" stroke-width="1.6" fill="none" stroke-opacity="0.85">
          <path d="M16 12 H44"/>
          <path d="M${width - 44} ${height - 12} H${width - 16}"/>
          <circle cx="${width - 20}" cy="20" r="3" fill="${c}" stroke="none"/>
        </g>`
      );
      break;
    }

    case 'luxury-frame': {
      const inset = 9;
      const r = Math.max(4, borderRadius - 5);
      parts.push(
        `<rect x="${inset}" y="${inset}" width="${width - inset * 2}" height="${height - inset * 2}" rx="${r}" fill="none" stroke="${theme.palette.accent}" stroke-width="0.9" stroke-opacity="0.48"/>`
      );
      break;
    }

    case 'blueprint-ticks': {
      const c = theme.palette.accent;
      const ticks: string[] = [];
      for (let x = 48; x < width - 32; x += 64) {
        ticks.push(`<line x1="${x}" y1="0" x2="${x}" y2="7"/><line x1="${x}" y1="${height - 7}" x2="${x}" y2="${height}"/>`);
      }
      parts.push(`<g stroke="${c}" stroke-width="1" stroke-opacity="0.4">${ticks.join('')}</g>`);
      break;
    }

    case 'swiss-grid': {
      parts.push(
        `<g stroke="${theme.palette.border}" stroke-width="0.7" stroke-opacity="0.22">
          <line x1="0" y1="28" x2="${width}" y2="28"/>
          <line x1="0" y1="${height - 28}" x2="${width}" y2="${height - 28}"/>
          <circle cx="${width - 20}" cy="14" r="3.5" fill="${theme.palette.accent}" stroke="none"/>
        </g>`
      );
      break;
    }

    case 'editorial-rule': {
      parts.push(
        `<g stroke="${theme.palette.divider}" stroke-width="1" stroke-opacity="0.75">
          <line x1="22" y1="16" x2="${width - 22}" y2="16"/>
          <line x1="22" y1="${height - 16}" x2="${width - 22}" y2="${height - 16}"/>
        </g>`
      );
      break;
    }

    default:
      break;
  }

  return parts.join('');
}

export function getChromeTopOffset(ctx: LayoutRenderContext): number {
  if (!ctx.components.chrome) return 0;
  if (ctx.theme.chrome === 'terminal-bar' || ctx.theme.chrome === 'ide-tabs') return 30;
  if (ctx.theme.chrome === 'macos-dots') return 18;
  return 0;
}
