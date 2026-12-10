/**
 * NovaWeb Vector Logo Morph Engine
 * Plays the NOVAWEB -> O/V/A/E/B fade -> N+W merge -> NW + NovaWeb. animation
 * directly inside the natural header and footer brand slots using the site's palette.
 */
(function (root) {
  'use strict';

  var INLINE_GEOMETRY = {
    viewBox: '146 244 708 512',
    emblemLeft: 164,
    emblemRight: 836,
    nStartOffset: 0,
    wStartOffset: 1410,
    letters: [
      { ch: 'O', x: 765, delayMs: 380 },
      { ch: 'V', x: 1110, delayMs: 410 },
      { ch: 'A', x: 1450, delayMs: 440 },
      { ch: 'E', x: 2425, delayMs: 410 },
      { ch: 'B', x: 2760, delayMs: 440 }
    ],
    totalSpanMaxX: 2920
  };

  function isMorphDisabled(search, reducedMotion) {
    if (reducedMotion) return true;
    try {
      var sp = new URLSearchParams(search || '');
      return sp.get('skipIntro') === '1';
    } catch (e) {
      return false;
    }
  }

  function computeLetterBoxes() {
    var g = INLINE_GEOMETRY;
    return {
      nBox: { left: 164 + g.nStartOffset, right: 582 + g.nStartOffset },
      wBox: { left: 244 + g.wStartOffset, right: 836 + g.wStartOffset },
      letters: g.letters.map(function (item) {
        return { ch: item.ch, x: item.x, left: item.x - 155, right: item.x + 155 };
      })
    };
  }

  function buildMorphLettersMarkup() {
    return INLINE_GEOMETRY.letters
      .map(function (item) {
        return (
          '<text class="nw-morph-char" x="' +
          item.x +
          '" y="720" text-anchor="middle" style="--char-delay:' +
          item.delayMs +
          'ms">' +
          item.ch +
          '</text>'
        );
      })
      .join('');
  }

  function scheduleBrandMorph(brand, doc, win, animate) {
    if (!brand) return;
    if (!animate) {
      brand.classList.remove('is-waiting-morph', 'is-morphing');
      brand.classList.add('is-settled');
      return;
    }

    var settled = false;
    var wordEl = brand.querySelector('.brand-word');
    var dotEl = brand.querySelector('.brand-dot-inline');
    var settleTimer = null;

    function finishMorph() {
      if (settled) return;
      settled = true;
      if (settleTimer) clearTimeout(settleTimer);
      brand.classList.remove('is-waiting-morph', 'is-morphing');
      brand.classList.add('is-settled');
    }

    function startMorph() {
      if (settled || brand.classList.contains('is-morphing')) return;
      var trigger = function () {
        if (settled) return;
        brand.classList.remove('is-waiting-morph');
        brand.classList.add('is-morphing');
        settleTimer = setTimeout(finishMorph, 2750);
      };
      if (win && typeof win.requestAnimationFrame === 'function') {
        win.requestAnimationFrame(function () {
          win.requestAnimationFrame(trigger);
        });
      } else {
        trigger();
      }
    }

    if (dotEl) {
      dotEl.addEventListener('animationend', function (e) {
        if (e && e.animationName === 'nwDotPop') {
          finishMorph();
        }
      });
    } else if (wordEl) {
      wordEl.addEventListener('animationend', function (e) {
        if (e && e.animationName === 'nwWordMorphIn') {
          finishMorph();
        }
      });
    }

    var isFooter = brand.classList.contains('brand--footer') || !!brand.closest('.site-footer');
    if (isFooter && win && 'IntersectionObserver' in win) {
      brand.classList.add('is-waiting-morph');
      var io = new win.IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              io.disconnect();
              startMorph();
            }
          });
        },
        { threshold: 0.15 }
      );
      io.observe(brand);
    } else {
      brand.classList.add('is-waiting-morph');
      if (doc && doc.readyState === 'loading') {
        doc.addEventListener('DOMContentLoaded', startMorph, { once: true });
      } else {
        startMorph();
      }
    }
  }

  function enhanceBrandMarks(doc, win) {
    if (!doc) return 0;
    var effectiveWin = win || (typeof window !== 'undefined' ? window : null);
    var reduced =
      effectiveWin &&
      effectiveWin.matchMedia &&
      effectiveWin.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var animate = !isMorphDisabled(
      effectiveWin && effectiveWin.location && effectiveWin.location.search,
      reduced
    );

    var emblems = doc.querySelectorAll('.brand-emblem');
    var count = 0;

    emblems.forEach(function (svg) {
      if (svg.getAttribute('data-nw-enhanced') === '1') return;
      var fold1 = svg.querySelector('.nw-fold--1');
      var fold2 = svg.querySelector('.nw-fold--2');
      var bar1 = svg.querySelector('.nw-bar--1');
      var bar2 = svg.querySelector('.nw-bar--2');
      var bar3 = svg.querySelector('.nw-bar--3');
      if (!fold1 || !fold2 || !bar1 || !bar2 || !bar3) return;

      var NS = 'http://www.w3.org/2000/svg';

      var gLetters = doc.createElementNS(NS, 'g');
      gLetters.setAttribute('class', 'nw-morph-letters');
      gLetters.setAttribute('aria-hidden', 'true');
      INLINE_GEOMETRY.letters.forEach(function (item) {
        var txt = doc.createElementNS(NS, 'text');
        txt.setAttribute('class', 'nw-morph-char');
        txt.setAttribute('x', String(item.x));
        txt.setAttribute('y', '720');
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('style', '--char-delay:' + item.delayMs + 'ms');
        txt.textContent = item.ch;
        gLetters.appendChild(txt);
      });

      var gN = doc.createElementNS(NS, 'g');
      gN.setAttribute('class', 'nw-part nw-part--n');

      var gW = doc.createElementNS(NS, 'g');
      gW.setAttribute('class', 'nw-part nw-part--w');

      var fold1Clone = fold1.cloneNode(true);
      fold1Clone.setAttribute('class', 'nw-fold nw-fold--1 nw-w-dup');

      var bar2Clone = bar2.cloneNode(true);
      bar2Clone.setAttribute('class', 'nw-bar nw-bar--2 nw-w-dup');

      svg.innerHTML = '';
      gN.appendChild(fold1);
      gN.appendChild(bar1);
      gN.appendChild(bar2);

      gW.appendChild(fold1Clone);
      gW.appendChild(bar2Clone);
      gW.appendChild(fold2);
      gW.appendChild(bar3);

      svg.appendChild(gLetters);
      svg.appendChild(gN);
      svg.appendChild(gW);
      svg.setAttribute('data-nw-enhanced', '1');

      var brand = svg.closest('.brand');
      if (brand) {
        scheduleBrandMorph(brand, doc, effectiveWin, animate);
      }

      count += 1;
    });

    return count;
  }

  root.NovaWebLogo = {
    INLINE_GEOMETRY: INLINE_GEOMETRY,
    isMorphDisabled: isMorphDisabled,
    computeLetterBoxes: computeLetterBoxes,
    buildMorphLettersMarkup: buildMorphLettersMarkup,
    enhanceBrandMarks: enhanceBrandMarks
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
