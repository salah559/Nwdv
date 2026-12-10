import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/js/logo-intro.js';

const api = globalThis.NovaWebLogo;

test('INLINE_GEOMETRY NOVAWEB letters are strictly ordered left-to-right without overlap', () => {
  const { nBox, wBox, letters } = api.computeLetterBoxes();
  const [o, v, a, e, b] = letters;
  assert.ok(nBox.right < o.left, 'N must clear O');
  assert.ok(o.right < v.left, 'O must clear V');
  assert.ok(v.right < a.left, 'V must clear A');
  assert.ok(a.right < wBox.left, 'A must clear W');
  assert.ok(wBox.right < e.left, 'W must clear E');
  assert.ok(e.right < b.left, 'E must clear B');
  assert.ok(b.right <= api.INLINE_GEOMETRY.totalSpanMaxX, 'B must stay inside .brand footprint');
});

test('buildMorphLettersMarkup renders O, V, A, E, B with staggered delays', () => {
  const markup = api.buildMorphLettersMarkup();
  for (const ch of ['O', 'V', 'A', 'E', 'B']) {
    assert.ok(markup.includes(`>${ch}</text>`), `missing letter ${ch}`);
  }
  assert.match(markup, /--char-delay:380ms/);
  assert.match(markup, /--char-delay:440ms/);
});

test('isMorphDisabled respects reduced motion and skipIntro=1', () => {
  assert.equal(api.isMorphDisabled('', false), false);
  assert.equal(api.isMorphDisabled('?autostart=1', false), false);
  assert.equal(api.isMorphDisabled('?skipIntro=1', false), true);
  assert.equal(api.isMorphDisabled('', true), true);
});
