import { LruCache } from '../cache/lru-cache.js';
import { isSafeImageDataUri } from '../security/escape.js';
import { validateExternalImageUrl } from '../security/url.js';

export interface ImageFetchOptions {
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
  fetchImpl?: typeof fetch;
}

export interface FetchedImage {
  dataUri: string;
  contentType: string;
  bytes: number;
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
  'image/avif',
]);

const DEFAULT_TIMEOUT_MS = 4000;
const DEFAULT_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const DEFAULT_MAX_REDIRECTS = 3;

const imageCache = new LruCache<string, FetchedImage>({
  maxEntries: 250,
  ttlMs: 30 * 60 * 1000, // 30 minutes
});

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(buffer).toString('base64');
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary);
}

function normalizeMimeType(header: string | null): string | null {
  if (!header) return null;
  const mime = header.split(';')[0]?.trim().toLowerCase() ?? '';
  if (ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
    return mime === 'image/jpg' ? 'image/jpeg' : mime;
  }
  return null;
}

function sniffMimeType(bytes: Uint8Array): string | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png';
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return 'image/gif';
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

/**
 * Safely fetches an external avatar image and encodes it as a base64 raster data URI.
 * Enforces SSRF protection, redirect validation, MIME allow-listing, size cap, timeout, and LRU caching.
 */
export async function fetchSafeImageAsDataUri(
  rawUrl: string,
  options: ImageFetchOptions = {}
): Promise<FetchedImage> {
  const trimmed = rawUrl.trim();

  if (trimmed.startsWith('data:')) {
    if (!isSafeImageDataUri(trimmed)) {
      throw new Error('Unsupported or unsafe image data URI');
    }
    const mimeMatch = trimmed.match(/^data:(image\/[a-z0-9.+-]+);base64,/i);
    const contentType = mimeMatch?.[1]?.toLowerCase() ?? 'image/png';
    return { dataUri: trimmed, contentType, bytes: trimmed.length };
  }

  const cached = imageCache.get(trimmed);
  if (cached) return cached;

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const maxRedirects = options.maxRedirects ?? DEFAULT_MAX_REDIRECTS;
  const fetchFn = options.fetchImpl ?? globalThis.fetch;

  let currentUrl = trimmed;
  let response: Response | null = null;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const check = validateExternalImageUrl(currentUrl);
    if (!check.valid || !check.url) {
      throw new Error(check.reason ?? 'Invalid image URL');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      response = await fetchFn(check.url.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          Accept: 'image/png,image/jpeg,image/webp,image/gif,image/avif;q=0.9,*/*;q=0.1',
          'User-Agent': 'Cardview/2.0',
        },
      });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error(`Image request timed out after ${timeoutMs}ms`);
      }
      throw new Error('Failed to fetch remote image');
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        throw new Error('Image redirect missing Location header');
      }
      if (hop === maxRedirects) {
        throw new Error('Too many image redirects');
      }
      currentUrl = new URL(location, check.url).toString();
      continue;
    }

    break;
  }

  if (!response || !response.ok) {
    throw new Error(`Image fetch failed with status ${response?.status ?? 'unknown'}`);
  }

  const contentLengthHeader = response.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredSize = Number(contentLengthHeader);
    if (Number.isFinite(declaredSize) && declaredSize > maxBytes) {
      throw new Error(`Image exceeds maximum allowed size of ${maxBytes} bytes`);
    }
  }

  const arrayBuffer = await response.arrayBuffer();
  if (arrayBuffer.byteLength === 0) {
    throw new Error('Remote image response was empty');
  }
  if (arrayBuffer.byteLength > maxBytes) {
    throw new Error(`Image exceeds maximum allowed size of ${maxBytes} bytes`);
  }

  const bytes = new Uint8Array(arrayBuffer);
  const headerMime = normalizeMimeType(response.headers.get('content-type'));
  const sniffedMime = sniffMimeType(bytes);
  const contentType = sniffedMime ?? headerMime;

  if (!contentType) {
    throw new Error('Unsupported image format; only PNG, JPEG, GIF, WebP, and AVIF are allowed');
  }

  const dataUri = `data:${contentType};base64,${arrayBufferToBase64(arrayBuffer)}`;
  const fetched: FetchedImage = { dataUri, contentType, bytes: arrayBuffer.byteLength };
  imageCache.set(trimmed, fetched);
  return fetched;
}

export function clearImageCache(): void {
  imageCache.clear();
}
