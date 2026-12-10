import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isPublicAssetPath,
  sanitizeInquiryPayload,
  extractAdminKey,
  safeEqual,
  isSafeWebhookUrlSync,
  isValidTelegramConfig,
  createRateLimiter
} from '../lib/security.js';

test('isPublicAssetPath allows public site pages and frontend assets only', () => {
  assert.equal(isPublicAssetPath('/'), true);
  assert.equal(isPublicAssetPath('/index.html'), true);
  assert.equal(isPublicAssetPath('/calculator.html'), true);
  assert.equal(isPublicAssetPath('/robots.txt'), true);
  assert.equal(isPublicAssetPath('/sitemap.xml'), true);
  assert.equal(isPublicAssetPath('/assets/css/styles.css'), true);
  assert.equal(isPublicAssetPath('/assets/js/main.js'), true);
  assert.equal(isPublicAssetPath('/vendor/jspdf/jspdf.umd.min.js'), true);

  assert.equal(isPublicAssetPath('/server.js'), false);
  assert.equal(isPublicAssetPath('/package.json'), false);
  assert.equal(isPublicAssetPath('/data/inquiries.json'), false);
  assert.equal(isPublicAssetPath('/lib/security.js'), false);
  assert.equal(isPublicAssetPath('/tests/server-security.test.mjs'), false);
  assert.equal(isPublicAssetPath('/walkthrough.md'), false);
  assert.equal(isPublicAssetPath('/.env'), false);
  assert.equal(isPublicAssetPath('/.env.example'), false);
  assert.equal(isPublicAssetPath('/%2e%2e/server.js'), false);
  assert.equal(isPublicAssetPath('/..\\server.js'), false);
  assert.equal(isPublicAssetPath('/api/inquiries'), false);
});

test('sanitizeInquiryPayload validates types, strips control chars, and enforces estimate schema', () => {
  const nosqlAttempt = sanitizeInquiryPayload({
    name: { $gt: '' },
    email: 'client@example.com',
    message: 'Hello'
  });
  assert.equal(nosqlAttempt.ok, false);

  const badEmail = sanitizeInquiryPayload({
    name: 'Amine',
    email: 'not-an-email',
    message: 'Test'
  });
  assert.equal(badEmail.ok, false);

  const rawPayload = JSON.parse(
    JSON.stringify({
      source: 'calculator',
      name: 'Amine\r\nB.',
      email: 'AMINE@example.com',
      phone: '+213 555 000 111',
      packageName: 'E-commerce — Pro Store · 220,000 DA\n',
      message: 'Need an e-commerce store\0',
      estimate: {
        currency: 'DZD',
        total_dzd: 145000.6,
        total_formatted: '145,001 دج',
        timeline: '4 weeks',
        project_type: 'E-commerce',
        size: 'Medium',
        complexity: 'Standard',
        delivery: 'Standard',
        features: ['Online Payment', 'Bilingual UI', 123],
        breakdown: {
          base_dzd: 85000,
          pages_dzd: 25000,
          features_dzd: 35000,
          subtotal_dzd: 145000,
          complexity_adjusted_dzd: 145000,
          delivery_adjusted_dzd: 145000,
          evilKey: 'should-drop'
        }
      }
    })
  );

  const valid = sanitizeInquiryPayload(rawPayload);

  assert.equal(valid.ok, true);
  assert.equal(valid.record.name, 'Amine B.');
  assert.equal(valid.record.email, 'amine@example.com');
  assert.equal(valid.record.source, 'calculator');
  assert.equal(valid.record.packageName, 'E-commerce — Pro Store · 220,000 DA');
  assert.equal(valid.record.message, 'Need an e-commerce store');
  assert.equal(valid.record.estimate.total_dzd, 145001);
  assert.deepEqual(valid.record.estimate.features, ['Online Payment', 'Bilingual UI']);
  assert.equal('evilKey' in valid.record.estimate.breakdown, false);

  const badSource = sanitizeInquiryPayload({
    source: 'arbitrary-source',
    name: 'Test',
    email: 't@example.com'
  });
  assert.equal(badSource.ok, true);
  assert.equal(badSource.record.source, 'website');
});

test('extractAdminKey reads headers only and safeEqual compares in constant time', () => {
  assert.equal(extractAdminKey({ 'x-admin-key': 'secret-1' }), 'secret-1');
  assert.equal(extractAdminKey({ authorization: 'Bearer secret-2' }), 'secret-2');
  assert.equal(extractAdminKey({}), '');

  assert.equal(safeEqual('my-admin-token', 'my-admin-token'), true);
  assert.equal(safeEqual('my-admin-token', 'other-token'), false);
  assert.equal(safeEqual('', ''), false);
});

test('isSafeWebhookUrlSync blocks private, loopback, metadata, and non-HTTPS targets', () => {
  assert.equal(isSafeWebhookUrlSync('https://hooks.slack.com/services/T00/B00/XXX'), true);
  assert.equal(isSafeWebhookUrlSync('http://hooks.example.com/webhook'), false);
  assert.equal(isSafeWebhookUrlSync('https://169.254.169.254/latest/meta-data/'), false);
  assert.equal(isSafeWebhookUrlSync('https://127.0.0.1/hook'), false);
  assert.equal(isSafeWebhookUrlSync('https://localhost:3000/hook'), false);
  assert.equal(isSafeWebhookUrlSync('https://10.0.0.5/hook'), false);
  assert.equal(isSafeWebhookUrlSync('https://user:pass@hooks.slack.com/services/1'), false);
  assert.equal(isSafeWebhookUrlSync('file:///etc/passwd'), false);
});

test('isValidTelegramConfig validates bot token and chat ID formats', () => {
  assert.equal(isValidTelegramConfig('123456789:AAH_valid_Token-example1234567890', '-1001234567890'), true);
  assert.equal(isValidTelegramConfig('bad-token', '12345'), false);
  assert.equal(isValidTelegramConfig('123456789:AAH_valid_Token-example1234567890', '../../getUpdates'), false);
});

test('createRateLimiter enforces max per window and resets after window', () => {
  const check = createRateLimiter({ windowMs: 1000, max: 2 });
  assert.equal(check('1.2.3.4', 1000).allowed, true);
  assert.equal(check('1.2.3.4', 1100).allowed, true);
  assert.equal(check('1.2.3.4', 1200).allowed, false);
  assert.equal(check('5.6.7.8', 1200).allowed, true);
  assert.equal(check('1.2.3.4', 2500).allowed, true);
});

test('roleHasPermission enforces granular RBAC permissions server-side', async () => {
  const { roleHasPermission } = await import('../lib/supabase-backend.js');
  assert.equal(roleHasPermission('editor', ['projects.write', 'blog.write'], 'leads.read'), false);
  assert.equal(roleHasPermission('sales', ['leads.read', 'leads.write'], 'leads.read'), true);
  assert.equal(roleHasPermission('sales', ['leads.read', 'leads.write'], 'projects.write'), false);
  assert.equal(roleHasPermission('super_admin', [], 'admin.manage'), true);
});
