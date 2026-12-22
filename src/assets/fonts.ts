import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

interface EmbeddedFonts {
  regular: string | null;
  bold: string | null;
}

let cachedFonts: EmbeddedFonts | null = null;

function findFontsDir(): string | null {
  const candidates: string[] = [];

  try {
    const currentDir = dirname(fileURLToPath(import.meta.url));
    candidates.push(resolve(currentDir, '../../fonts'));
    candidates.push(resolve(currentDir, '../fonts'));
  } catch {
    // Edge / non-file runtime fallback
  }

  if (typeof process !== 'undefined' && typeof process.cwd === 'function') {
    candidates.push(resolve(process.cwd(), 'fonts'));
  }

  for (const dir of candidates) {
    if (existsSync(resolve(dir, 'montserrat-v15-latin-regular.woff2'))) {
      return dir;
    }
  }
  return null;
}

function loadEmbeddedFonts(): EmbeddedFonts {
  if (cachedFonts) return cachedFonts;

  try {
    const dir = findFontsDir();
    if (!dir) {
      cachedFonts = { regular: null, bold: null };
      return cachedFonts;
    }

    const regularPath = resolve(dir, 'montserrat-v15-latin-regular.woff2');
    const boldPath = resolve(dir, 'montserrat-v15-latin-700.woff2');

    cachedFonts = {
      regular: existsSync(regularPath) ? readFileSync(regularPath).toString('base64') : null,
      bold: existsSync(boldPath) ? readFileSync(boldPath).toString('base64') : null,
    };
  } catch {
    cachedFonts = { regular: null, bold: null };
  }

  return cachedFonts;
}

/**
 * Generates `@font-face` CSS for bundled Montserrat WOFF2 fonts.
 * Returns an empty string in edge runtimes without filesystem access.
 */
export function getEmbeddedFontCss(familyName = 'CV Montserrat'): string {
  const fonts = loadEmbeddedFonts();
  const rules: string[] = [];

  if (fonts.regular) {
    rules.push(
      `@font-face{font-family:'${familyName}';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;charset=utf-8;base64,${fonts.regular}) format('woff2');}`
    );
  }
  if (fonts.bold) {
    rules.push(
      `@font-face{font-family:'${familyName}';font-style:normal;font-weight:700;font-display:swap;src:url(data:font/woff2;charset=utf-8;base64,${fonts.bold}) format('woff2');}`
    );
  }

  return rules.join('');
}

export function hasEmbeddedFonts(): boolean {
  const fonts = loadEmbeddedFonts();
  return Boolean(fonts.regular && fonts.bold);
}
