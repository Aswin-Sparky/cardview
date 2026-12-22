import type { RenderResult } from '../types/index.js';
import { LruCache } from './lru-cache.js';

export interface CachePolicy {
  maxEntries: number;
  ttlMs: number;
  publicMaxAgeSeconds: number;
  staleWhileRevalidateSeconds: number;
}

export const DEFAULT_CACHE_POLICY: CachePolicy = {
  maxEntries: 500,
  ttlMs: 10 * 60 * 1000, // 10 minutes in-memory
  publicMaxAgeSeconds: 3600, // 1 hour CDN/browser cache
  staleWhileRevalidateSeconds: 86400, // 24 hours SWR
};

/**
 * Computes a fast, deterministic FNV-1a 64-bit hex ETag compatible with both
 * Node.js and Cloudflare Workers (no node:crypto requirement).
 */
export function computeEtag(content: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < content.length; i++) {
    const ch = content.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const len = content.length.toString(16);
  return `"cv2-${part1}${part2}-${len}"`;
}

export function buildCacheControlHeader(policy: CachePolicy = DEFAULT_CACHE_POLICY): string {
  return `public, max-age=${policy.publicMaxAgeSeconds}, s-maxage=${policy.publicMaxAgeSeconds}, stale-while-revalidate=${policy.staleWhileRevalidateSeconds}`;
}

export class ResponseCache {
  private readonly cache: LruCache<string, RenderResult>;
  readonly policy: CachePolicy;

  constructor(policy: Partial<CachePolicy> = {}) {
    this.policy = { ...DEFAULT_CACHE_POLICY, ...policy };
    this.cache = new LruCache<string, RenderResult>({
      maxEntries: this.policy.maxEntries,
      ttlMs: this.policy.ttlMs,
    });
  }

  get(key: string): RenderResult | undefined {
    return this.cache.get(key);
  }

  set(key: string, result: RenderResult): void {
    this.cache.set(key, result);
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }
}

export const defaultResponseCache = new ResponseCache();
