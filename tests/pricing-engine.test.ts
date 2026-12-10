import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSyncedFormPayload,
  calculateQuote,
  DEFAULT_DZD_PER_USDT,
  formatAmount,
  getInitialPricingState
} from '../src/pricing/catalog';

test('default website calculation respects 5 included pages, 1 included language, and Pro UI/UX design', () => {
  const state = getInitialPricingState();
  const q = calculateQuote(state);

  assert.equal(q.baseDzd, 75000); // Pro Business Website
  assert.equal(q.extraPagesCount, 0);
  assert.equal(q.pagesCostDzd, 0);
  assert.equal(q.extraLanguagesCount, 0);
  assert.equal(q.languagesCostDzd, 0);
  assert.equal(q.designCostDzd, 35000); // Pro UI/UX
  assert.equal(q.oneTimeTotalDzd, 110000);
  assert.equal(q.annualTotalDzd, 0);
  assert.equal(q.monthlyMaintenanceDzd, 0);
});

test('pages, languages, auto-RTL, and tiered professional translation calculate accurately', () => {
  const state = getInitialPricingState();
  state.serviceId = 'web-landing'; // 35,000 DA
  state.designLevelId = 'basic'; // 0 DA
  state.pagesCount = 8; // 3 extra pages = 15,000 DA
  state.languages = ['en', 'ar', 'fr']; // 2 extra = 24,000 DA, autoRtl = true
  state.professionalTranslation = true; // >5 pages => 15,000 * 3 = 45,000 DA

  const q = calculateQuote(state);
  assert.equal(q.extraPagesCount, 3);
  assert.equal(q.pagesCostDzd, 15000);
  assert.equal(q.extraLanguagesCount, 2);
  assert.equal(q.languagesCostDzd, 24000);
  assert.equal(q.autoRtl, true);
  assert.equal(q.translationTierRateDzd, 15000);
  assert.equal(q.translationCostDzd, 45000);
  assert.equal(q.oneTimeTotalDzd, 35000 + 15000 + 24000 + 45000);

  // Switch to 5 pages => translation tier drops to 8,000 DA per language
  state.pagesCount = 5;
  const q5 = calculateQuote(state);
  assert.equal(q5.translationTierRateDzd, 8000);
  assert.equal(q5.translationCostDzd, 24000);
});

test('Algerian delivery APIs, CIB/Edahabia payments, complexity multiplier, priority, and separate recurring totals', () => {
  const state = getInitialPricingState('ecommerce');
  state.serviceId = 'ecom-basic'; // 150,000
  state.designLevelId = 'basic'; // 0
  state.deliveryApis = ['del-yalidine', 'del-zrexpress']; // 2 * 20,000 = 40,000
  state.payments = ['pay-cod', 'pay-cib', 'pay-edahabia']; // 0 + 35,000 + 35,000 = 70,000
  state.complexityId = 'cx-moderate'; // x1.15
  state.priorityId = 'prio-fast'; // x1.20
  state.domainIncluded = true; // 3,000 / yr
  state.hostingId = 'host-business'; // 18,000 / yr
  state.maintenanceId = 'maint-growth'; // 16,000 / mo

  const q = calculateQuote(state);
  const expectedSub = 150000 + 40000 + 70000; // 260,000
  const expectedAfterCx = Math.round(expectedSub * 1.15); // 299,000
  const expectedTotal = Math.round(expectedAfterCx * 1.2); // 358,800

  assert.equal(q.deliveryApisCostDzd, 40000);
  assert.equal(q.paymentsCostDzd, 70000);
  assert.equal(q.oneTimeSubtotalDzd, expectedSub);
  assert.equal(q.oneTimeTotalDzd, expectedTotal);
  // Recurring stays completely separate from one-time total
  assert.equal(q.annualDomainDzd, 3000);
  assert.equal(q.annualHostingDzd, 18000);
  assert.equal(q.annualTotalDzd, 21000);
  assert.equal(q.monthlyMaintenanceDzd, 16000);
});

test('Complex custom mobile option sets By Quote while formatting USDT uses configurable exchange rate', () => {
  const state = getInitialPricingState('mobile');
  state.serviceId = 'mob-complex';
  const q = calculateQuote(state);

  assert.equal(q.isByQuote, true);
  assert.equal(q.oneTimeTotalDzd, null);
  assert.equal(formatAmount(null, 'DZD', 'en'), 'By Quote');
  assert.equal(formatAmount(null, 'DZD', 'fr'), 'Sur devis');
  assert.equal(formatAmount(null, 'DZD', 'ar'), 'حسب دراسة المشروع');

  assert.equal(formatAmount(245000, 'USDT', 'en', DEFAULT_DZD_PER_USDT), '1,000 USDT');
  assert.equal(formatAmount(250000, 'USDT', 'en', 250), '1,000 USDT');
});

test('buildSyncedFormPayload produces packageName, breakdown message, and budget band cleanly', () => {
  const state = getInitialPricingState('webapp');
  const q = calculateQuote(state);
  const synced = buildSyncedFormPayload(state, q, 'en', 'DZD', DEFAULT_DZD_PER_USDT);

  assert.ok(synced.packageName.includes('Pro Web Application'));
  assert.ok(synced.messageBlock.includes('NOVAWEB SMART ESTIMATE SUMMARY'));
  assert.equal(synced.projectTypeValue, 'Web application');
  assert.equal(synced.budgetRange, '350,000 – 750,000 DZD ($2,800 – $6,000)');
});
