export interface UrlValidationResult {
  valid: boolean;
  url?: URL;
  reason?: string;
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata.goog',
  'metadata.azure.internal',
]);

const BLOCKED_HOSTNAME_SUFFIXES = [
  '.local',
  '.localhost',
  '.internal',
  '.home.arpa',
  '.localdomain',
];

function parseIpv4(host: string): number[] | null {
  const parts = host.split('.');
  if (parts.length !== 4) return null;
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums;
}

function isPrivateIpv4(octets: number[]): boolean {
  const a = octets[0] ?? -1;
  const b = octets[1] ?? -1;
  if (a === 0) return true; // 0.0.0.0/8 "this network"
  if (a === 10) return true; // 10.0.0.0/8 RFC1918
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 RFC1918
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 RFC1918
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 192 && b === 0 && (octets[2] ?? -1) === 2) return true; // TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking
  if (a === 198 && b === 51 && (octets[2] ?? -1) === 100) return true; // TEST-NET-2
  if (a === 203 && b === 0 && (octets[2] ?? -1) === 113) return true; // TEST-NET-3
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isPrivateIpv6(rawHost: string): boolean {
  const host = rawHost.replace(/^\[|\]$/g, '').toLowerCase();
  if (!host.includes(':')) return false;

  if (host === '::' || host === '::1') return true;
  if (host.startsWith('fc') || host.startsWith('fd')) return true; // ULA fc00::/7
  if (host.startsWith('fe8') || host.startsWith('fe9') || host.startsWith('fea') || host.startsWith('feb')) {
    return true; // Link-local fe80::/10
  }
  if (host.startsWith('ff')) return true; // Multicast

  // IPv4-mapped IPv6 e.g. ::ffff:127.0.0.1
  if (host.startsWith('::ffff:')) {
    const mapped = host.slice('::ffff:'.length);
    const octets = parseIpv4(mapped);
    if (octets) return isPrivateIpv4(octets);
  }

  // Integer / hex notation inside IPv6
  if (/^::ffff:[0-9a-f]{1,4}:[0-9a-f]{1,4}$/.test(host)) {
    const parts = host.split(':');
    const hi = parseInt(parts[parts.length - 2] ?? '0', 16);
    const lo = parseInt(parts[parts.length - 1] ?? '0', 16);
    const octets = [(hi >> 8) & 255, hi & 255, (lo >> 8) & 255, lo & 255];
    return isPrivateIpv4(octets);
  }

  return false;
}

/**
 * Checks whether a hostname or IP address targets a private, loopback, link-local,
 * metadata, or reserved network. Used to prevent SSRF attacks.
 */
export function isBlockedIpOrHostname(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!lower) return true;

  if (BLOCKED_HOSTNAMES.has(lower)) return true;
  for (const suffix of BLOCKED_HOSTNAME_SUFFIXES) {
    if (lower.endsWith(suffix)) return true;
  }

  // Decimal/hex/octal single-integer IPv4 bypasses (e.g. 2130706433, 0x7f000001)
  if (/^\d+$/.test(lower) || /^0x[0-9a-f]+$/i.test(lower)) {
    return true;
  }

  const ipv4 = parseIpv4(lower);
  if (ipv4 && isPrivateIpv4(ipv4)) return true;

  if (isPrivateIpv6(lower)) return true;

  return false;
}

/**
 * Validates an external URL strictly for safe server-side fetching (HTTP/HTTPS only,
 * no embedded credentials, no private/loopback/metadata targets).
 */
export function validateExternalImageUrl(rawUrl: string): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Empty URL' };
  }
  if (trimmed.length > 2048) {
    return { valid: false, reason: 'URL exceeds maximum length of 2048 characters' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'Invalid URL syntax' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, reason: `Disallowed URL scheme: ${parsed.protocol}` };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: 'URLs with embedded credentials are not allowed' };
  }

  if (isBlockedIpOrHostname(parsed.hostname)) {
    return { valid: false, reason: 'URL targets a blocked or private network host' };
  }

  return { valid: true, url: parsed };
}

/**
 * Validates a user-provided display link (website/social URL).
 * Allows only https://, http://, and mailto: schemes.
 */
export function validatePublicLinkUrl(rawUrl: string): string | undefined {
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  const candidate =
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}
