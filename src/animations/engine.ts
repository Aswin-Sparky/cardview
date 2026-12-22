import type { AnimationOptions, AnimationSpeed, CompiledAnimation, ThemeDefinition } from '../types/index.js';
import { clampNumber } from '../security/escape.js';
import { resolveAnimationPreset } from './presets.js';

const SPEED_MULTIPLIER: Record<AnimationSpeed, number> = {
  slow: 1.6,
  normal: 1,
  fast: 0.6,
};

function wrapReducedMotion(css: string, reducedMotion: boolean): string {
  if (!css || !reducedMotion) return css;
  return `@media (prefers-reduced-motion: no-preference){${css}}`;
}

export function compileAnimation(
  options: AnimationOptions | undefined,
  theme: ThemeDefinition,
  width: number,
  height: number,
  idPrefix: string
): CompiledAnimation {
  const empty: CompiledAnimation = {
    id: 'none',
    css: '',
    defs: [],
    overlays: [],
    rootClass: '',
    borderClass: '',
    backgroundClass: '',
    avatarClass: '',
    titleClass: '',
    contentClass: '',
    accentClass: '',
    getSlotClass: () => '',
  };

  if (options?.disabled) return empty;

  const requestedId = options?.preset ?? theme.defaultAnimation ?? 'fade-in';
  const preset = resolveAnimationPreset(requestedId) ?? resolveAnimationPreset('fade-in');
  if (!preset || preset.id === 'none') return empty;

  const multiplier = SPEED_MULTIPLIER[options?.speed ?? 'normal'] ?? 1;
  const durationMs = clampNumber(
    options?.durationMs ?? Math.round(preset.defaultDurationMs * multiplier),
    150,
    30000,
    preset.defaultDurationMs
  );
  const dur = `${(durationMs / 1000).toFixed(2)}s`;
  const delayMs = clampNumber(options?.delayMs ?? 0, 0, 10000, 0);
  const baseDelay = delayMs / 1000;
  const stagger = options?.stagger !== false;
  const loop = options?.loop !== undefined ? options.loop : preset.isLoop;
  const iter = loop ? 'infinite' : '1';
  const fillMode = loop ? 'both' : 'both';
  const reducedMotion = options?.reducedMotion !== false;

  const cssRules: string[] = [];
  const defs: string[] = [];
  const overlays: string[] = [];

  const p = idPrefix;
  const slotDelay = (index = 0) =>
    stagger ? `${(baseDelay + index * 0.09).toFixed(2)}s` : `${baseDelay.toFixed(2)}s`;

  let borderClass = '';
  let backgroundClass = '';
  let avatarClass = '';
  let titleClass = '';
  const contentClass = '';
  let accentClass = '';

  const getSlotClass = (slot: string, index = 0): string => {
    const idx = Math.min(Math.max(0, Math.floor(index)), 8);
    if (preset.category === 'entrance') {
      return `cv-a-${idx}`;
    }
    if (slot === 'avatar') return avatarClass;
    if (slot === 'title') return titleClass;
    if (slot === 'accent') return accentClass;
    return contentClass;
  };

  switch (preset.id) {
    case 'fade-in': {
      cssRules.push(`
        @keyframes ${p}-fade{0%{opacity:0}100%{opacity:1}}
        .cv-a-0,.cv-a-1,.cv-a-2,.cv-a-3,.cv-a-4,.cv-a-5,.cv-a-6,.cv-a-7,.cv-a-8{animation:${p}-fade ${dur} cubic-bezier(.22,1,.36,1) ${fillMode}}
      `);
      for (let i = 0; i <= 8; i++) {
        cssRules.push(`.cv-a-${i}{animation-delay:${slotDelay(i)}}`);
      }
      break;
    }

    case 'slide-in': {
      cssRules.push(`
        @keyframes ${p}-sl{0%{opacity:0;transform:translateX(-28px)}100%{opacity:1;transform:translateX(0)}}
        @keyframes ${p}-sr{0%{opacity:0;transform:translateX(28px)}100%{opacity:1;transform:translateX(0)}}
        .cv-a-0,.cv-a-1,.cv-a-2,.cv-a-3,.cv-a-4,.cv-a-5,.cv-a-6,.cv-a-7,.cv-a-8{animation:${p}-sl ${dur} cubic-bezier(.22,1,.36,1) ${fillMode}}
        .cv-av{animation:${p}-sr ${dur} cubic-bezier(.22,1,.36,1) ${slotDelay(0)} ${fillMode}}
      `);
      avatarClass = 'cv-av';
      for (let i = 0; i <= 8; i++) {
        cssRules.push(`.cv-a-${i}{animation-delay:${slotDelay(i)}}`);
      }
      break;
    }

    case 'slide-up': {
      cssRules.push(`
        @keyframes ${p}-su{0%{opacity:0;transform:translateY(18px)}100%{opacity:1;transform:translateY(0)}}
        .cv-a-0,.cv-a-1,.cv-a-2,.cv-a-3,.cv-a-4,.cv-a-5,.cv-a-6,.cv-a-7,.cv-a-8{animation:${p}-su ${dur} cubic-bezier(.22,1,.36,1) ${fillMode}}
      `);
      for (let i = 0; i <= 8; i++) {
        cssRules.push(`.cv-a-${i}{animation-delay:${slotDelay(i)}}`);
      }
      break;
    }

    case 'slide-down': {
      cssRules.push(`
        @keyframes ${p}-sd{0%{opacity:0;transform:translateY(-18px)}100%{opacity:1;transform:translateY(0)}}
        .cv-a-0,.cv-a-1,.cv-a-2,.cv-a-3,.cv-a-4,.cv-a-5,.cv-a-6,.cv-a-7,.cv-a-8{animation:${p}-sd ${dur} cubic-bezier(.22,1,.36,1) ${fillMode}}
      `);
      for (let i = 0; i <= 8; i++) {
        cssRules.push(`.cv-a-${i}{animation-delay:${slotDelay(i)}}`);
      }
      break;
    }

    case 'zoom-in': {
      cssRules.push(`
        @keyframes ${p}-zi{0%{opacity:0;transform:scale(.92)}100%{opacity:1;transform:scale(1)}}
        .cv-a-0,.cv-a-1,.cv-a-2,.cv-a-3,.cv-a-4,.cv-a-5,.cv-a-6,.cv-a-7,.cv-a-8{transform-box:fill-box;transform-origin:center;animation:${p}-zi ${dur} cubic-bezier(.22,1,.36,1) ${fillMode}}
      `);
      for (let i = 0; i <= 8; i++) {
        cssRules.push(`.cv-a-${i}{animation-delay:${slotDelay(i)}}`);
      }
      break;
    }

    case 'scale-reveal': {
      cssRules.push(`
        @keyframes ${p}-sr2{0%{opacity:0;transform:scale(.86) translateY(8px)}65%{opacity:1;transform:scale(1.02) translateY(0)}100%{opacity:1;transform:scale(1) translateY(0)}}
        .cv-a-0,.cv-a-1,.cv-a-2,.cv-a-3,.cv-a-4,.cv-a-5,.cv-a-6,.cv-a-7,.cv-a-8{transform-box:fill-box;transform-origin:center;animation:${p}-sr2 ${dur} cubic-bezier(.22,1,.36,1) ${fillMode}}
      `);
      for (let i = 0; i <= 8; i++) {
        cssRules.push(`.cv-a-${i}{animation-delay:${slotDelay(i)}}`);
      }
      break;
    }

    case 'blur-reveal': {
      cssRules.push(`
        @keyframes ${p}-br{0%{opacity:0;filter:blur(8px)}100%{opacity:1;filter:blur(0)}}
        .cv-a-0,.cv-a-1,.cv-a-2,.cv-a-3,.cv-a-4,.cv-a-5,.cv-a-6,.cv-a-7,.cv-a-8{animation:${p}-br ${dur} ease-out ${fillMode}}
      `);
      for (let i = 0; i <= 8; i++) {
        cssRules.push(`.cv-a-${i}{animation-delay:${slotDelay(i)}}`);
      }
      break;
    }

    case 'typewriter': {
      cssRules.push(`
        @keyframes ${p}-tw{0%{clip-path:inset(0 100% 0 0);opacity:1}100%{clip-path:inset(0 0 0 0);opacity:1}}
        @keyframes ${p}-fade{0%{opacity:0}100%{opacity:1}}
        .cv-a-0{animation:${p}-tw ${dur} steps(24,end) ${baseDelay.toFixed(2)}s ${fillMode}}
        .cv-a-1,.cv-a-2,.cv-a-3,.cv-a-4,.cv-a-5,.cv-a-6,.cv-a-7,.cv-a-8{animation:${p}-fade .65s ease-out ${fillMode}}
      `);
      for (let i = 1; i <= 8; i++) {
        cssRules.push(`.cv-a-${i}{animation-delay:${(baseDelay + 0.45 + i * 0.1).toFixed(2)}s}`);
      }
      break;
    }

    case 'border-glow': {
      borderClass = 'cv-bd-glow';
      cssRules.push(`
        @keyframes ${p}-bglow{0%,100%{stroke-opacity:.45;filter:brightness(1)}50%{stroke-opacity:1;filter:brightness(1.25)}}
        .cv-bd-glow{animation:${p}-bglow ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'neon-pulse': {
      borderClass = 'cv-bd-neon';
      accentClass = 'cv-ac-neon';
      cssRules.push(`
        @keyframes ${p}-neon{0%,100%{opacity:.65}50%{opacity:1}}
        .cv-bd-neon,.cv-ac-neon{animation:${p}-neon ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'breathing-glow': {
      cssRules.push(`
        @keyframes ${p}-breath{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:.95;transform:scale(1.06)}}
        .cv-bg-glow{transform-box:fill-box;transform-origin:center;animation:${p}-breath ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'floating': {
      avatarClass = 'cv-float';
      accentClass = 'cv-float';
      cssRules.push(`
        @keyframes ${p}-flt{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        .cv-float{animation:${p}-flt ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'orbiting': {
      cssRules.push(`
        @keyframes ${p}-orb{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        .cv-bg-orbit{transform-box:fill-box;transform-origin:center;animation:${p}-orb ${dur} linear ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'particles': {
      cssRules.push(`
        @keyframes ${p}-pt{0%,100%{transform:translate(0,0);opacity:.7}50%{transform:translate(4px,-8px);opacity:1}}
        .cv-bg-particles{animation:${p}-pt ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'aurora-motion': {
      cssRules.push(`
        @keyframes ${p}-aur{0%,100%{transform:translateX(-18px) translateY(0)}50%{transform:translateX(18px) translateY(6px)}}
        .cv-bg-aurora{animation:${p}-aur ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'background-parallax': {
      backgroundClass = 'cv-bg-par';
      cssRules.push(`
        @keyframes ${p}-par{0%,100%{transform:translateX(0) scale(1.04)}50%{transform:translateX(-14px) scale(1.04)}}
        .cv-bg-par{transform-box:fill-box;transform-origin:center;animation:${p}-par ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'wave-motion': {
      cssRules.push(`
        @keyframes ${p}-wv{0%,100%{transform:translateX(0) scaleY(1)}50%{transform:translateX(-12px) scaleY(1.05)}}
        .cv-bg-waves{transform-box:fill-box;transform-origin:bottom center;animation:${p}-wv ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'gradient-flow': {
      backgroundClass = 'cv-bg-gf';
      cssRules.push(`
        @keyframes ${p}-gf{0%,100%{filter:hue-rotate(0deg)}50%{filter:hue-rotate(24deg)}}
        .cv-bg-gf{animation:${p}-gf ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'rotating-gradient': {
      const gradId = `${p}-rot-g`;
      defs.push(
        `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${theme.palette.accent}" stop-opacity="0.22"/>
          <stop offset="50%" stop-color="${theme.palette.secondaryAccent}" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="${theme.palette.accent}" stop-opacity="0"/>
        </linearGradient>`
      );
      const size = Math.round(Math.max(width, height) * 1.4);
      overlays.push(
        `<rect class="cv-rot-g" x="${Math.round((width - size) / 2)}" y="${Math.round((height - size) / 2)}" width="${size}" height="${size}" fill="url(#${gradId})" opacity="0.65"/>`
      );
      cssRules.push(`
        @keyframes ${p}-rg{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        .cv-rot-g{transform-origin:${width / 2}px ${height / 2}px;animation:${p}-rg ${dur} linear ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'shimmer': {
      const shimId = `${p}-shim`;
      defs.push(
        `<linearGradient id="${shimId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="50%" stop-color="#ffffff" stop-opacity="${theme.isDark ? '0.11' : '0.32'}"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>`
      );
      const bandW = Math.round(width * 0.36);
      overlays.push(
        `<rect class="cv-shim" x="${-bandW}" y="${-height}" width="${bandW}" height="${height * 3}" fill="url(#${shimId})" transform="skewX(-22)"/>`
      );
      cssRules.push(`
        @keyframes ${p}-sh{0%{transform:skewX(-22deg) translateX(0)}100%{transform:skewX(-22deg) translateX(${width + bandW * 2}px)}}
        .cv-shim{animation:${p}-sh ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'spotlight': {
      const spotId = `${p}-spot`;
      defs.push(
        `<radialGradient id="${spotId}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${theme.palette.accent}" stop-opacity="${theme.isDark ? '0.2' : '0.14'}"/>
          <stop offset="100%" stop-color="${theme.palette.accent}" stop-opacity="0"/>
        </radialGradient>`
      );
      const r = Math.round(Math.max(width, height) * 0.38);
      overlays.push(
        `<circle class="cv-spot" cx="${Math.round(width * 0.25)}" cy="${Math.round(height * 0.5)}" r="${r}" fill="url(#${spotId})"/>`
      );
      cssRules.push(`
        @keyframes ${p}-sp{0%,100%{transform:translateX(0)}50%{transform:translateX(${Math.round(width * 0.5)}px)}}
        .cv-spot{animation:${p}-sp ${dur} ease-in-out ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'scanline': {
      const scanId = `${p}-scan`;
      defs.push(
        `<linearGradient id="${scanId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${theme.palette.accent}" stop-opacity="0"/>
          <stop offset="50%" stop-color="${theme.palette.accent}" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${theme.palette.accent}" stop-opacity="0"/>
        </linearGradient>`
      );
      overlays.push(
        `<rect class="cv-scan" x="0" y="-40" width="${width}" height="40" fill="url(#${scanId})"/>`
      );
      cssRules.push(`
        @keyframes ${p}-sc{0%{transform:translateY(0)}100%{transform:translateY(${height + 80}px)}}
        .cv-scan{animation:${p}-sc ${dur} linear ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }

    case 'glitch': {
      titleClass = 'cv-gl';
      cssRules.push(`
        @keyframes ${p}-gl{0%,92%,100%{transform:translate(0,0);opacity:1}93%{transform:translate(-2px,1px);opacity:.88}94%{transform:translate(2px,-1px);opacity:1}95%{transform:translate(-1px,-1px);opacity:.92}96%{transform:translate(0,0);opacity:1}}
        .cv-gl{animation:${p}-gl ${dur} steps(1,end) ${baseDelay.toFixed(2)}s ${iter}}
      `);
      break;
    }
  }

  return {
    id: preset.id,
    css: wrapReducedMotion(cssRules.join(''), reducedMotion),
    defs,
    overlays,
    rootClass: `cv-anim-${preset.id}`,
    borderClass,
    backgroundClass,
    avatarClass,
    titleClass,
    contentClass,
    accentClass,
    getSlotClass,
  };
}
