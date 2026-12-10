import crypto from 'crypto';
import net from 'net';
import dns from 'dns/promises';
import path from 'path';

export const ALLOWED_SOURCES = new Set([
  'contact',
  'start-project',
  'calculator',
  'website'
]);

export const PUBLIC_PAGES = new Set([
  '/',
  '/index.html',
  '/index',
  '/services.html',
  '/services',
  '/service.html',
  '/service',
  '/work.html',
  '/work',
  '/case-study.html',
  '/case-study',
  '/about.html',
  '/about',
  '/process.html',
  '/process',
  '/insights.html',
  '/insights',
  '/post.html',
  '/post',
  '/calculator.html',
  '/calculator',
  '/faq.html',
  '/faq',
  '/contact.html',
  '/contact',
  '/start-project.html',
  '/start-project',
  '/admin.html',
  '/admin',
  '/admin-login.html',
  '/admin-login'
]);

export const PUBLIC_ROOT_FILES = new Set([
  '/robots.txt',
  '/sitemap.xml'
]);

export const PUBLIC_PREFIXES = [
  '/assets/',
  '/vendor/three/',
  '/vendor/jspdf/',
  '/vendor/html2canvas/'
];

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]{2,63}$/;
const TELEGRAM_TOKEN_RE = /^\d{5,16}:[A-Za-z0-9_-]{20,80}$/;

export function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function cleanSingleLine(value, maxLen = 200) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function cleanMultiline(value, maxLen = 4000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeEstimate(raw) {
  if (!isPlainObject(raw)) return null;

  const num = (v, max = 1e9) => {
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0 || n > max) return 0;
    return Math.round(n);
  };

  const features = Array.isArray(raw.features)
    ? raw.features
        .slice(0, 20)
        .map((item) => cleanSingleLine(item, 120))
        .filter(Boolean)
    : [];

  const rawBreakdown = isPlainObject(raw.breakdown) ? raw.breakdown : {};

  return {
    currency: 'DZD',
    total_dzd: num(raw.total_dzd),
    total_formatted: cleanSingleLine(raw.total_formatted, 60),
    timeline: cleanSingleLine(raw.timeline, 60),
    project_type: cleanSingleLine(raw.project_type, 120),
    size: cleanSingleLine(raw.size, 120),
    complexity: cleanSingleLine(raw.complexity, 120),
    delivery: cleanSingleLine(raw.delivery, 120),
    features,
    breakdown: {
      base_dzd: num(rawBreakdown.base_dzd),
      pages_dzd: num(rawBreakdown.pages_dzd),
      features_dzd: num(rawBreakdown.features_dzd),
      subtotal_dzd: num(rawBreakdown.subtotal_dzd),
      complexity_adjusted_dzd: num(rawBreakdown.complexity_adjusted_dzd),
      delivery_adjusted_dzd: num(rawBreakdown.delivery_adjusted_dzd)
    },
    created_at: cleanSingleLine(raw.created_at, 40)
  };
}

export function sanitizeInquiryPayload(payload) {
  if (!isPlainObject(payload)) {
    return { ok: false, error: 'Invalid JSON request body.' };
  }

  const name = cleanSingleLine(payload.name, 140);
  const email = cleanSingleLine(payload.email, 160).toLowerCase();

  if (!name || !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Valid name and email are required.' };
  }

  const rawSource = cleanSingleLine(payload.source, 60).toLowerCase();
  const source = ALLOWED_SOURCES.has(rawSource) ? rawSource : 'website';

  const rawMsg =
    typeof payload.message === 'string'
      ? payload.message
      : typeof payload.description === 'string'
      ? payload.description
      : typeof payload.notes === 'string'
      ? payload.notes
      : '';

  return {
    ok: true,
    record: {
      id: `nw_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
      source,
      name,
      email,
      phone: cleanSingleLine(payload.phone, 60),
      company: cleanSingleLine(payload.company, 140),
      country: cleanSingleLine(payload.country, 100),
      subject: cleanSingleLine(payload.subject, 200),
      message: cleanMultiline(rawMsg, 6000),
      projectType: cleanSingleLine(payload.projectType, 120),
      packageName: cleanSingleLine(payload.packageName, 200),
      services: cleanSingleLine(payload.services, 240),
      budget: cleanSingleLine(payload.budget, 100),
      timeline: cleanSingleLine(payload.timeline, 100),
      extra: cleanMultiline(payload.extra, 1000),
      estimate: sanitizeEstimate(payload.estimate),
      receivedAt: new Date().toISOString()
    }
  };
}

export function isPublicAssetPath(reqPath) {
  if (typeof reqPath !== 'string' || !reqPath) return false;
  if (reqPath.includes('\0') || reqPath.includes('\\')) return false;

  let decoded;
  try {
    decoded = decodeURIComponent(reqPath);
  } catch {
    return false;
  }

  if (decoded.includes('\0') || decoded.includes('\\')) return false;

  const normalized = path.posix.normalize(decoded);
  if (!normalized.startsWith('/')) return false;
  if (normalized.includes('/..') || normalized === '/..') return false;

  const segments = normalized.split('/').filter(Boolean);
  for (const seg of segments) {
    if (seg === '.' || seg === '..' || seg.startsWith('.')) {
      return false;
    }
  }

  const lower = normalized.toLowerCase();
  if (PUBLIC_PAGES.has(lower) || PUBLIC_ROOT_FILES.has(lower)) {
    return true;
  }

  return PUBLIC_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

export function extractAdminKey(headers) {
  if (!headers || typeof headers !== 'object') return '';
  const direct = headers['x-admin-key'];
  if (typeof direct === 'string' && direct.trim()) {
    return direct.trim();
  }
  const auth = headers.authorization;
  if (typeof auth === 'string') {
    const match = /^Bearer\s+(.+)$/i.exec(auth.trim());
    if (match && match[1]) return match[1].trim();
  }
  return '';
}

export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function isPrivateOrReservedIp(ip) {
  if (!ip || typeof ip !== 'string') return true;
  const clean = ip.replace(/^\[|\]$/g, '').split('%')[0].toLowerCase();

  if (clean.startsWith('::ffff:')) {
    const mapped = clean.slice(7);
    if (net.isIPv4(mapped)) return isPrivateOrReservedIp(mapped);
  }

  const ver = net.isIP(clean);
  if (ver === 4) {
    const parts = clean.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 192 && b === 0 && (parts[2] === 0 || parts[2] === 2)) return true;
    if (a >= 224) return true;
    return false;
  }

  if (ver === 6) {
    if (clean === '::' || clean === '::1') return true;
    const firstHextet = parseInt(clean.split(':')[0] || '0', 16);
    if (Number.isNaN(firstHextet)) return true;
    if ((firstHextet & 0xfe00) === 0xfc00) return true; // fc00::/7 ULA
    if ((firstHextet & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
    if ((firstHextet & 0xff00) === 0xff00) return true; // ff00::/8 multicast
    return false;
  }

  return true;
}

export function isSafeWebhookUrlSync(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password) return false;

  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!host) return false;

  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localdomain') ||
    host === 'metadata.google.internal' ||
    host === 'metadata'
  ) {
    return false;
  }

  if (net.isIP(host)) {
    return !isPrivateOrReservedIp(host);
  }

  return true;
}

export async function isSafeWebhookUrl(rawUrl) {
  if (!isSafeWebhookUrlSync(rawUrl)) return false;
  const parsed = new URL(rawUrl.trim());
  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) return !isPrivateOrReservedIp(host);

  try {
    const records = await dns.lookup(host, { all: true });
    if (!records || records.length === 0) return false;
    return records.every((rec) => !isPrivateOrReservedIp(rec.address));
  } catch {
    return false;
  }
}

export function isValidTelegramConfig(token, chatId) {
  return (
    typeof token === 'string' &&
    typeof chatId === 'string' &&
    TELEGRAM_TOKEN_RE.test(token.trim()) &&
    /^-?\d{3,20}$/.test(chatId.trim())
  );
}

export function createRateLimiter({ windowMs = 10 * 60 * 1000, max = 15, maxEntries = 2000 } = {}) {
  const buckets = new Map();

  return function checkLimit(key, now = Date.now()) {
    const k = String(key || 'unknown').slice(0, 128);
    if (buckets.size > maxEntries) {
      for (const [entryKey, entry] of buckets) {
        if (now - entry.start >= windowMs) buckets.delete(entryKey);
      }
      if (buckets.size > maxEntries) buckets.clear();
    }

    const current = buckets.get(k);
    if (!current || now - current.start >= windowMs) {
      buckets.set(k, { count: 1, start: now });
      return { allowed: true, remaining: max - 1 };
    }

    if (current.count >= max) {
      return {
        allowed: false,
        retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - current.start)) / 1000))
      };
    }

    current.count += 1;
    return { allowed: true, remaining: max - current.count };
  };
}
