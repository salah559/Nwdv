import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/js/hero-scope.js';

const api = globalThis.NovaWebScope;

test('normalizeMode falls back cleanly to studio on unknown input', () => {
  assert.equal(api.normalizeMode('studio'), 'studio');
  assert.equal(api.normalizeMode('systems'), 'systems');
  assert.equal(api.normalizeMode('commerce'), 'commerce');
  assert.equal(api.normalizeMode('unknown'), 'studio');
  assert.equal(api.normalizeMode(null), 'studio');
});

test('all 3 modes provide complete EN/FR/AR localization and 3 deliverables', () => {
  for (const mode of ['studio', 'systems', 'commerce']) {
    for (const lang of ['en', 'fr', 'ar']) {
      const data = api.getScopeData(mode, lang);
      assert.equal(data.mode, mode);
      assert.equal(data.lang, lang);
      assert.ok(data.copy.tab.length > 0);
      assert.ok(data.copy.timeline.length > 0);
      assert.ok(data.copy.price.length > 0);
      assert.equal(data.copy.deliverables.length, 3);
      for (const item of data.copy.deliverables) {
        assert.ok(item.num && item.title && item.desc);
      }
    }
  }
});

test('getScopeUrls maps modes to matching calculator and start-project query links', () => {
  assert.deepEqual(api.getScopeUrls('studio'), {
    calcUrl: 'calculator.html?type=website',
    startUrl: 'start-project.html?package=website'
  });
  assert.deepEqual(api.getScopeUrls('systems'), {
    calcUrl: 'calculator.html?type=business',
    startUrl: 'start-project.html?package=business-system'
  });
  assert.deepEqual(api.getScopeUrls('commerce'), {
    calcUrl: 'calculator.html?type=ecommerce',
    startUrl: 'start-project.html?package=ecommerce'
  });
});
