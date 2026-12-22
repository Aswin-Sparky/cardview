import type { LayoutDefinition, LayoutRenderContext } from '../types/index.js';
import { escapeXml } from '../security/escape.js';
import {
  renderAvatar,
  renderAvailabilityPill,
  renderSkillTags,
  renderSocials,
  renderStatsRow,
  renderVerifiedBadge,
  renderQrCode,
  getChromeTopOffset,
} from '../components/index.js';
import { UI_ICONS, renderIconSvg } from '../icons/registry.js';
import { estimateTextWidth, fitFontSize, truncateText, wrapText } from '../typography/engine.js';

// Shared small helpers
function headingText(ctx: LayoutRenderContext, maxWidth: number, preferredSize: number): { text: string; size: number; width: number } {
  const raw = ctx.typography.uppercaseName ? ctx.profile.name.toUpperCase() : ctx.profile.name;
  const isMono = ctx.typography.headingFontStack.includes('monospace');
  const size = fitFontSize(raw, maxWidth, preferredSize, 15, {
    isMono,
    letterSpacing: ctx.typography.letterSpacing,
    fontWeight: ctx.typography.nameWeight,
  });
  const text = truncateText(raw, maxWidth, size, {
    isMono,
    letterSpacing: ctx.typography.letterSpacing,
    fontWeight: ctx.typography.nameWeight,
  });
  const width = estimateTextWidth(text, size, {
    isMono,
    letterSpacing: ctx.typography.letterSpacing,
    fontWeight: ctx.typography.nameWeight,
  });
  return { text, size, width };
}

function renderHeadingLine(
  ctx: LayoutRenderContext,
  x: number,
  y: number,
  maxWidth: number,
  preferredSize: number,
  align: 'left' | 'center' | 'right' = 'left'
): { svg: string; bottomY: number; size: number } {
  if (!ctx.components.name) return { svg: '', bottomY: y, size: 0 };
  const badgeReserve = ctx.components.verified && ctx.profile.verified ? 24 : 0;
  const h = headingText(ctx, Math.max(40, maxWidth - badgeReserve), preferredSize);
  const anchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
  const baseline = y + h.size * 0.85;
  const cls = ctx.animateClass('title', 0);

  let badge = '';
  if (ctx.components.verified && ctx.profile.verified) {
    const badgeSize = Math.max(14, Math.min(20, Math.round(h.size * 0.72)));
    const bx =
      align === 'center'
        ? x + h.width / 2 + 6
        : align === 'right'
        ? x + 4
        : x + h.width + 6;
    badge = renderVerifiedBadge(ctx, bx, baseline - badgeSize + 2, badgeSize);
  }

  return {
    svg: `<g class="${cls}"><text x="${x}" y="${Math.round(baseline)}" text-anchor="${anchor}" font-family="${ctx.typography.headingFontStack}" font-size="${h.size}" font-weight="${ctx.typography.nameWeight}" letter-spacing="${ctx.typography.letterSpacing}" fill="${ctx.theme.palette.text}">${escapeXml(h.text)}</text>${badge}</g>`,
    bottomY: Math.round(y + h.size * 1.15),
    size: h.size,
  };
}

function renderDescriptionBlock(
  ctx: LayoutRenderContext,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  maxLines: number,
  align: 'left' | 'center' | 'right' = 'left',
  slotIndex = 1
): { svg: string; bottomY: number } {
  if (!ctx.components.description || !ctx.profile.description) return { svg: '', bottomY: y };
  const isMono = ctx.typography.bodyFontStack.includes('monospace');
  const lines = wrapText(ctx.profile.description, maxWidth, fontSize, maxLines, { isMono });
  if (lines.length === 0) return { svg: '', bottomY: y };

  const lineH = Math.round(fontSize * ctx.typography.lineHeight);
  const anchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
  const cls = ctx.animateClass('content', slotIndex);
  const tspans = lines
    .map((line, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : lineH}">${escapeXml(line)}</tspan>`)
    .join('');

  return {
    svg: `<text class="${cls}" x="${x}" y="${Math.round(y + fontSize * 0.9)}" text-anchor="${anchor}" font-family="${ctx.typography.bodyFontStack}" font-size="${fontSize}" font-weight="400" fill="${ctx.theme.palette.mutedText}">${tspans}</text>`,
    bottomY: Math.round(y + lines.length * lineH),
  };
}

function renderMetaLine(
  ctx: LayoutRenderContext,
  x: number,
  y: number,
  maxWidth: number,
  align: 'left' | 'center' | 'right' = 'left'
): { svg: string; bottomY: number } {
  const entries: Array<{ icon: string; text: string }> = [];
  if (ctx.components.jobTitle && ctx.profile.jobTitle) {
    entries.push({ icon: 'briefcase', text: ctx.profile.jobTitle });
  }
  if (ctx.components.company && ctx.profile.company) {
    entries.push({ icon: 'company', text: ctx.profile.company });
  }
  if (ctx.components.location && ctx.profile.location) {
    entries.push({ icon: 'location', text: ctx.profile.location });
  }
  if (ctx.components.website && ctx.profile.displayWebsite) {
    entries.push({ icon: 'link', text: ctx.profile.displayWebsite });
  }
  if (entries.length === 0) return { svg: '', bottomY: y };

  const fontSize = 11.5;
  const iconSize = 12;
  const gap = 14;
  const parts: Array<{ svg: string; width: number }> = [];
  let totalW = 0;

  for (const entry of entries) {
    const remaining = maxWidth - totalW - (parts.length > 0 ? gap : 0);
    if (remaining < 48) break;
    const txt = truncateText(entry.text, remaining - iconSize - 6, fontSize);
    const w = Math.ceil(iconSize + 5 + estimateTextWidth(txt, fontSize));
    const iconDef = UI_ICONS[entry.icon];
    parts.push({
      width: w,
      svg: `${iconDef ? renderIconSvg(iconDef, { x: 0, y: 0, size: iconSize, color: ctx.theme.palette.accent }) : ''}<text x="${iconSize + 5}" y="${iconSize / 2 + fontSize * 0.34}" font-family="${ctx.typography.bodyFontStack}" font-size="${fontSize}" fill="${ctx.theme.palette.mutedText}">${escapeXml(txt)}</text>`,
    });
    totalW += w + (parts.length > 1 ? gap : 0);
  }

  let cx = x;
  if (align === 'center') cx = x - totalW / 2;
  if (align === 'right') cx = x - totalW;

  const svg = parts
    .map((p) => {
      const g = `<g transform="translate(${Math.round(cx)} ${Math.round(y)})">${p.svg}</g>`;
      cx += p.width + gap;
      return g;
    })
    .join('');

  return { svg, bottomY: y + 18 };
}

function renderSubtitleLine(ctx: LayoutRenderContext, x: number, y: number, maxWidth: number, align: 'left' | 'center' | 'right' = 'left'): { svg: string; bottomY: number } {
  const pieces: string[] = [];
  if (ctx.components.username && ctx.profile.displayHandle) pieces.push(ctx.profile.displayHandle);
  if (ctx.components.label && ctx.profile.label) pieces.push(ctx.profile.label);
  if (pieces.length === 0) return { svg: '', bottomY: y };

  const text = truncateText(pieces.join('  ·  '), maxWidth, 12.5);
  const anchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
  return {
    svg: `<text class="${ctx.animateClass('content', 1)}" x="${x}" y="${Math.round(y + 11)}" text-anchor="${anchor}" font-family="${ctx.typography.monoFontStack}" font-size="12" font-weight="500" fill="${ctx.theme.palette.accent}">${escapeXml(text)}</text>`,
    bottomY: y + 18,
  };
}

function optionalQr(ctx: LayoutRenderContext, x: number, y: number, size: number): string {
  if (!ctx.components.qr) return '';
  const val = ctx.profile.qrValue || ctx.profile.website || (ctx.profile.socials[0]?.url ?? '');
  if (!val) return '';
  return renderQrCode(ctx, val, x, y, size);
}

// =========================================================================
// 16 Distinct Native SVG Layouts
// =========================================================================

export const LAYOUT_BUILDERS: LayoutDefinition[] = [
  // 1. Classic Profile Card (backward-compatible successor to Cardview v1)
  {
    id: 'classic',
    name: 'Classic Profile',
    category: 'profile',
    description: 'Balanced left-aligned bio with right-side avatar — modernized successor to Cardview v1.',
    defaultWidth: 680,
    defaultHeight: 280,
    defaultPadding: 34,
    defaultGap: 24,
    defaultAvatarSize: 124,
    defaultAlignment: 'left',
    minWidth: 420,
    maxWidth: 1200,
    minHeight: 190,
    maxHeight: 600,
    aliases: ['default', 'v1'],
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const innerW = ctx.width - ctx.padding * 2;
      const showAvatar = ctx.components.avatar;
      const avSize = Math.min(ctx.avatarSize, Math.round(ctx.height - top - ctx.padding - 10));
      const textMaxW = showAvatar ? innerW - avSize - ctx.gap : innerW;
      const contentX = ctx.padding;

      const out: string[] = [];
      let cy = top + 6;

      if (ctx.components.availability && ctx.profile.availability !== 'none') {
        const pill = renderAvailabilityPill(ctx, contentX, cy, textMaxW);
        if (pill.svg) {
          out.push(`<g class="${ctx.animateClass('accent', 0)}">${pill.svg}</g>`);
          cy += 30;
        }
      }

      const h = renderHeadingLine(ctx, contentX, cy, textMaxW, ctx.typography.nameSize);
      out.push(h.svg);
      cy = h.bottomY + 2;

      const sub = renderSubtitleLine(ctx, contentX, cy, textMaxW);
      if (sub.svg) {
        out.push(sub.svg);
        cy = sub.bottomY + 6;
      } else {
        cy += 4;
      }

      const desc = renderDescriptionBlock(ctx, contentX, cy, textMaxW, ctx.typography.descriptionSize, 3, 'left', 2);
      out.push(desc.svg);
      cy = desc.bottomY + 10;

      if (ctx.components.divider) {
        out.push(`<line x1="${contentX}" y1="${cy}" x2="${contentX + textMaxW}" y2="${cy}" stroke="${ctx.theme.palette.divider}" stroke-width="1"/>`);
        cy += 12;
      }

      const meta = renderMetaLine(ctx, contentX, cy, textMaxW);
      if (meta.svg) {
        out.push(`<g class="${ctx.animateClass('content', 3)}">${meta.svg}</g>`);
        cy = meta.bottomY + 6;
      }

      if (ctx.components.skills && ctx.profile.skills.length > 0 && cy + 24 < ctx.height - ctx.padding - 16) {
        out.push(`<g class="${ctx.animateClass('content', 4)}">${renderSkillTags(ctx, contentX, cy, textMaxW)}</g>`);
      }

      const bottomY = ctx.height - ctx.padding - 18;
      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(`<g class="${ctx.animateClass('content', 5)}">${renderSocials(ctx, { x: contentX, y: bottomY, maxWidth: textMaxW, align: 'left' })}</g>`);
      }

      if (showAvatar) {
        const ax = ctx.width - ctx.padding - avSize;
        const ay = Math.round(top + (ctx.height - top - ctx.padding - avSize) / 2);
        out.push(renderAvatar(ctx, { x: ax, y: ay, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      out.push(optionalQr(ctx, ctx.width - ctx.padding - 54, ctx.height - ctx.padding - 54, 48));
      return out.join('');
    },
  },

  // 2. Modern Developer Card
  {
    id: 'modern-developer',
    name: 'Modern Developer',
    category: 'developer',
    description: 'Left avatar, headline stack, tech skill pills, stats bar, and social strip.',
    defaultWidth: 700,
    defaultHeight: 290,
    defaultPadding: 30,
    defaultGap: 22,
    defaultAvatarSize: 96,
    defaultAlignment: 'left',
    minWidth: 460,
    maxWidth: 1200,
    minHeight: 220,
    maxHeight: 620,
    aliases: ['developer', 'modern'],
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const innerW = ctx.width - ctx.padding * 2;
      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, 108) : 0;
      const headX = ctx.padding + (avSize ? avSize + ctx.gap : 0);
      const headW = innerW - (avSize ? avSize + ctx.gap : 0);

      const out: string[] = [];

      if (ctx.components.avatar) {
        out.push(renderAvatar(ctx, { x: ctx.padding, y: top, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      let hy = top + 2;
      const h = renderHeadingLine(ctx, headX, hy, headW - (ctx.components.availability ? 130 : 0), ctx.typography.nameSize);
      out.push(h.svg);
      if (ctx.components.availability && ctx.profile.availability !== 'none') {
        const pill = renderAvailabilityPill(ctx, 0, 0, 148);
        if (pill.svg) {
          out.push(`<g transform="translate(${ctx.width - ctx.padding - pill.width} ${top + 6})" class="${ctx.animateClass('accent', 1)}">${pill.svg}</g>`);
        }
      }
      hy = h.bottomY + 2;

      const sub = renderSubtitleLine(ctx, headX, hy, headW);
      if (sub.svg) {
        out.push(sub.svg);
        hy = sub.bottomY + 4;
      }

      const desc = renderDescriptionBlock(ctx, headX, hy, headW, ctx.typography.descriptionSize, 2, 'left', 2);
      out.push(desc.svg);

      let cy = Math.max(top + avSize, desc.bottomY) + 16;

      if (ctx.components.skills && ctx.profile.skills.length > 0) {
        out.push(`<g class="${ctx.animateClass('content', 3)}">${renderSkillTags(ctx, ctx.padding, cy, innerW)}</g>`);
        cy += 30;
      }

      if (ctx.components.stats && ctx.profile.stats.length > 0) {
        out.push(`<g class="${ctx.animateClass('content', 4)}">${renderStatsRow(ctx, ctx.padding, cy, innerW, 48, 10)}</g>`);
        cy += 58;
      }

      if (ctx.components.divider && cy < ctx.height - ctx.padding - 26) {
        out.push(`<line x1="${ctx.padding}" y1="${ctx.height - ctx.padding - 28}" x2="${ctx.width - ctx.padding}" y2="${ctx.height - ctx.padding - 28}" stroke="${ctx.theme.palette.divider}" stroke-width="1"/>`);
      }

      const footY = ctx.height - ctx.padding - 18;
      const meta = renderMetaLine(ctx, ctx.padding, footY, Math.round(innerW * 0.48));
      out.push(`<g class="${ctx.animateClass('content', 5)}">${meta.svg}</g>`);
      out.push(`<g class="${ctx.animateClass('content', 6)}">${renderSocials(ctx, { x: ctx.padding + Math.round(innerW * 0.5), y: footY, maxWidth: Math.round(innerW * 0.5), align: 'right', maxItems: 5 })}</g>`);
      return out.join('');
    },
  },

  // 3. Horizontal Profile Card
  {
    id: 'horizontal',
    name: 'Horizontal Profile',
    category: 'profile',
    description: 'Clean side-by-side layout ideal for README headers and inline signatures.',
    defaultWidth: 740,
    defaultHeight: 200,
    defaultPadding: 28,
    defaultGap: 24,
    defaultAvatarSize: 108,
    defaultAlignment: 'left',
    minWidth: 460,
    maxWidth: 1200,
    minHeight: 140,
    maxHeight: 420,
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const availH = ctx.height - top - ctx.padding;
      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, availH) : 0;
      const contentX = ctx.padding + (avSize ? avSize + ctx.gap : 0);
      const qrSpace = ctx.components.qr && (ctx.profile.qrValue || ctx.profile.website) ? 74 : 0;
      const contentW = ctx.width - ctx.padding - contentX - qrSpace;
      const out: string[] = [];

      if (ctx.components.avatar) {
        const ay = Math.round(top + (availH - avSize) / 2);
        out.push(renderAvatar(ctx, { x: ctx.padding, y: ay, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      let cy = top + Math.max(0, Math.round((availH - 118) / 2));
      const h = renderHeadingLine(ctx, contentX, cy, contentW, Math.min(ctx.typography.nameSize, 28));
      out.push(h.svg);
      cy = h.bottomY + 2;

      const sub = renderSubtitleLine(ctx, contentX, cy, contentW);
      if (sub.svg) {
        out.push(sub.svg);
        cy = sub.bottomY + 4;
      }

      const desc = renderDescriptionBlock(ctx, contentX, cy, contentW, Math.min(ctx.typography.descriptionSize, 13.5), 2, 'left', 2);
      out.push(desc.svg);
      cy = desc.bottomY + 10;

      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(`<g class="${ctx.animateClass('content', 3)}">${renderSocials(ctx, { x: contentX, y: Math.min(cy, ctx.height - ctx.padding - 18), maxWidth: contentW, maxItems: 5 })}</g>`);
      }

      if (qrSpace) {
        out.push(optionalQr(ctx, ctx.width - ctx.padding - 58, Math.round(top + (availH - 58) / 2), 58));
      }
      return out.join('');
    },
  },

  // 4. Vertical Profile Card
  {
    id: 'vertical',
    name: 'Vertical Profile',
    category: 'profile',
    description: 'Portrait-oriented centered card with tall hierarchy for sidebars and social bios.',
    defaultWidth: 380,
    defaultHeight: 490,
    defaultPadding: 30,
    defaultGap: 14,
    defaultAvatarSize: 112,
    defaultAlignment: 'center',
    minWidth: 280,
    maxWidth: 700,
    minHeight: 340,
    maxHeight: 820,
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const innerW = ctx.width - ctx.padding * 2;
      const centerX = Math.round(ctx.width / 2);
      const out: string[] = [];
      let cy = top + 6;

      if (ctx.components.avatar) {
        const avSize = Math.min(ctx.avatarSize, 132);
        out.push(renderAvatar(ctx, { x: Math.round(centerX - avSize / 2), y: cy, size: avSize, className: ctx.animateClass('avatar', 0) }));
        cy += avSize + 18;
      }

      const h = renderHeadingLine(ctx, centerX, cy, innerW, 24, 'center');
      out.push(h.svg);
      cy = h.bottomY + 2;

      const sub = renderSubtitleLine(ctx, centerX, cy, innerW, 'center');
      if (sub.svg) {
        out.push(sub.svg);
        cy = sub.bottomY + 10;
      } else {
        cy += 6;
      }

      if (ctx.components.availability && ctx.profile.availability !== 'none') {
        const pill = renderAvailabilityPill(ctx, 0, 0, innerW);
        if (pill.svg) {
          out.push(`<g transform="translate(${Math.round(centerX - pill.width / 2)} ${cy})" class="${ctx.animateClass('accent', 1)}">${pill.svg}</g>`);
          cy += 30;
        }
      }

      const desc = renderDescriptionBlock(ctx, centerX, cy, innerW - 10, 13.5, 4, 'center', 2);
      out.push(desc.svg);
      cy = desc.bottomY + 14;

      if (ctx.components.divider) {
        out.push(`<line x1="${ctx.padding + 24}" y1="${cy}" x2="${ctx.width - ctx.padding - 24}" y2="${cy}" stroke="${ctx.theme.palette.divider}" stroke-width="1"/>`);
        cy += 14;
      }

      if (ctx.components.skills && ctx.profile.skills.length > 0) {
        out.push(`<g class="${ctx.animateClass('content', 3)}">${renderSkillTags(ctx, ctx.padding, cy, innerW, { align: 'center', maxTags: 4 })}</g>`);
        cy += 34;
      }

      if (ctx.components.stats && ctx.profile.stats.length > 0) {
        out.push(`<g class="${ctx.animateClass('content', 4)}">${renderStatsRow(ctx, ctx.padding, cy, innerW, 50, 8)}</g>`);
        cy += 62;
      }

      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(`<g class="${ctx.animateClass('content', 5)}">${renderSocials(ctx, { x: ctx.padding, y: ctx.height - ctx.padding - 24, maxWidth: innerW, align: 'center', maxItems: 5 })}</g>`);
      }

      return out.join('');
    },
  },

  // 5. Bento Grid Card
  {
    id: 'bento',
    name: 'Bento Grid',
    category: 'grid',
    description: 'Modular multi-tile bento layout separating identity, bio, stats, skills, and socials.',
    defaultWidth: 740,
    defaultHeight: 330,
    defaultPadding: 20,
    defaultGap: 12,
    defaultAvatarSize: 78,
    defaultAlignment: 'left',
    minWidth: 500,
    maxWidth: 1200,
    minHeight: 260,
    maxHeight: 680,
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const gap = ctx.gap;
      const innerW = ctx.width - ctx.padding * 2;
      const innerH = ctx.height - top - ctx.padding;

      const leftW = Math.round(innerW * 0.62);
      const rightW = innerW - leftW - gap;
      const rightX = ctx.padding + leftW + gap;
      const topH = Math.round(innerH * 0.63);
      const botH = innerH - topH - gap;
      const botY = top + topH + gap;

      const tile = (x: number, y: number, w: number, h: number) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${ctx.theme.palette.surface}" stroke="${ctx.theme.palette.surfaceBorder}" stroke-width="1"/>`;

      const out: string[] = [];

      // Tile 1: Main Identity
      out.push(tile(ctx.padding, top, leftW, topH));
      const pad = 20;
      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, 82) : 0;
      if (ctx.components.avatar) {
        out.push(renderAvatar(ctx, { x: ctx.padding + pad, y: top + pad, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }
      const idX = ctx.padding + pad + (avSize ? avSize + 16 : 0);
      const idW = leftW - pad * 2 - (avSize ? avSize + 16 : 0);
      const h = renderHeadingLine(ctx, idX, top + pad + 4, idW, 25);
      out.push(h.svg);
      const sub = renderSubtitleLine(ctx, idX, h.bottomY + 2, idW);
      out.push(sub.svg);
      const desc = renderDescriptionBlock(
        ctx,
        ctx.padding + pad,
        Math.max(top + pad + avSize + 14, sub.bottomY + 14),
        leftW - pad * 2,
        13,
        2,
        'left',
        2
      );
      out.push(desc.svg);

      // Tile 2: Top Right (Status + Meta or QR)
      out.push(tile(rightX, top, rightW, topH));
      let ry = top + 18;
      if (ctx.components.availability && ctx.profile.availability !== 'none') {
        const pill = renderAvailabilityPill(ctx, rightX + 16, ry, rightW - 32);
        if (pill.svg) {
          out.push(`<g class="${ctx.animateClass('accent', 1)}">${pill.svg}</g>`);
          ry += 32;
        }
      }
      const metaEntries: Array<{ icon: string; val: string }> = [];
      if (ctx.components.jobTitle && ctx.profile.jobTitle) metaEntries.push({ icon: 'briefcase', val: ctx.profile.jobTitle });
      if (ctx.components.company && ctx.profile.company) metaEntries.push({ icon: 'company', val: ctx.profile.company });
      if (ctx.components.location && ctx.profile.location) metaEntries.push({ icon: 'location', val: ctx.profile.location });
      if (ctx.components.website && ctx.profile.displayWebsite) metaEntries.push({ icon: 'link', val: ctx.profile.displayWebsite });

      for (const m of metaEntries.slice(0, 4)) {
        if (ry + 20 > top + topH - 12) break;
        const iconDef = UI_ICONS[m.icon];
        out.push(
          `${iconDef ? renderIconSvg(iconDef, { x: rightX + 16, y: ry + 1, size: 13, color: ctx.theme.palette.accent }) : ''}
           <text x="${rightX + 36}" y="${ry + 12}" font-family="${ctx.typography.bodyFontStack}" font-size="11.5" fill="${ctx.theme.palette.text}">${escapeXml(truncateText(m.val, rightW - 52, 11.5))}</text>`
        );
        ry += 25;
      }

      if (metaEntries.length === 0) {
        out.push(
          `<text x="${rightX + rightW / 2}" y="${top + topH / 2 - 4}" text-anchor="middle" font-family="${ctx.typography.monoFontStack}" font-size="11" fill="${ctx.theme.palette.mutedText}">CARDVIEW</text>
           <text x="${rightX + rightW / 2}" y="${top + topH / 2 + 16}" text-anchor="middle" font-family="${ctx.typography.headingFontStack}" font-size="18" font-weight="700" fill="${ctx.theme.palette.accent}">2.0</text>`
        );
      }

      // Tile 3: Bottom Left (Skills or Socials)
      out.push(tile(ctx.padding, botY, leftW, botH));
      let by = botY + 18;
      if (ctx.components.skills && ctx.profile.skills.length > 0) {
        out.push(`<text x="${ctx.padding + 18}" y="${by + 2}" font-family="${ctx.typography.monoFontStack}" font-size="9.5" letter-spacing="1" fill="${ctx.theme.palette.mutedText}">STACK</text>`);
        out.push(`<g class="${ctx.animateClass('content', 3)}">${renderSkillTags(ctx, ctx.padding + 18, by + 12, leftW - 36, { maxTags: 5 })}</g>`);
        by += 44;
      }
      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        const sy = ctx.components.skills && ctx.profile.skills.length > 0 ? botY + botH - 28 : botY + Math.round((botH - 18) / 2);
        out.push(`<g class="${ctx.animateClass('content', 4)}">${renderSocials(ctx, { x: ctx.padding + 18, y: sy, maxWidth: leftW - 36, maxItems: 5 })}</g>`);
      }

      // Tile 4: Bottom Right (Stats)
      out.push(tile(rightX, botY, rightW, botH));
      if (ctx.components.stats && ctx.profile.stats.length > 0) {
        const items = ctx.profile.stats.slice(0, 2);
        const halfW = Math.floor((rightW - 24) / items.length);
        items.forEach((st, i) => {
          const sx = rightX + 12 + i * halfW;
          out.push(
            `<text x="${sx + halfW / 2}" y="${botY + Math.round(botH * 0.48)}" text-anchor="middle" font-family="${ctx.typography.headingFontStack}" font-size="18" font-weight="700" fill="${ctx.theme.palette.text}">${escapeXml(truncateText(st.value, halfW - 10, 18))}</text>
             <text x="${sx + halfW / 2}" y="${botY + Math.round(botH * 0.72)}" text-anchor="middle" font-family="${ctx.typography.bodyFontStack}" font-size="9.5" fill="${ctx.theme.palette.mutedText}" letter-spacing="0.5">${escapeXml(st.label.toUpperCase())}</text>`
          );
        });
      } else {
        out.push(optionalQr(ctx, rightX + Math.round((rightW - 60) / 2), botY + Math.round((botH - 60) / 2), 60));
      }

      return out.join('');
    },
  },

  // 6. Split Profile Card
  {
    id: 'split',
    name: 'Split Profile',
    category: 'profile',
    description: 'Two-column split canvas with dedicated tinted sidebar for avatar and handle.',
    defaultWidth: 720,
    defaultHeight: 280,
    defaultPadding: 28,
    defaultGap: 24,
    defaultAvatarSize: 112,
    defaultAlignment: 'left',
    minWidth: 460,
    maxWidth: 1200,
    minHeight: 200,
    maxHeight: 600,
    render(ctx) {
      const top = getChromeTopOffset(ctx);
      const sidebarW = Math.round(ctx.width * 0.34);
      const rightX = sidebarW + ctx.padding;
      const rightW = ctx.width - rightX - ctx.padding;
      const out: string[] = [];

      // Left sidebar tint
      out.push(
        `<rect x="0" y="${top}" width="${sidebarW}" height="${ctx.height - top}" fill="${ctx.theme.palette.surface}" fill-opacity="0.72"/>
         <line x1="${sidebarW}" y1="${top}" x2="${sidebarW}" y2="${ctx.height}" stroke="${ctx.theme.palette.divider}" stroke-width="1"/>`
      );

      // Left sidebar contents
      const scx = Math.round(sidebarW / 2);
      let sy = top + Math.round((ctx.height - top - (ctx.avatarSize + 64)) / 2);
      if (ctx.components.avatar) {
        out.push(renderAvatar(ctx, { x: Math.round(scx - ctx.avatarSize / 2), y: sy, size: ctx.avatarSize, className: ctx.animateClass('avatar', 0) }));
        sy += ctx.avatarSize + 18;
      }
      if (ctx.components.username && ctx.profile.displayHandle) {
        out.push(`<text x="${scx}" y="${sy + 10}" text-anchor="middle" font-family="${ctx.typography.monoFontStack}" font-size="12" font-weight="600" fill="${ctx.theme.palette.accent}">${escapeXml(truncateText(ctx.profile.displayHandle, sidebarW - 28, 12))}</text>`);
        sy += 24;
      }
      if (ctx.components.availability && ctx.profile.availability !== 'none') {
        const pill = renderAvailabilityPill(ctx, 0, 0, sidebarW - 28);
        if (pill.svg) out.push(`<g transform="translate(${Math.round(scx - pill.width / 2)} ${sy})">${pill.svg}</g>`);
      }

      // Right content panel
      let cy = top + ctx.padding + 6;
      const h = renderHeadingLine(ctx, rightX, cy, rightW, ctx.typography.nameSize);
      out.push(h.svg);
      cy = h.bottomY + 8;

      const desc = renderDescriptionBlock(ctx, rightX, cy, rightW, ctx.typography.descriptionSize, 3, 'left', 2);
      out.push(desc.svg);
      cy = desc.bottomY + 12;

      const meta = renderMetaLine(ctx, rightX, cy, rightW);
      if (meta.svg) {
        out.push(meta.svg);
        cy = meta.bottomY + 10;
      }

      if (ctx.components.skills && ctx.profile.skills.length > 0) {
        out.push(renderSkillTags(ctx, rightX, cy, rightW, { maxTags: 4 }));
      }

      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(renderSocials(ctx, { x: rightX, y: ctx.height - ctx.padding - 18, maxWidth: rightW, maxItems: 4 }));
      }

      return out.join('');
    },
  },

  // 7. Glass Profile Card
  {
    id: 'glass',
    name: 'Glass Profile',
    category: 'profile',
    description: 'Floating translucent inner card panel framed against the full background layer.',
    defaultWidth: 700,
    defaultHeight: 290,
    defaultPadding: 22,
    defaultGap: 20,
    defaultAvatarSize: 104,
    defaultAlignment: 'left',
    minWidth: 440,
    maxWidth: 1200,
    minHeight: 200,
    maxHeight: 600,
    render(ctx) {
      const top = getChromeTopOffset(ctx);
      const inset = 22;
      const panelX = inset;
      const panelY = inset + top;
      const panelW = ctx.width - inset * 2;
      const panelH = ctx.height - inset * 2 - top;
      const pad = 26;

      const out: string[] = [
        `<rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="${Math.max(12, ctx.borderRadius - 4)}" fill="${ctx.theme.palette.surface}" stroke="${ctx.theme.palette.surfaceBorder}" stroke-width="1.2"/>`,
      ];

      const innerW = panelW - pad * 2;
      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, panelH - pad * 2) : 0;
      const tx = panelX + pad + (avSize ? avSize + 22 : 0);
      const tw = innerW - (avSize ? avSize + 22 : 0);

      if (ctx.components.avatar) {
        out.push(renderAvatar(ctx, { x: panelX + pad, y: Math.round(panelY + (panelH - avSize) / 2), size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      let cy = panelY + pad + 4;
      const h = renderHeadingLine(ctx, tx, cy, tw, ctx.typography.nameSize);
      out.push(h.svg);
      cy = h.bottomY + 2;

      const sub = renderSubtitleLine(ctx, tx, cy, tw);
      if (sub.svg) {
        out.push(sub.svg);
        cy = sub.bottomY + 6;
      }

      const desc = renderDescriptionBlock(ctx, tx, cy, tw, ctx.typography.descriptionSize, 3, 'left', 2);
      out.push(desc.svg);
      cy = desc.bottomY + 12;

      if (ctx.components.skills && ctx.profile.skills.length > 0 && cy + 28 < panelY + panelH - pad) {
        out.push(renderSkillTags(ctx, tx, cy, tw, { maxTags: 4 }));
      }

      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(renderSocials(ctx, { x: tx, y: panelY + panelH - pad - 14, maxWidth: tw, maxItems: 5 }));
      }

      return out.join('');
    },
  },

  // 8. Terminal Profile Card
  {
    id: 'terminal',
    name: 'Terminal Profile',
    category: 'developer',
    description: 'Interactive-looking CLI card with `$ whoami` prompt, JSON-like profile fields, and cursor.',
    defaultWidth: 700,
    defaultHeight: 290,
    defaultPadding: 28,
    defaultGap: 20,
    defaultAvatarSize: 96,
    defaultAlignment: 'left',
    minWidth: 460,
    maxWidth: 1200,
    minHeight: 220,
    maxHeight: 620,
    aliases: ['cli'],
    render(ctx) {
      const top = Math.max(36, getChromeTopOffset(ctx)) + 16;
      const mono = ctx.typography.monoFontStack;
      const accent = ctx.theme.palette.accent;
      const muted = ctx.theme.palette.mutedText;
      const text = ctx.theme.palette.text;
      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, 96) : 0;
      const leftX = ctx.padding;
      const textW = ctx.width - ctx.padding * 2 - (avSize ? avSize + 24 : 0);

      const out: string[] = [];
      let cy = top;

      out.push(
        `<text class="${ctx.animateClass('title', 0)}" x="${leftX}" y="${cy + 12}" font-family="${mono}" font-size="12.5" font-weight="600"><tspan fill="${accent}">❯</tspan><tspan fill="${muted}"> whoami</tspan><tspan fill="${text}"> --profile</tspan></text>`
      );
      cy += 28;

      const lines: Array<{ k: string; v: string; color?: string }> = [];
      if (ctx.components.name) lines.push({ k: 'name', v: ctx.profile.name, color: text });
      if (ctx.components.username && ctx.profile.displayHandle) lines.push({ k: 'handle', v: ctx.profile.displayHandle, color: accent });
      if (ctx.components.jobTitle && ctx.profile.jobTitle) lines.push({ k: 'role', v: ctx.profile.jobTitle });
      if (ctx.components.location && ctx.profile.location) lines.push({ k: 'location', v: ctx.profile.location });
      if (ctx.components.description && ctx.profile.description) {
        lines.push({ k: 'bio', v: truncateText(ctx.profile.description, textW - 110, 12.5, { isMono: true }) });
      }
      if (ctx.components.skills && ctx.profile.skills.length > 0) {
        lines.push({ k: 'stack', v: `[${ctx.profile.skills.slice(0, 4).join(', ')}]`, color: ctx.theme.palette.secondaryAccent });
      }
      if (ctx.components.website && ctx.profile.displayWebsite) {
        lines.push({ k: 'site', v: ctx.profile.displayWebsite, color: ctx.theme.palette.secondaryAccent });
      }

      lines.forEach((row, i) => {
        const keyPad = `${row.k.padEnd(10, ' ')}`;
        out.push(
          `<text class="${ctx.animateClass('content', i + 1)}" x="${leftX + 4}" y="${cy + 12}" font-family="${mono}" font-size="12.5"><tspan fill="${muted}">${escapeXml(keyPad)}</tspan><tspan fill="${accent}">: </tspan><tspan fill="${row.color ?? text}">${escapeXml(truncateText(row.v, textW - 110, 12.5, { isMono: true }))}</tspan></text>`
        );
        cy += 22;
      });

      // Trailing blinking cursor bar
      out.push(
        `<text x="${leftX}" y="${Math.min(cy + 16, ctx.height - ctx.padding - 26)}" font-family="${mono}" font-size="12.5" fill="${accent}">❯ <tspan fill="${text}">_</tspan></text>`
      );

      if (ctx.components.avatar) {
        out.push(renderAvatar(ctx, { x: ctx.width - ctx.padding - avSize, y: top + 12, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(renderSocials(ctx, { x: ctx.padding, y: ctx.height - ctx.padding - 16, maxWidth: ctx.width - ctx.padding * 2, maxItems: 5 }));
      }

      return out.join('');
    },
  },

  // 9. Portfolio Card
  {
    id: 'portfolio',
    name: 'Portfolio',
    category: 'editorial',
    description: 'Editorial showcase layout with bold display title, role label, stats, and clean footer.',
    defaultWidth: 720,
    defaultHeight: 300,
    defaultPadding: 34,
    defaultGap: 24,
    defaultAvatarSize: 108,
    defaultAlignment: 'left',
    minWidth: 460,
    maxWidth: 1200,
    minHeight: 230,
    maxHeight: 620,
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const innerW = ctx.width - ctx.padding * 2;
      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, 114) : 0;
      const leftW = innerW - (avSize ? avSize + ctx.gap : 0);
      const out: string[] = [];

      const kicker = (ctx.profile.label || ctx.profile.jobTitle || 'PORTFOLIO').toUpperCase();
      out.push(
        `<text x="${ctx.padding}" y="${top + 10}" font-family="${ctx.typography.monoFontStack}" font-size="10.5" font-weight="600" letter-spacing="2" fill="${ctx.theme.palette.accent}">${escapeXml(truncateText(kicker, leftW, 10.5))}</text>`
      );

      const h = renderHeadingLine(ctx, ctx.padding, top + 20, leftW, Math.max(ctx.typography.nameSize, 32));
      out.push(h.svg);

      const desc = renderDescriptionBlock(ctx, ctx.padding, h.bottomY + 8, leftW, 14, 3, 'left', 2);
      out.push(desc.svg);

      if (ctx.components.avatar) {
        out.push(renderAvatar(ctx, { x: ctx.width - ctx.padding - avSize, y: top + 14, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      let cy = Math.max(top + avSize + 20, desc.bottomY + 18);
      if (ctx.components.stats && ctx.profile.stats.length > 0) {
        out.push(renderStatsRow(ctx, ctx.padding, cy, innerW, 50, 12));
        cy += 60;
      }

      const footY = ctx.height - ctx.padding - 16;
      out.push(`<line x1="${ctx.padding}" y1="${footY - 14}" x2="${ctx.width - ctx.padding}" y2="${footY - 14}" stroke="${ctx.theme.palette.divider}" stroke-width="1"/>`);
      out.push(renderSocials(ctx, { x: ctx.padding, y: footY, maxWidth: innerW * 0.65, maxItems: 4 }));
      if (ctx.components.website && ctx.profile.displayWebsite) {
        out.push(`<text x="${ctx.width - ctx.padding}" y="${footY + 11}" text-anchor="end" font-family="${ctx.typography.monoFontStack}" font-size="11.5" fill="${ctx.theme.palette.accent}">${escapeXml(truncateText(ctx.profile.displayWebsite, innerW * 0.32, 11.5))}</text>`);
      }

      return out.join('');
    },
  },

  // 10. Social Creator Card
  {
    id: 'social-creator',
    name: 'Social Creator',
    category: 'profile',
    description: 'Centered creator spotlight with avatar halo, pill socials, and optional stats.',
    defaultWidth: 640,
    defaultHeight: 320,
    defaultPadding: 28,
    defaultGap: 14,
    defaultAvatarSize: 96,
    defaultAlignment: 'center',
    minWidth: 420,
    maxWidth: 1100,
    minHeight: 240,
    maxHeight: 620,
    aliases: ['creator'],
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const centerX = Math.round(ctx.width / 2);
      const innerW = ctx.width - ctx.padding * 2;
      const out: string[] = [];
      let cy = top;

      if (ctx.components.avatar) {
        const avSize = Math.min(ctx.avatarSize, 102);
        out.push(renderAvatar(ctx, { x: Math.round(centerX - avSize / 2), y: cy, size: avSize, className: ctx.animateClass('avatar', 0) }));
        cy += avSize + 14;
      }

      const h = renderHeadingLine(ctx, centerX, cy, innerW, 27, 'center');
      out.push(h.svg);
      cy = h.bottomY + 2;

      const sub = renderSubtitleLine(ctx, centerX, cy, innerW, 'center');
      if (sub.svg) {
        out.push(sub.svg);
        cy = sub.bottomY + 6;
      }

      const desc = renderDescriptionBlock(ctx, centerX, cy, Math.round(innerW * 0.84), 13.5, 2, 'center', 2);
      out.push(desc.svg);
      cy = desc.bottomY + 14;

      if (ctx.components.stats && ctx.profile.stats.length > 0 && cy + 44 < ctx.height - ctx.padding - 28) {
        const sw = Math.min(innerW, 440);
        out.push(renderStatsRow(ctx, Math.round(centerX - sw / 2), cy, sw, 44, 10));
      }

      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(renderSocials(ctx, { x: ctx.padding, y: ctx.height - ctx.padding - 22, maxWidth: innerW, align: 'center', maxItems: 5 }));
      }
      return out.join('');
    },
  },

  // 11. Minimal Typography Card
  {
    id: 'minimal-typography',
    name: 'Minimal Typography',
    category: 'editorial',
    description: 'Type-first gallery layout letting expressive headings and negative space lead.',
    defaultWidth: 720,
    defaultHeight: 240,
    defaultPadding: 42,
    defaultGap: 14,
    defaultAvatarSize: 56,
    defaultAlignment: 'left',
    minWidth: 420,
    maxWidth: 1200,
    minHeight: 170,
    maxHeight: 500,
    aliases: ['typography'],
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const innerW = ctx.width - ctx.padding * 2;
      const out: string[] = [];

      const h = renderHeadingLine(ctx, ctx.padding, top + 6, innerW - (ctx.components.avatar ? 72 : 0), 38);
      out.push(h.svg);

      const desc = renderDescriptionBlock(ctx, ctx.padding, h.bottomY + 10, Math.round(innerW * 0.8), 15, 2, 'left', 1);
      out.push(desc.svg);

      if (ctx.components.avatar) {
        out.push(renderAvatar(ctx, { x: ctx.width - ctx.padding - 54, y: top + 6, size: 54, className: ctx.animateClass('avatar', 0) }));
      }

      const footY = ctx.height - ctx.padding - 16;
      if (ctx.components.divider) {
        out.push(`<line x1="${ctx.padding}" y1="${footY - 14}" x2="${ctx.width - ctx.padding}" y2="${footY - 14}" stroke="${ctx.theme.palette.divider}" stroke-width="1"/>`);
      }

      const meta = renderMetaLine(ctx, ctx.padding, footY, Math.round(innerW * 0.55));
      out.push(meta.svg);
      out.push(renderSocials(ctx, { x: ctx.padding + Math.round(innerW * 0.55), y: footY, maxWidth: Math.round(innerW * 0.45), align: 'right', maxItems: 4 }));
      return out.join('');
    },
  },

  // 12. Premium Profile Card
  {
    id: 'premium',
    name: 'Premium Profile',
    category: 'editorial',
    description: 'Executive monogram-inspired card with balanced symmetry, accent rule, and poise.',
    defaultWidth: 720,
    defaultHeight: 290,
    defaultPadding: 38,
    defaultGap: 24,
    defaultAvatarSize: 108,
    defaultAlignment: 'left',
    minWidth: 460,
    maxWidth: 1200,
    minHeight: 220,
    maxHeight: 600,
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const innerW = ctx.width - ctx.padding * 2;
      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, 114) : 0;
      const leftX = ctx.padding + (avSize ? avSize + 28 : 0);
      const leftW = innerW - (avSize ? avSize + 28 : 0);
      const out: string[] = [];

      if (ctx.components.avatar) {
        const ay = Math.round(top + (ctx.height - top - ctx.padding - avSize) / 2);
        out.push(renderAvatar(ctx, { x: ctx.padding, y: ay, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      let cy = top + 12;
      if (ctx.profile.label || ctx.profile.jobTitle) {
        const tag = (ctx.profile.label || ctx.profile.jobTitle || '').toUpperCase();
        out.push(`<text x="${leftX}" y="${cy + 9}" font-family="${ctx.typography.monoFontStack}" font-size="10" letter-spacing="2.4" fill="${ctx.theme.palette.accent}">${escapeXml(truncateText(tag, leftW, 10))}</text>`);
        cy += 20;
      }

      const h = renderHeadingLine(ctx, leftX, cy, leftW, 31);
      out.push(h.svg);
      cy = h.bottomY + 8;

      out.push(`<rect x="${leftX}" y="${cy}" width="44" height="2" rx="1" fill="${ctx.theme.palette.accent}"/>`);
      cy += 14;

      const desc = renderDescriptionBlock(ctx, leftX, cy, leftW, 13.5, 3, 'left', 2);
      out.push(desc.svg);

      const footY = ctx.height - ctx.padding - 16;
      const meta = renderMetaLine(ctx, leftX, footY - 22, leftW);
      out.push(meta.svg);
      out.push(renderSocials(ctx, { x: leftX, y: footY, maxWidth: leftW, maxItems: 5 }));
      return out.join('');
    },
  },

  // 13. Avatar-Focused Card
  {
    id: 'avatar-focused',
    name: 'Avatar Focused',
    category: 'profile',
    description: 'Large hero avatar centerpiece anchored alongside a concise, punchy bio block.',
    defaultWidth: 640,
    defaultHeight: 270,
    defaultPadding: 28,
    defaultGap: 28,
    defaultAvatarSize: 168,
    defaultAlignment: 'left',
    minWidth: 440,
    maxWidth: 1100,
    minHeight: 200,
    maxHeight: 520,
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const availH = ctx.height - top - ctx.padding;
      const avSize = Math.min(ctx.avatarSize, availH);
      const contentX = ctx.padding + avSize + ctx.gap;
      const contentW = ctx.width - ctx.padding - contentX;
      const out: string[] = [];

      if (ctx.components.avatar) {
        const ay = Math.round(top + (availH - avSize) / 2);
        out.push(renderAvatar(ctx, { x: ctx.padding, y: ay, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      let cy = top + Math.max(0, Math.round((availH - 126) / 2));
      const h = renderHeadingLine(ctx, contentX, cy, contentW, 29);
      out.push(h.svg);
      cy = h.bottomY + 2;

      const sub = renderSubtitleLine(ctx, contentX, cy, contentW);
      if (sub.svg) {
        out.push(sub.svg);
        cy = sub.bottomY + 6;
      }

      const desc = renderDescriptionBlock(ctx, contentX, cy, contentW, 13.5, 3, 'left', 2);
      out.push(desc.svg);
      cy = desc.bottomY + 14;

      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(renderSocials(ctx, { x: contentX, y: Math.min(cy, ctx.height - ctx.padding - 18), maxWidth: contentW, maxItems: 4 }));
      }

      return out.join('');
    },
  },

  // 14. Banner Profile Card
  {
    id: 'banner',
    name: 'Banner Profile',
    category: 'banner',
    description: 'Header cover band with overlapping avatar and spacious lower profile canvas.',
    defaultWidth: 740,
    defaultHeight: 310,
    defaultPadding: 30,
    defaultGap: 18,
    defaultAvatarSize: 100,
    defaultAlignment: 'left',
    minWidth: 480,
    maxWidth: 1200,
    minHeight: 240,
    maxHeight: 620,
    render(ctx) {
      const bandH = Math.round(ctx.height * 0.34);
      const bandGradId = `${ctx.idPrefix}-banner-g`;
      ctx.defs.push(
        `<linearGradient id="${bandGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${ctx.theme.palette.accent}" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="${ctx.theme.palette.secondaryAccent}" stop-opacity="0.58"/>
        </linearGradient>`
      );

      const out: string[] = [
        `<rect x="0" y="0" width="${ctx.width}" height="${bandH}" fill="url(#${bandGradId})"/>`,
        `<line x1="0" y1="${bandH}" x2="${ctx.width}" y2="${bandH}" stroke="${ctx.theme.palette.divider}" stroke-width="1"/>`,
      ];

      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, 108) : 0;
      if (ctx.components.avatar) {
        const ay = bandH - Math.round(avSize * 0.52);
        out.push(
          `<circle cx="${ctx.padding + avSize / 2}" cy="${ay + avSize / 2}" r="${avSize / 2 + 5}" fill="${ctx.theme.palette.background}"/>`
        );
        out.push(renderAvatar(ctx, { x: ctx.padding, y: ay, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      if (ctx.components.availability && ctx.profile.availability !== 'none') {
        const pill = renderAvailabilityPill(ctx, 0, 0, 200);
        if (pill.svg) {
          out.push(`<g transform="translate(${ctx.width - ctx.padding - pill.width} ${bandH + 14})">${pill.svg}</g>`);
        }
      }

      let cy = bandH + (avSize ? Math.round(avSize * 0.5) + 12 : 20);
      const innerW = ctx.width - ctx.padding * 2;
      const h = renderHeadingLine(ctx, ctx.padding, cy, innerW, 28);
      out.push(h.svg);
      cy = h.bottomY + 4;

      const desc = renderDescriptionBlock(ctx, ctx.padding, cy, innerW, 13.5, 2, 'left', 2);
      out.push(desc.svg);

      const footY = ctx.height - ctx.padding - 12;
      out.push(renderSocials(ctx, { x: ctx.padding, y: footY, maxWidth: innerW * 0.65, maxItems: 5 }));
      if (ctx.components.location && ctx.profile.location) {
        out.push(`<text x="${ctx.width - ctx.padding}" y="${footY + 11}" text-anchor="end" font-family="${ctx.typography.bodyFontStack}" font-size="11.5" fill="${ctx.theme.palette.mutedText}">${escapeXml(truncateText(ctx.profile.location, 180, 11.5))}</text>`);
      }

      return out.join('');
    },
  },

  // 15. Compact Profile Card
  {
    id: 'compact',
    name: 'Compact Profile',
    category: 'compact',
    description: 'Ultra-lean badge-sized card ideal for tight README grids, footers, and team lists.',
    defaultWidth: 460,
    defaultHeight: 132,
    defaultPadding: 20,
    defaultGap: 16,
    defaultAvatarSize: 72,
    defaultAlignment: 'left',
    minWidth: 300,
    maxWidth: 800,
    minHeight: 96,
    maxHeight: 240,
    aliases: ['mini', 'badge'],
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const availH = ctx.height - top - ctx.padding;
      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, availH) : 0;
      const contentX = ctx.padding + (avSize ? avSize + ctx.gap : 0);
      const contentW = ctx.width - ctx.padding - contentX;
      const out: string[] = [];

      if (ctx.components.avatar) {
        out.push(renderAvatar(ctx, { x: ctx.padding, y: Math.round(top + (availH - avSize) / 2), size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      let cy = top + Math.max(0, Math.round((availH - 68) / 2));
      const h = renderHeadingLine(ctx, contentX, cy, contentW, 20);
      out.push(h.svg);
      cy = h.bottomY + 2;

      const desc = renderDescriptionBlock(ctx, contentX, cy, contentW, 12, 1, 'left', 1);
      out.push(desc.svg);
      cy = desc.bottomY + 8;

      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(renderSocials(ctx, { x: contentX, y: Math.min(cy, ctx.height - ctx.padding - 16), maxWidth: contentW, iconSize: 13, fontSize: 10.5, maxItems: 4 }));
      }

      return out.join('');
    },
  },

  // 16. Wide Hero Card
  {
    id: 'wide-hero',
    name: 'Wide Hero',
    category: 'banner',
    description: 'Panoramic GitHub profile banner designed for full-width README showcases.',
    defaultWidth: 920,
    defaultHeight: 260,
    defaultPadding: 42,
    defaultGap: 32,
    defaultAvatarSize: 140,
    defaultAlignment: 'left',
    minWidth: 640,
    maxWidth: 1400,
    minHeight: 190,
    maxHeight: 500,
    aliases: ['hero', 'wide'],
    render(ctx) {
      const top = ctx.padding + getChromeTopOffset(ctx);
      const availH = ctx.height - top - ctx.padding;
      const avSize = ctx.components.avatar ? Math.min(ctx.avatarSize, availH) : 0;
      const textMaxW = ctx.width - ctx.padding * 2 - (avSize ? avSize + ctx.gap + 20 : 0);
      const out: string[] = [];
      let cy = top + 4;

      if (ctx.components.availability && ctx.profile.availability !== 'none') {
        const pill = renderAvailabilityPill(ctx, ctx.padding, cy, textMaxW);
        if (pill.svg) {
          out.push(`<g class="${ctx.animateClass('accent', 0)}">${pill.svg}</g>`);
          cy += 30;
        }
      }

      const h = renderHeadingLine(ctx, ctx.padding, cy, textMaxW, 38);
      out.push(h.svg);
      cy = h.bottomY + 6;

      const desc = renderDescriptionBlock(ctx, ctx.padding, cy, Math.round(textMaxW * 0.9), 15, 2, 'left', 1);
      out.push(desc.svg);
      cy = desc.bottomY + 14;

      if (ctx.components.skills && ctx.profile.skills.length > 0 && cy + 28 < ctx.height - ctx.padding - 20) {
        out.push(renderSkillTags(ctx, ctx.padding, cy, textMaxW, { maxTags: 7 }));
      }

      if (ctx.components.socials && ctx.profile.socials.length > 0) {
        out.push(renderSocials(ctx, { x: ctx.padding, y: ctx.height - ctx.padding - 16, maxWidth: textMaxW, maxItems: 6 }));
      }

      if (ctx.components.avatar) {
        const ax = ctx.width - ctx.padding - avSize;
        const ay = Math.round(top + (availH - avSize) / 2);
        out.push(renderAvatar(ctx, { x: ax, y: ay, size: avSize, className: ctx.animateClass('avatar', 0) }));
      }

      return out.join('');
    },
  },
];
