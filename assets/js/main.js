/**
 * NOVAWEB — Shared behavior
 * - Mobile navigation
 * - Header scroll state
 * - Reveal on scroll
 * - FAQ accordion
 * - Active nav
 * - EN/FR/AR language toggle (data-en / data-fr / data-ar + AR dictionary fallback)
 */
(function () {
  'use strict';

  // ---------- Mobile nav ----------
  const toggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('nav-open', isOpen);
    });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
      });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) {
        mobileNav.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
      }
    });
  }

  // ---------- Header scroll ----------
  const header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Reveal on scroll ----------
  const reveals = document.querySelectorAll('.reveal');
  // auto-stagger children in common grids
  document.querySelectorAll('.projects-grid, .service-cats, .values-grid, .info-grid, .articles-grid, .results-grid, .process-grid').forEach(function(grid){
    var children = Array.prototype.slice.call(grid.children);
    children.forEach(function(child, i){
      if (!child.classList.contains('reveal')) child.classList.add('reveal');
      if (!child.classList.contains('reveal-delay-1') && !child.classList.contains('reveal-delay-2') && !child.classList.contains('reveal-delay-3')) {
        child.style.transitionDelay = ((i % 4) * 0.1) + 's';
      }
    });
  });
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
  }

  // ---------- FAQ ----------
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      const list = item.closest('.faq-list');
      if (list) {
        list.querySelectorAll('.faq-item.open').forEach(function (openItem) {
          openItem.classList.remove('open');
          const b = openItem.querySelector('.faq-question');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      }
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        item.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // ---------- Active nav ----------
  const path = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('[data-nav]').forEach(function (link) {
    const nav = (link.getAttribute('data-nav') || '').toLowerCase();
    if (nav === path) link.classList.add('active');
  });

  // ---------- Page Titles & Meta Localization ----------
  const PAGE_META = {
    'index.html': {
      title: {
        en: 'NovaWeb — Digital products built for real business progress',
        fr: 'NovaWeb — Des produits numériques conçus pour faire avancer votre activité',
        ar: 'NovaWeb — منتجات رقمية مصممة لتطوير أعمالك'
      },
      desc: {
        en: 'NovaWeb is a digital technology team building websites, web applications, and business software that help organizations work smarter and grow with confidence.',
        fr: 'NovaWeb est une équipe de technologie digitale concevant des sites web, applications et logiciels métiers pour aider les organisations à avancer avec confiance.',
        ar: 'نوفاويب فريق تقني يبني مواقع الويب والتطبيقات وأنظمة إدارة الأعمال لمساعدة المؤسسات على العمل بذكاء والنمو بثقة.'
      }
    },
    'services.html': {
      title: { en: 'Services — NovaWeb', fr: 'Services — NovaWeb', ar: 'الخدمات — NovaWeb' },
      desc: {
        en: 'Explore NovaWeb services: websites, web applications, e-commerce, business systems, automation, and starter scopes in DZD.',
        fr: 'Découvrez nos services : sites web, applications web, e-commerce, systèmes métiers, automatisation et formules en DZD.',
        ar: 'استكشف خدمات NovaWeb: تطوير المواقع وتطبيقات الويب والمتاجر الإلكترونية وأنظمة الأعمال والأتمتة.'
      }
    },
    'service.html': {
      title: { en: 'Service — NovaWeb', fr: 'Service — NovaWeb', ar: 'تفاصيل الخدمة — NovaWeb' }
    },
    'work.html': {
      title: { en: 'Our Work — NovaWeb', fr: 'Nos Réalisations — NovaWeb', ar: 'أعمالنا — NovaWeb' },
      desc: {
        en: "Explore NovaWeb's portfolio of websites and business management systems built for real operational needs.",
        fr: 'Découvrez le portfolio de NovaWeb : sites web et systèmes de gestion conçus pour des besoins concrets.',
        ar: 'تصفح معرض أعمال NovaWeb من مواقع الويب وأنظمة إدارة الأعمال المصممة لحل تحديات حقيقية.'
      }
    },
    'case-study.html': {
      title: { en: 'Case Study — NovaWeb', fr: 'Étude de cas — NovaWeb', ar: 'دراسة حالة — NovaWeb' }
    },
    'about.html': {
      title: { en: 'About — NovaWeb', fr: 'À propos — NovaWeb', ar: 'من نحن — NovaWeb' }
    },
    'process.html': {
      title: { en: 'Our Process — NovaWeb', fr: 'Notre Processus — NovaWeb', ar: 'منهجية العمل — NovaWeb' }
    },
    'insights.html': {
      title: { en: 'Insights — NovaWeb', fr: 'Articles — NovaWeb', ar: 'المقالات — NovaWeb' }
    },
    'post.html': {
      title: { en: 'Article — NovaWeb', fr: 'Article — NovaWeb', ar: 'مقال — NovaWeb' }
    },
    'calculator.html': {
      title: {
        en: 'Project Cost Calculator (DZD) — NovaWeb',
        fr: 'Calculateur de Coût Projet (DZD) — NovaWeb',
        ar: 'حاسبة تكلفة المشروع (دج) — NovaWeb'
      }
    },
    'faq.html': {
      title: { en: 'FAQ — NovaWeb', fr: 'FAQ — NovaWeb', ar: 'الأسئلة الشائعة — NovaWeb' }
    },
    'contact.html': {
      title: { en: 'Contact — NovaWeb', fr: 'Contact — NovaWeb', ar: 'تواصل معنا — NovaWeb' }
    },
    'start-project.html': {
      title: { en: 'Start a Project — NovaWeb', fr: 'Démarrer un projet — NovaWeb', ar: 'ابدأ مشروعك — NovaWeb' }
    }
  };

  // ---------- Floating WhatsApp Quick CTA ----------
  var floatingWa = document.querySelector('.floating-wa');
  if (!floatingWa) {
    floatingWa = document.createElement('a');
    floatingWa.className = 'floating-wa';
    floatingWa.href = 'https://wa.me/213663699433';
    floatingWa.target = '_blank';
    floatingWa.rel = 'noopener noreferrer';
    floatingWa.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.16 1.6 5.97L0 24l6.24-1.64a11.9 11.9 0 0 0 5.82 1.49h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.51-8.41zm-8.46 18.35h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-3.7.97.99-3.61-.24-.37a9.92 9.92 0 0 1-1.52-5.27c0-5.48 4.46-9.94 9.94-9.94 2.65 0 5.15 1.03 7.03 2.91a9.87 9.87 0 0 1 2.91 7.03c0 5.48-4.46 9.94-9.99 9.87zm5.45-7.44c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg>' +
      '<span class="floating-wa-label">WhatsApp</span>';
    document.body.appendChild(floatingWa);
  }

  // ---------- Language toggle (EN/FR/AR) ----------
  const STORAGE_KEY = 'novaweb_lang';
  const AR_DICT = (window.NovaWebAR || {});
  function normKey(s) {
    return String(s || '')
      .replace(/&rsquo;|&#39;|’|‘/g, "'")
      .replace(/&ldquo;|&rdquo;|“|”/g, '"')
      .replace(/&mdash;/g, '—')
      .replace(/&ndash;/g, '–')
      .replace(/&middot;/g, '·')
      .replace(/&amp;/g, '&')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function tAr(en, fr) {
    var k = en || fr || '';
    if (!k) return null;
    if (AR_DICT[k]) return AR_DICT[k];
    var nk = normKey(k);
    if (AR_DICT[nk]) return AR_DICT[nk];
    // try matching normalized keys
    for (var key in AR_DICT) {
      if (normKey(key) === nk) return AR_DICT[key];
    }
    return null;
  }
  function getLang() {
    try { var v = localStorage.getItem(STORAGE_KEY); return (v === 'fr' || v === 'ar') ? v : 'en'; } catch (e) { return 'en'; }
  }
  function setLang(lang) {
    lang = (lang === 'fr' || lang === 'ar') ? lang : 'en';
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    applyLang(lang);
  }
  function applyLang(lang) {
    const isFr = lang === 'fr';
    const isAr = lang === 'ar';
    document.documentElement.lang = isAr ? 'ar' : (isFr ? 'fr' : 'en');
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl', isAr);
    document.body.classList.toggle('lang-ar', isAr);

    document.querySelectorAll('[data-en]').forEach(function (el) {
      var en = el.getAttribute('data-en');
      var fr = el.getAttribute('data-fr');
      var ar = el.getAttribute('data-ar') || tAr(en, fr);
      var value = isAr ? (ar || en || fr) : (isFr ? (fr || en) : en);
      if (value === null || value === undefined) return;
      const attr = el.getAttribute('data-lang-attr');
      if (attr) {
        el.setAttribute(attr, value);
      } else {
        el.innerHTML = value;
      }
    });
    // placeholders
    document.querySelectorAll('[data-placeholder-en]').forEach(function (el) {
      var en = el.getAttribute('data-placeholder-en');
      var fr = el.getAttribute('data-placeholder-fr');
      var ar = el.getAttribute('data-placeholder-ar') || tAr(en, fr);
      var value = isAr ? (ar || en || fr) : (isFr ? (fr || en) : en);
      if (value !== null && value !== undefined) el.setAttribute('placeholder', value);
    });
    // select options
    document.querySelectorAll('option[data-en]').forEach(function (opt) {
      var en = opt.getAttribute('data-en');
      var fr = opt.getAttribute('data-fr');
      var ar = opt.getAttribute('data-ar') || tAr(en, fr);
      var value = isAr ? (ar || en || fr) : (isFr ? (fr || en) : en);
      if (value !== null && value !== undefined) opt.textContent = value;
    });
    document.querySelectorAll('.lang-switch button[data-lang]').forEach(function (btn) {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (toggle) {
      toggle.setAttribute('aria-label', isAr ? 'فتح القائمة' : (isFr ? 'Ouvrir le menu' : 'Open menu'));
    }
    if (floatingWa) {
      var waLabel = isAr ? 'تواصل عبر واتساب' : (isFr ? 'Discuter sur WhatsApp' : 'Chat on WhatsApp');
      var waSpan = floatingWa.querySelector('.floating-wa-label');
      if (waSpan) waSpan.textContent = waLabel;
      floatingWa.setAttribute('aria-label', waLabel);
    }
    var pageKey = (path === '' || path === '/') ? 'index.html' : (path.endsWith('.html') ? path : path + '.html');
    var metaEntry = PAGE_META[pageKey];
    if (metaEntry) {
      if (metaEntry.title && metaEntry.title[lang]) {
        document.title = metaEntry.title[lang];
      }
      if (metaEntry.desc && metaEntry.desc[lang]) {
        var descTag = document.querySelector('meta[name="description"]');
        if (descTag) descTag.setAttribute('content', metaEntry.desc[lang]);
      }
    }
    try {
      window.dispatchEvent(new CustomEvent('novaweb:langchange', { detail: { lang: lang } }));
    } catch (e) {}
  }
  document.querySelectorAll('.lang-switch button[data-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLang(btn.getAttribute('data-lang'));
    });
  });
  applyLang(getLang());

  window.NovaWeb = window.NovaWeb || {};
  window.NovaWeb.getLang = getLang;
  window.NovaWeb.applyLang = applyLang;
  window.NovaWeb.tAr = tAr;
  window.NovaWeb.escapeHtml = function (str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };
  window.NovaWeb.safeUrl = function (url) {
    var raw = String(url || '').trim();
    if (!raw) return '#';
    if (/^(assets\/|[a-z0-9-]+\.html(\?[^#\s]*)?(#[^\s]*)?$)/i.test(raw)) {
      return raw;
    }
    try {
      var parsed = new URL(raw, window.location.origin);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch (e) {}
    return '#';
  };

  // ---------- Top Editorial Scroll Progress Hairline ----------
  const progressHost = document.createElement('div');
  progressHost.className = 'scroll-progress';
  progressHost.setAttribute('aria-hidden', 'true');
  progressHost.innerHTML = '<div class="scroll-progress-bar"></div>';
  document.body.appendChild(progressHost);

  let scrollTick = false;
  function updateScrollProgress() {
    scrollTick = false;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    progressHost.style.setProperty('--scroll-pct', pct.toFixed(4));
  }
  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTick) {
        scrollTick = true;
        window.requestAnimationFrame(updateScrollProgress);
      }
    },
    { passive: true }
  );
  updateScrollProgress();

  // ---------- Tactile 3D Perspective Card Micro-Tilt & Magnetic CTAs ----------
  const supportsFinePointer =
    window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (supportsFinePointer && !prefersReducedMotion) {
    const tiltTargets = document.querySelectorAll(
      '.project-card, .package-card, .testimonial-card, .service-cat'
    );
    tiltTargets.forEach(function (card) {
      let rafPending = false;
      let latestX = 0;
      let latestY = 0;

      card.addEventListener('pointermove', function (e) {
        latestX = e.clientX;
        latestY = e.clientY;
        if (rafPending) return;
        rafPending = true;
        window.requestAnimationFrame(function () {
          rafPending = false;
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const px = (latestX - rect.left) / rect.width;
          const py = (latestY - rect.top) / rect.height;
          const clampedX = Math.max(0, Math.min(1, px));
          const clampedY = Math.max(0, Math.min(1, py));
          const rx = ((0.5 - clampedY) * 2.6).toFixed(2);
          const ry = ((clampedX - 0.5) * 2.8).toFixed(2);
          card.style.setProperty('--rx', rx + 'deg');
          card.style.setProperty('--ry', ry + 'deg');
          card.style.setProperty('--glow-x', (clampedX * 100).toFixed(1) + '%');
          card.style.setProperty('--glow-y', (clampedY * 100).toFixed(1) + '%');
          card.classList.add('is-tilting');
        });
      });

      card.addEventListener('pointerleave', function () {
        card.classList.remove('is-tilting');
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      });
    });

    // Subtle magnetic pull on primary buttons
    document.querySelectorAll('.btn-primary').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        const rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
        btn.style.transform =
          'translate(' + dx.toFixed(1) + 'px, ' + (dy - 2).toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () {
        btn.style.removeProperty('transform');
      });
    });
  }

  // ---------- Site-Wide Dark / Light Theme Toggle ----------
  var THEME_KEY = 'novaweb_theme';
  function getTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }
  function applyTheme(theme) {
    var isDark = theme === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    var btn = document.querySelector('.theme-toggle');
    if (btn) {
      var l = getLang();
      var label = isDark
        ? (l === 'ar' ? 'تفعيل الوضع الفاتح' : (l === 'fr' ? 'Activer le mode clair' : 'Switch to light mode'))
        : (l === 'ar' ? 'تفعيل الوضع الداكن' : (l === 'fr' ? 'Activer le mode sombre' : 'Switch to dark mode'));
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
  }
  var navRight = document.querySelector('.nav-right');
  if (navRight && !document.querySelector('.theme-toggle')) {
    var themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'theme-toggle';
    themeBtn.innerHTML =
      '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' +
      '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>';
    var langSwitch = navRight.querySelector('.lang-switch');
    if (langSwitch && langSwitch.nextSibling) {
      navRight.insertBefore(themeBtn, langSwitch.nextSibling);
    } else {
      navRight.prepend(themeBtn);
    }
    themeBtn.addEventListener('click', function () {
      var next = getTheme() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      applyTheme(next);
    });
  }
  applyTheme(getTheme());
  window.addEventListener('novaweb:langchange', function () {
    applyTheme(getTheme());
  });

  // ---------- Animated Metric Counters on Scroll ----------
  var counters = document.querySelectorAll('[data-count-target]');
  if (counters.length) {
    function renderCounterValue(el, num, suffix) {
      el.textContent = String(num);
      if (suffix) {
        var span = document.createElement('span');
        span.textContent = suffix;
        el.appendChild(span);
      }
    }
    function finishCounter(el) {
      var target = Number(el.getAttribute('data-count-target')) || 0;
      var suffix = el.getAttribute('data-count-suffix') || '';
      renderCounterValue(el, target, suffix);
    }
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      counters.forEach(finishCounter);
    } else {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var el = entry.target;
            counterObserver.unobserve(el);
            var target = Number(el.getAttribute('data-count-target')) || 0;
            var suffix = el.getAttribute('data-count-suffix') || '';
            var start = performance.now();
            var dur = 1150;
            function step(now) {
              var t = Math.min(1, (now - start) / dur);
              var eased = 1 - Math.pow(1 - t, 3);
              var val = Math.round(target * eased);
              renderCounterValue(el, val, suffix);
              if (t < 1) window.requestAnimationFrame(step);
              else finishCounter(el);
            }
            window.requestAnimationFrame(step);
          });
        },
        { threshold: 0.3 }
      );
      counters.forEach(function (el) { counterObserver.observe(el); });
    }
  }

  // ---------- Brand Emblem NOVAWEB -> NW Morph (All Pages, Header & Footer) ----------
  if (window.NovaWebLogo && typeof window.NovaWebLogo.enhanceBrandMarks === 'function') {
    window.NovaWebLogo.enhanceBrandMarks(document, window);
  }
})();
