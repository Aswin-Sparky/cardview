const XML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/**
 * Escapes untrusted text for safe insertion into SVG/XML text nodes and attributes.
 * Also strips forbidden XML 1.0 control characters.
 */
export function escapeXml(value: string): string {
  // Strip C0 control chars except tab (0x09), LF (0x0A), CR (0x0D)
  // eslint-disable-next-line no-control-regex
  const cleaned = value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  return cleaned.replace(/[&<>"']/g, (ch) => XML_ESCAPE_MAP[ch] ?? ch);
}

/**
 * Escapes an identifier for safe use inside SVG id="" attributes and url(#id) references.
 */
export function sanitizeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'cv';
}

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const RGB_COLOR_RE =
  /^rgba?\(\s*(?:25[0-5]|2[0-4]\d|1?\d?\d)\s*,\s*(?:25[0-5]|2[0-4]\d|1?\d?\d)\s*,\s*(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/;
const HSL_COLOR_RE =
  /^hsla?\(\s*(?:\d{1,3}(?:\.\d+)?)\s*,\s*(?:\d{1,3}(?:\.\d+)?)%\s*,\s*(?:\d{1,3}(?:\.\d+)?)%(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/;
const NAMED_COLOR_RE = /^[a-zA-Z]{3,20}$/;

/**
 * Validates and normalizes a CSS/SVG color value to prevent CSS/SVG injection.
 * Supports `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, `hsl()`, `hsla()`,
 * `transparent`, `currentColor`, and simple alphabetic named colors.
 */
export function sanitizeColor(input: string | undefined, fallback: string): string {
  if (!input) return fallback;
  const trimmed = input.trim();
  if (!trimmed) return fallback;

  // Support legacy hex values passed without `#` (e.g. "ecf0f1" or "000")
  if (/^(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
    return `#${trimmed}`;
  }

  if (
    HEX_COLOR_RE.test(trimmed) ||
    RGB_COLOR_RE.test(trimmed) ||
    HSL_COLOR_RE.test(trimmed) ||
    NAMED_COLOR_RE.test(trimmed)
  ) {
    return trimmed;
  }

  return fallback;
}

/**
 * Ensures a numeric value is finite and clamped within [min, max].
 */
export function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/**
 * Strips characters that could break out of a CSS declaration or SVG style block.
 */
export function sanitizeCssValue(value: string): string {
  return value.replace(/[<>{};"'\\`]|url\s*\(|expression\s*\(|@import/gi, '').trim();
}

/**
 * Validates a safe data URI for embedded images (only raster image types allowed — blocks SVG script payloads).
 */
export function isSafeImageDataUri(value: string): boolean {
  return /^data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,[A-Za-z0-9+/=\s]+$/i.test(value.trim());
}

/**
 * Converts a hex color + opacity (0..1) into rgba() or returns input if not 3/6-digit hex.
 */
export function hexToRgba(hex: string, alpha: number): string {
  const a = clampNumber(alpha, 0, 1, 1);
  const normalized = hex.trim();
  if (/^#[0-9a-fA-F]{3}$/.test(normalized)) {
    const r = parseInt((normalized[1] ?? '0') + (normalized[1] ?? '0'), 16);
    const g = parseInt((normalized[2] ?? '0') + (normalized[2] ?? '0'), 16);
    const b = parseInt((normalized[3] ?? '0') + (normalized[3] ?? '0'), 16);
    return `rgba(${r},${g},${b},${Number(a.toFixed(3))})`;
  }
  if (/^#[0-9a-fA-F]{6}$/.test(normalized)) {
    const r = parseInt(normalized.slice(1, 3), 16);
    const g = parseInt(normalized.slice(3, 5), 16);
    const b = parseInt(normalized.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${Number(a.toFixed(3))})`;
  }
  return normalized;
}
