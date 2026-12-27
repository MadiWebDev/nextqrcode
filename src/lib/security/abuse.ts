import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const BLOCKED_SCHEMES = new Set(['javascript', 'data', 'vbscript', 'file']);

export function isBlockedScheme(url: string): boolean {
  if (typeof url !== 'string') return false;
  const cleaned = url.replace(/[\s\x00-\x1f\x7f]+/g, '');
  const match = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(cleaned);
  if (!match?.[1]) return false;
  return BLOCKED_SCHEMES.has(match[1].toLowerCase());
}

function parseNumericPart(part: string): number | null {
  if (/^0x[0-9a-fA-F]+$/.test(part)) return parseInt(part, 16);
  if (/^0[0-7]+$/.test(part)) return parseInt(part, 8);
  if (/^[0-9]+$/.test(part)) return parseInt(part, 10);
  return null;
}

function parseObfuscatedIPv4(host: string): [number, number, number, number] | null {
  const parts = host.split('.');
  if (parts.length < 1 || parts.length > 4) return null;
  const nums: number[] = [];
  for (const part of parts) {
    const n = parseNumericPart(part);
    if (n === null || n > 0xffffffff) return null;
    nums.push(n);
  }
  const n = parts.length;
  for (let i = 0; i < n - 1; i++) {
    if (nums[i] > 0xff) return null;
  }
  if (nums[n - 1] > 2 ** (8 * (5 - n)) - 1) return null;
  let value: number;
  if (n === 1) value = nums[0];
  else if (n === 2) value = nums[0] * 2 ** 24 + nums[1];
  else if (n === 3) value = nums[0] * 2 ** 24 + nums[1] * 2 ** 8 + nums[2];
  else value = nums[0] * 2 ** 24 + nums[1] * 2 ** 16 + nums[2] * 2 ** 8 + nums[3];
  return [
    Math.floor(value / 2 ** 24) % 256,
    Math.floor(value / 2 ** 16) % 256,
    Math.floor(value / 2 ** 8) % 256,
    value % 256,
  ];
}

function isBlockedOctets(o: [number, number, number, number]): boolean {
  const [a, b] = o;
  return (
    a === 127 ||
    a === 10 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254)
  );
}

export function isPrivateNetworkTarget(url: string): boolean {
  if (typeof url !== 'string') return false;
  let hostname: string;
  try {
    hostname = new URL(url).hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return false;
  }
  if (hostname === 'localhost' || hostname === 'local' || hostname.endsWith('.local')) {
    return true;
  }
  if (hostname.includes(':')) {
    const h = hostname.replace(/^\[|\]$/g, '');
    const groups = h.split(':');
    const expanded = groups.length === 8 && groups.every((g) => /^0*$/.test(g) || g === '1');
    if (h === '::1' || expanded) return true;
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(h);
    if (mapped?.[1]) {
      const octets = parseObfuscatedIPv4(mapped[1]);
      return octets !== null && isBlockedOctets(octets);
    }
    return false;
  }
  const octets = parseObfuscatedIPv4(hostname);
  return octets !== null && isBlockedOctets(octets);
}

export const LOCAL_BLOCKLIST: RegExp[] = [];

export function matchesLocalBlocklist(url: string): boolean {
  if (typeof url !== 'string' || LOCAL_BLOCKLIST.length === 0) return false;
  let hostname: string;
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    return false;
  }
  return LOCAL_BLOCKLIST.some((re) => re.test(hostname));
}

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'is.gd',
  'buff.ly',
  'ow.ly',
  'bitly.com',
  'tiny.cc',
  'shorturl.at',
  'rb.gy',
]);

export function isUrlShortener(url: string): boolean {
  if (typeof url !== 'string') return false;
  let hostname: string;
  try {
    hostname = new URL(url).hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return false;
  }
  return (
    SHORTENER_HOSTS.has(hostname) || [...SHORTENER_HOSTS].some((h) => hostname.endsWith(`.${h}`))
  );
}

export type SafeBrowsingVerdict = 'clean' | 'threat' | 'unavailable';

interface SafeBrowsingResponse {
  matches?: unknown[];
}

export async function checkSafeBrowsing(url: string): Promise<SafeBrowsingVerdict> {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  if (!apiKey) return 'unavailable';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          client: { clientId: 'nextqrcode', clientVersion: '1.0.0' },
          threatInfo: {
            threatTypes: [
              'MALWARE',
              'SOCIAL_ENGINEERING',
              'UNWANTED_SOFTWARE',
              'POTENTIALLY_HARMFUL_APPLICATION',
            ],
            platformTypes: ['ANY_PLATFORM'],
            threatEntryTypes: ['URL'],
            threatEntries: [{ url }],
          },
        }),
        signal: controller.signal,
      }
    );
    if (!res.ok) return 'unavailable';
    const data = (await res.json()) as SafeBrowsingResponse;
    return data && Array.isArray(data.matches) && data.matches.length > 0 ? 'threat' : 'clean';
  } catch {
    return 'unavailable';
  } finally {
    clearTimeout(timeout);
  }
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT;
  if (!salt || typeof ip !== 'string' || ip.trim() === '') return 'unknown';
  const date = new Date().toISOString().slice(0, 10);
  return createHmac('sha256', `${salt}:${date}`).update(ip.trim()).digest('hex');
}

export interface ParsedUserAgent {
  deviceType: 'mobile' | 'tablet' | 'desktop';
  os: 'iOS' | 'Android' | 'Windows' | 'macOS' | 'Linux' | 'Unknown';
  browser: 'Chrome' | 'Safari' | 'Firefox' | 'Edge' | 'Unknown';
}

const TABLET_RE = /ipad|tablet|kindle|silk|playbook|nexus\s*7|nexus\s*10|sm-t\d|gt-p\d/i;
const MOBILE_RE = /iphone|ipod|android.*mobile|mobile|blackberry|iemobile|opera\s*mini|fennec/i;
const IOS_RE = /iphone|ipad|ipod|cpu\s+(?:iphone\s+)?os/i;
const ANDROID_RE = /android/i;
const WINDOWS_RE = /windows\s+nt/i;
const MACOS_RE = /mac\s+os\s+x|macintosh/i;
const LINUX_RE = /linux/i;
const EDGE_RE = /edg(?:e|a|ios)?\/|edge\//i;
const CHROME_RE = /chrome\/|crios\/|chromium\//i;
const FIREFOX_RE = /firefox\/|fxios\//i;
const SAFARI_RE = /safari\//i;

export function parseUserAgent(ua: string): ParsedUserAgent {
  const s = typeof ua === 'string' ? ua : '';
  const deviceType: ParsedUserAgent['deviceType'] = TABLET_RE.test(s)
    ? 'tablet'
    : MOBILE_RE.test(s) || ANDROID_RE.test(s)
      ? 'mobile'
      : 'desktop';
  const os: ParsedUserAgent['os'] = IOS_RE.test(s)
    ? 'iOS'
    : ANDROID_RE.test(s)
      ? 'Android'
      : WINDOWS_RE.test(s)
        ? 'Windows'
        : MACOS_RE.test(s)
          ? 'macOS'
          : LINUX_RE.test(s)
            ? 'Linux'
            : 'Unknown';
  const browser: ParsedUserAgent['browser'] = EDGE_RE.test(s)
    ? 'Edge'
    : CHROME_RE.test(s)
      ? 'Chrome'
      : FIREFOX_RE.test(s)
        ? 'Firefox'
        : SAFARI_RE.test(s)
          ? 'Safari'
          : 'Unknown';
  return { deviceType, os, browser };
}

export function hashPassword(password: string): string {
  return createHash('sha256').update(password, 'utf8').digest('hex');
}

function unlockTokenSecret(): string {
  return process.env.PASSWORD_TOKEN_SECRET || process.env.IP_HASH_SALT || '';
}

export function createUnlockToken(publicId: string): string {
  const secret = unlockTokenSecret();
  if (!secret) return '';
  return createHmac('sha256', secret).update(`unlock:${publicId}`).digest('hex');
}

export function verifyUnlockToken(publicId: string, token: string): boolean {
  const expected = createUnlockToken(publicId);
  if (!expected || typeof token !== 'string' || token === '') return false;
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}
