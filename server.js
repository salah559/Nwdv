import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  isPublicAssetPath,
  isSafeWebhookUrl,
  isValidTelegramConfig,
  sanitizeInquiryPayload,
  createRateLimiter
} from './lib/security.js';
import authHandler from './api/auth.js';
import adminContentHandler from './api/admin-content.js';
import {
  authorizeAdminRequest,
  fetchInquiriesFromPostgres,
  getHealthSummary,
  persistInquiryToPostgres,
  validateBackendEnv
} from './lib/supabase-backend.js';

const envValidation = validateBackendEnv();
for (const warning of envValidation.warnings) {
  console.warn(`[env] ${warning}`);
}
if (!envValidation.valid && envValidation.errors.length > 0) {
  console.error(`[env] ${envValidation.errors.join(' ')}`);
  if (envValidation.isProduction || envValidation.isVercel) {
    throw new Error(`Invalid server environment configuration: ${envValidation.errors.join(' ')}`);
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const DATA_DIR = path.join(__dirname, 'data');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');

const inquiryRateLimit = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 15 });

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
});

app.use(express.json({ limit: '64kb' }));

app.use((err, _req, res, next) => {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: 'Request payload is too large.' });
  }
  if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
    return res.status(400).json({ ok: false, error: 'Malformed JSON request body.' });
  }
  return next(err);
});

let inquiries = [];
let writeChain = Promise.resolve();

async function loadInquiries() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(INQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      inquiries = parsed.slice(0, 500);
    }
  } catch (err) {
    if (err && err.code !== 'ENOENT') {
      console.warn('Could not load saved inquiries:', err.message);
    }
    inquiries = [];
  }
}

function saveInquiries() {
  const snapshot = JSON.stringify(inquiries, null, 2);
  writeChain = writeChain
    .then(async () => {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmpFile = `${INQUIRIES_FILE}.tmp`;
      await fs.writeFile(tmpFile, snapshot, 'utf8');
      await fs.rename(tmpFile, INQUIRIES_FILE);
    })
    .catch((err) => {
      console.warn('Failed to persist inquiries:', err.message);
    });
  return writeChain;
}

async function dispatchNotifications(record) {
  const tgToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const tgChatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  const webhookUrl = (process.env.INQUIRY_WEBHOOK_URL || '').trim();

  if (isValidTelegramConfig(tgToken, tgChatId)) {
    const lines = [
      `New NovaWeb Inquiry (${record.source})`,
      `ID: ${record.id}`,
      `Name: ${record.name}`,
      `Email: ${record.email}`,
      record.phone ? `Phone: ${record.phone}` : null,
      record.company ? `Company: ${record.company}` : null,
      record.projectType ? `Project: ${record.projectType}` : null,
      record.packageName ? `Package: ${record.packageName}` : null,
      record.budget ? `Budget: ${record.budget}` : null,
      record.subject ? `Subject: ${record.subject}` : null,
      record.message ? `Message: ${record.message.slice(0, 500)}` : null
    ].filter(Boolean);

    try {
      await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: tgChatId, text: lines.join('\n') }),
        redirect: 'manual',
        signal: AbortSignal.timeout(5000)
      });
    } catch (err) {
      console.warn('Telegram notification failed:', err.message);
    }
  }

  if (webhookUrl) {
    try {
      const safe = await isSafeWebhookUrl(webhookUrl);
      if (!safe) {
        console.warn('Blocked unsafe webhook URL target.');
        return;
      }
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'novaweb.inquiry.created', inquiry: record }),
        redirect: 'manual',
        signal: AbortSignal.timeout(5000)
      });
    } catch (err) {
      console.warn('Webhook notification failed:', err.message);
    }
  }
}

app.use('/api/auth', authHandler);
app.all('/api/admin/invitations', authHandler);
app.use('/api/admin', adminContentHandler);

app.get('/api/health', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const summary = await getHealthSummary();
  return res.status(summary.ok ? 200 : 503).json(summary);
});

app.post('/api/inquiries', async (req, res) => {
  const rateCheck = inquiryRateLimit(req.ip);
  if (!rateCheck.allowed) {
    res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
    return res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });
  }

  const result = sanitizeInquiryPayload(req.body);
  if (!result.ok) {
    return res.status(400).json({ ok: false, error: result.error });
  }

  const record = result.record;
  let savedToDb = false;
  try {
    savedToDb = await persistInquiryToPostgres(record);
  } catch (err) {
    console.error('Failed to persist inquiry to PostgreSQL:', err && err.message ? err.message : err);
    return res.status(503).json({ ok: false, error: 'Database storage temporarily unavailable.' });
  }

  if (!savedToDb) {
    inquiries.unshift(record);
    if (inquiries.length > 500) inquiries.length = 500;
    await saveInquiries();
  }

  void dispatchNotifications(record);

  return res.status(201).json({
    ok: true,
    id: record.id,
    receivedAt: record.receivedAt
  });
});

app.get('/api/inquiries', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const authResult = await authorizeAdminRequest(req.headers, { requiredPermission: 'leads.read' });
  if (!authResult.authorized) {
    return res.status(authResult.status).json({ ok: false, error: authResult.error });
  }

  try {
    const dbRows = await fetchInquiriesFromPostgres(250);
    if (dbRows !== null) {
      return res.json({
        ok: true,
        count: dbRows.length,
        inquiries: dbRows
      });
    }
  } catch (err) {
    console.error('Failed to read inquiries from PostgreSQL:', err && err.message ? err.message : err);
    return res.status(503).json({ ok: false, error: 'Database query failed.' });
  }

  return res.json({
    ok: true,
    count: inquiries.length,
    inquiries
  });
});

// Strict allowlist guard: only serve explicit public pages, /assets, and /vendor bundles
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(404).end();
  }
  if (!isPublicAssetPath(req.path)) {
    return res.status(404).end();
  }
  return next();
});

app.use(
  '/vendor/three',
  express.static(path.join(__dirname, 'node_modules', 'three'), {
    maxAge: '7d',
    dotfiles: 'deny'
  })
);
app.use(
  '/vendor/jspdf',
  express.static(path.join(__dirname, 'node_modules', 'jspdf', 'dist'), {
    maxAge: '7d',
    dotfiles: 'deny'
  })
);
app.use(
  '/vendor/html2canvas',
  express.static(path.join(__dirname, 'node_modules', 'html2canvas', 'dist'), {
    maxAge: '7d',
    dotfiles: 'deny'
  })
);

app.use(
  express.static(__dirname, {
    extensions: ['html'],
    dotfiles: 'deny'
  })
);

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((_req, res) => {
  res.status(404).end();
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err && err.message ? err.message : err);
  if (!res.headersSent) {
    res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

await loadInquiries();
app.listen(PORT, HOST, () => {
  console.log(`NovaWeb server running at http://${HOST}:${PORT}`);
});
