import {
  isSafeWebhookUrl,
  isValidTelegramConfig,
  sanitizeInquiryPayload,
  createRateLimiter
} from '../lib/security.js';
import {
  authorizeAdminRequest,
  fetchInquiriesFromPostgres,
  persistInquiryToPostgres
} from '../lib/supabase-backend.js';

const inquiryRateLimit = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 15 });

function getClientIp(req) {
  const vercelIp = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'];
  if (typeof vercelIp === 'string' && vercelIp.trim()) {
    return vercelIp.split(',')[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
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
      console.warn('Telegram notification failed:', err && err.message);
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
      console.warn('Webhook notification failed:', err && err.message);
    }
  }
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method === 'POST') {
    const rateCheck = inquiryRateLimit(getClientIp(req));
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
      return res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });
    }

    let body = req.body;
    if (typeof body === 'string') {
      if (Buffer.byteLength(body, 'utf8') > 64 * 1024) {
        return res.status(413).json({ ok: false, error: 'Request payload is too large.' });
      }
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ ok: false, error: 'Malformed JSON request body.' });
      }
    }

    const result = sanitizeInquiryPayload(body);
    if (!result.ok) {
      return res.status(400).json({ ok: false, error: result.error });
    }

    try {
      await persistInquiryToPostgres(result.record);
    } catch (err) {
      console.error('Supabase DB inquiry insert failed:', err && err.message ? err.message : err);
      return res.status(503).json({ ok: false, error: 'Database storage temporarily unavailable.' });
    }

    await dispatchNotifications(result.record);

    return res.status(201).json({
      ok: true,
      id: result.record.id,
      receivedAt: result.record.receivedAt
    });
  }

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    const authResult = await authorizeAdminRequest(req.headers, { requiredPermission: 'leads.read' });
    if (!authResult.authorized) {
      return res.status(authResult.status).json({ ok: false, error: authResult.error });
    }

    try {
      const dbRows = await fetchInquiriesFromPostgres(250);
      return res.status(200).json({
        ok: true,
        count: dbRows ? dbRows.length : 0,
        inquiries: dbRows || []
      });
    } catch (err) {
      console.error('Supabase DB inquiries fetch failed:', err && err.message ? err.message : err);
      return res.status(503).json({ ok: false, error: 'Database query failed.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
