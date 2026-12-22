import type { CardConfig, LayoutRenderContext, RenderResult, ThemeDefinition } from '../types/index.js';
import { resolveTheme } from '../themes/index.js';
import { resolveLayout } from '../layouts/index.js';
import { renderBackground } from '../backgrounds/engine.js';
import { compileAnimation } from '../animations/engine.js';
import { renderChrome } from '../components/chrome.js';
import { resolveFontStack } from '../typography/engine.js';
import { getEmbeddedFontCss } from '../assets/fonts.js';
import { clampNumber, escapeXml, hexToRgba, sanitizeColor } from '../security/escape.js';
import { computeEtag } from '../cache/response-cache.js';
import { normalizeProfile } from './profile-processor.js';
import { optimizeSvg } from './optimizer.js';

function applyColorOverrides(theme: ThemeDefinition, colors: CardConfig['design'] extends infer D ? D extends { colors?: infer C } ? C : undefined : undefined): ThemeDefinition {
  if (!colors) return theme;
  return {
    ...theme,
    palette: {
      ...theme.palette,
      background: sanitizeColor(colors.background, theme.palette.background),
      surface: sanitizeColor(colors.surface, theme.palette.surface),
      text: sanitizeColor(colors.text, theme.palette.text),
      mutedText: sanitizeColor(colors.mutedText, theme.palette.mutedText),
      accent: sanitizeColor(colors.accent, theme.palette.accent),
      secondaryAccent: sanitizeColor(colors.secondaryAccent, theme.palette.secondaryAccent),
      icon: sanitizeColor(colors.icon, theme.palette.icon),
      border: sanitizeColor(colors.border, theme.palette.border),
    },
  };
}

function buildShadowFilter(id: string, theme: ThemeDefinition, blur: number, offsetY: number, opacity: number): string {
  const color = hexToRgba(theme.palette.shadow, opacity);
  return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="128%"><feDropShadow dx="0" dy="${offsetY}" stdDeviation="${Math.round(blur / 2)}" flood-color="${color}"/></filter>`;
}

/**
 * Pure, framework-independent native SVG rendering engine for Cardview 2.0.
 * Produces valid, escaped, self-contained XML/SVG without `<foreignObject>`.
 */
export function renderCard(config: CardConfig): RenderResult {
  const profile = normalizeProfile(config.profile);
  const design = config.design ?? {};
  const baseTheme = resolveTheme(design.theme);
  const theme = applyColorOverrides(baseTheme, design.colors);
  const layout = resolveLayout(design.layout);

  // Dimensions clamped safely to layout bounds
  const width = Math.round(
    clampNumber(design.dimensions?.width ?? layout.defaultWidth, layout.minWidth, layout.maxWidth, layout.defaultWidth)
  );
  const height = Math.round(
    clampNumber(design.dimensions?.height ?? layout.defaultHeight, layout.minHeight, layout.maxHeight, layout.defaultHeight)
  );
  const padding = Math.round(
    clampNumber(design.dimensions?.padding ?? layout.defaultPadding, 8, 80, layout.defaultPadding)
  );
  const gap = Math.round(clampNumber(design.dimensions?.gap ?? layout.defaultGap, 4, 60, layout.defaultGap));
  const alignment = design.dimensions?.alignment ?? layout.defaultAlignment;

  const borderRadius = Math.round(
    clampNumber(design.border?.radius ?? theme.border.radius, 0, Math.min(width, height) / 2, theme.border.radius)
  );
  const borderWidth = clampNumber(design.border?.width ?? theme.border.width, 0, 8, theme.border.width);
  const borderColor = sanitizeColor(design.border?.color ?? design.colors?.border, theme.palette.border);
  const borderStyle = design.border?.style ?? theme.border.style;
  const borderOpacity = clampNumber(design.border?.opacity ?? theme.border.opacity, 0, 1, theme.border.opacity);

  const shadowEnabled = design.shadow?.enabled ?? theme.shadow.enabled;
  const shadowBlur = clampNumber(design.shadow?.blur ?? theme.shadow.blur, 0, 48, theme.shadow.blur);
  const shadowOffsetY = clampNumber(design.shadow?.offsetY ?? theme.shadow.offsetY, 0, 24, theme.shadow.offsetY);
  const shadowOpacity = clampNumber(design.shadow?.opacity ?? theme.shadow.opacity, 0, 1, theme.shadow.opacity);

  // Deterministic short prefix so multiple cards embedded on the same HTML page never collide on IDs
  const seed = `${profile.name}|${theme.id}|${layout.id}|${width}x${height}`;
  const idPrefix = `cv${computeEtag(seed).slice(5, 13)}`;

  // Typography
  const embedFonts =
    design.embedFonts ??
    (theme.typography.headingFont === 'embedded' || theme.typography.headingFont === 'display');
  const headingRole = design.typography?.fontFamily ?? theme.typography.headingFont;
  const bodyRole = design.typography?.fontFamily ?? theme.typography.bodyFont;
  const typography = {
    headingFontStack: resolveFontStack(headingRole, embedFonts),
    bodyFontStack: resolveFontStack(bodyRole, embedFonts),
    monoFontStack: resolveFontStack('mono', false),
    nameSize: clampNumber(design.typography?.nameSize ?? 28, 14, 56, 28),
    descriptionSize: clampNumber(design.typography?.descriptionSize ?? 13.5, 9, 24, 13.5),
    nameWeight: clampNumber(design.typography?.nameWeight ?? theme.typography.nameWeight, 300, 900, 700),
    letterSpacing: clampNumber(design.typography?.letterSpacing ?? theme.typography.letterSpacing, -3, 10, -0.4),
    lineHeight: clampNumber(design.typography?.lineHeight ?? 1.45, 1.1, 2.0, 1.45),
    uppercaseName: design.typography?.uppercaseName ?? theme.typography.uppercaseName,
  };

  // Animation
  const animation = compileAnimation(design.animation, theme, width, height, idPrefix);

  // Background
  const background = renderBackground(theme, design.background, width, height, idPrefix, {
    background: design.colors?.background,
    pattern: design.colors?.pattern,
    accent: design.colors?.accent,
  });

  // Component toggles
  const c = config.components ?? {};
  const components: LayoutRenderContext['components'] = {
    avatar: c.avatar ?? true,
    name: c.name ?? true,
    username: c.username ?? true,
    description: c.description ?? true,
    location: c.location ?? true,
    website: c.website ?? true,
    company: c.company ?? true,
    jobTitle: c.jobTitle ?? true,
    status: c.status ?? true,
    availability: c.availability ?? (profile.availability !== 'none'),
    socials: c.socials ?? true,
    skills: c.skills ?? true,
    stats: c.stats ?? true,
    divider: c.divider ?? true,
    verified: c.verified ?? Boolean(profile.verified),
    qr: c.qr ?? false,
    label: c.label ?? true,
    chrome: c.chrome ?? true,
    socialStyle: c.socialStyle ?? theme.icons.style,
    iconColor: sanitizeColor(c.iconColor ?? design.colors?.icon, theme.palette.icon),
  };

  const defs: string[] = [...background.defs, ...animation.defs];
  const clipId = `${idPrefix}-card-clip`;
  const padOut = shadowEnabled ? 12 : 0;
  const outerW = width + padOut * 2;
  const outerH = height + padOut * 2;

  defs.push(
    `<clipPath id="${clipId}"><rect x="0" y="0" width="${width}" height="${height}" rx="${borderRadius}"/></clipPath>`
  );

  let shadowAttr = '';
  if (shadowEnabled) {
    const shId = `${idPrefix}-shadow`;
    defs.push(buildShadowFilter(shId, theme, shadowBlur, shadowOffsetY, shadowOpacity));
    shadowAttr = ` filter="url(#${shId})"`;
  }

  const ctx: LayoutRenderContext = {
    idPrefix,
    width,
    height,
    padding,
    gap,
    avatarSize: Math.round(
      clampNumber(design.avatar?.size ?? layout.defaultAvatarSize, 32, 220, layout.defaultAvatarSize)
    ),
    borderRadius,
    alignment,
    profile,
    theme,
    components,
    typography,
    avatarShape: design.avatar?.shape ?? theme.avatar.shape,
    avatarBorder: design.avatar?.border ?? theme.avatar.ring,
    avatarBorderWidth: clampNumber(design.avatar?.borderWidth ?? theme.avatar.ringWidth, 0, 8, theme.avatar.ringWidth),
    avatarBorderColor: sanitizeColor(design.avatar?.borderColor, theme.palette.accent),
    avatarGlow: design.avatar?.glow ?? theme.avatar.glow,
    animateClass: (slot, index = 0) => animation.getSlotClass(slot, index),
    defs,
  };

  const layoutMarkup = layout.render(ctx);
  const chromeMarkup = renderChrome(ctx);

  // Outer border frame
  let borderMarkup = '';
  if (borderWidth > 0) {
    const dash = borderStyle === 'dashed' ? ' stroke-dasharray="6 4"' : '';
    const glowAttr = borderStyle === 'glow' ? ` filter="drop-shadow(0 0 4px ${hexToRgba(borderColor, 0.5)})"` : '';
    const half = borderWidth / 2;
    borderMarkup = `<rect class="${animation.borderClass}" x="${half}" y="${half}" width="${width - borderWidth}" height="${height - borderWidth}" rx="${Math.max(0, borderRadius - half)}" fill="none" stroke="${borderColor}" stroke-width="${borderWidth}" stroke-opacity="${borderOpacity}"${dash}${glowAttr}/>`;
    if (borderStyle === 'double') {
      const inset = borderWidth + 3;
      borderMarkup += `<rect x="${inset}" y="${inset}" width="${width - inset * 2}" height="${height - inset * 2}" rx="${Math.max(0, borderRadius - inset)}" fill="none" stroke="${borderColor}" stroke-width="0.8" stroke-opacity="${Number((borderOpacity * 0.55).toFixed(2))}"/>`;
    }
  }

  // Embedded font CSS (only when enabled)
  const fontCss = embedFonts ? getEmbeddedFontCss('CV Montserrat') : '';
  const styleBlock = fontCss || animation.css ? `<style>${fontCss}${animation.css}</style>` : '';

  const titleText = `${profile.name}${profile.description ? ` — ${profile.description}` : ''}`;

  const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${outerW}" height="${outerH}" viewBox="0 0 ${outerW} ${outerH}" role="img" aria-label="${escapeXml(titleText)}" class="${animation.rootClass}">
  <title>${escapeXml(titleText)}</title>
  <defs>${defs.join('')}</defs>
  ${styleBlock}
  <g transform="translate(${padOut} ${padOut})">
    <rect x="0" y="0" width="${width}" height="${height}" rx="${borderRadius}" fill="${theme.palette.background}"${shadowAttr}/>
    <g clip-path="url(#${clipId})">
      <g class="${animation.backgroundClass}">${background.markup}</g>
      ${animation.overlays.join('')}
      ${chromeMarkup}
      ${layoutMarkup}
    </g>
    ${borderMarkup}
  </g>
</svg>`;

  const svg = design.optimize === false ? rawSvg : optimizeSvg(rawSvg);
  const bytes = typeof Buffer !== 'undefined' ? Buffer.byteLength(svg, 'utf8') : svg.length;

  return {
    svg,
    width: outerW,
    height: outerH,
    themeId: theme.id,
    layoutId: layout.id,
    animationId: animation.id,
    etag: computeEtag(svg),
    bytes,
  };
}
