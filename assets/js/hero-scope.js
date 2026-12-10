/**
 * NovaWeb Interactive Hero Scope Planner
 * Connects the architectural bottom hero panel directly with the 3D showcase above.
 */
(function (root) {
  'use strict';

  var VALID_MODES = ['studio', 'systems', 'commerce'];

  var SCOPE_CONFIG = {
    studio: {
      index: '01',
      mode: 'studio',
      calcUrl: 'calculator.html?type=website',
      startUrl: 'start-project.html?package=website',
      labels: {
        en: {
          tab: '01 Website',
          eyebrow: 'Interactive scope preview',
          heading: 'Choose a path, preview what ships.',
          includedLabel: 'Included architecture',
          fitPrefix: 'Best for:',
          fit: 'Companies, clinics & local brands',
          timelineLabel: 'Typical delivery',
          timeline: '2–3 weeks',
          priceLabel: 'Starting from',
          price: '45,000 DZD',
          summary: 'A fast, credible multilingual website engineered to present your brand clearly and convert visits into direct inquiries.',
          ctaCalc: 'Customize in calculator',
          ctaStart: 'Request this scope',
          deliverables: [
            { num: '01', title: 'Multilingual UI (AR / FR / EN)', desc: 'Responsive layouts crafted for phone and desktop clarity.' },
            { num: '02', title: 'On-page SEO & performance', desc: 'Clean semantic markup, fast load speed, and analytics ready.' },
            { num: '03', title: 'WhatsApp & inquiry routing', desc: 'Direct contact forms and instant lead capture from launch.' }
          ]
        },
        fr: {
          tab: '01 Site Web',
          eyebrow: 'Aperçu de périmètre interactif',
          heading: 'Choisissez un axe, visualisez le livrable.',
          includedLabel: 'Architecture incluse',
          fitPrefix: 'Idéal pour :',
          fit: 'Entreprises, cliniques et marques locales',
          timelineLabel: 'Délai habituel',
          timeline: '2–3 semaines',
          priceLabel: 'À partir de',
          price: '45 000 DZD',
          summary: 'Un site multilingue rapide et crédible conçu pour présenter votre activité et transformer les visites en demandes réelles.',
          ctaCalc: 'Personnaliser dans le calculateur',
          ctaStart: 'Demander cette formule',
          deliverables: [
            { num: '01', title: 'Interface multilingue (AR / FR / EN)', desc: 'Design responsive lisible sur mobile comme sur ordinateur.' },
            { num: '02', title: 'SEO technique & vitesse', desc: 'Structure sémantique propre, chargement rapide et suivi analytique.' },
            { num: '03', title: 'Capture de prospects & WhatsApp', desc: 'Formulaires directs et redirection fluide vers votre équipe.' }
          ]
        },
        ar: {
          tab: '01 موقع ويب',
          eyebrow: 'معاينة تفاعلية لنطاق المشروع',
          heading: 'اختر مسارك واستعرض ما سيتم بناؤه.',
          includedLabel: 'المخرجات الأساسية',
          fitPrefix: 'مناسب لـ:',
          fit: 'الشركات والعيادات والعلامات المحلية',
          timelineLabel: 'مدة التسليم المعتادة',
          timeline: '2–3 أسابيع',
          priceLabel: 'ابتداءً من',
          price: '45,000 دج',
          summary: 'موقع احترافي سريع ومتعدد اللغات يقدّم نشاطك بوضوح ويحوّل الزوار إلى طلبات تواصل حقيقية.',
          ctaCalc: 'تخصيص في الحاسبة',
          ctaStart: 'اطلب هذا النطاق',
          deliverables: [
            { num: '01', title: 'واجهة متعددة اللغات (AR / FR / EN)', desc: 'تصميم متجاوب دقيق للهاتف والحاسوب مع دعم كامل للغة العربية.' },
            { num: '02', title: 'تهيئة SEO وسرعة التحميل', desc: 'بنية برمجية نظيفة وسرعة عالية مع إعداد أدوات القياس.' },
            { num: '03', title: 'ربط واتساب واستقبال الطلبات', desc: 'نماذج تواصل مباشرة وتوجيه فوري لاستفسارات العملاء.' }
          ]
        }
      }
    },
    systems: {
      index: '02',
      mode: 'systems',
      calcUrl: 'calculator.html?type=business',
      startUrl: 'start-project.html?package=business-system',
      labels: {
        en: {
          tab: '02 Business System',
          eyebrow: 'Interactive scope preview',
          heading: 'Choose a path, preview what ships.',
          includedLabel: 'Included architecture',
          fitPrefix: 'Best for:',
          fit: 'Clinics, schools, agencies & operations',
          timelineLabel: 'Typical delivery',
          timeline: '6+ weeks',
          priceLabel: 'Starting from',
          price: '150,000 DZD',
          summary: 'Tailored internal software replacing scattered spreadsheets with structured roles, schedules, invoicing, and reporting.',
          ctaCalc: 'Customize in calculator',
          ctaStart: 'Request this scope',
          deliverables: [
            { num: '01', title: 'Role-based accounts & permissions', desc: 'Dedicated views and access control for admins and staff.' },
            { num: '02', title: 'Clients, bookings & billing flows', desc: 'Track daily queues, invoices, and inventory in one workspace.' },
            { num: '03', title: 'Automated PDF reports & alerts', desc: 'Export statements cleanly and stay ahead of pending tasks.' }
          ]
        },
        fr: {
          tab: '02 Système Métier',
          eyebrow: 'Aperçu de périmètre interactif',
          heading: 'Choisissez un axe, visualisez le livrable.',
          includedLabel: 'Architecture incluse',
          fitPrefix: 'Idéal pour :',
          fit: 'Cliniques, écoles, agences et équipes',
          timelineLabel: 'Délai habituel',
          timeline: '6+ semaines',
          priceLabel: 'À partir de',
          price: '150 000 DZD',
          summary: 'Un logiciel sur mesure qui remplace les tableurs dispersés par des rôles clairs, agendas, facturation et suivi.',
          ctaCalc: 'Personnaliser dans le calculateur',
          ctaStart: 'Demander cette formule',
          deliverables: [
            { num: '01', title: 'Comptes & permissions par rôle', desc: 'Accès structuré pour la direction, les équipes et opérateurs.' },
            { num: '02', title: 'Clients, rendez-vous & facturation', desc: 'Gestion centralisée des dossiers, paiements et stocks.' },
            { num: '03', title: 'Rapports PDF & alertes automatiques', desc: 'Exports instantanés et notifications sur les tâches critiques.' }
          ]
        },
        ar: {
          tab: '02 نظام أعمال',
          eyebrow: 'معاينة تفاعلية لنطاق المشروع',
          heading: 'اختر مسارك واستعرض ما سيتم بناؤه.',
          includedLabel: 'المخرجات الأساسية',
          fitPrefix: 'مناسب لـ:',
          fit: 'العيادات والمدارس والوكالات والشركات',
          timelineLabel: 'مدة التسليم المعتادة',
          timeline: '6+ أسابيع',
          priceLabel: 'ابتداءً من',
          price: '150,000 دج',
          summary: 'نظام إدارة مخصص يستبدل الجداول المتفرقة بمنصة موحدة للصلاحيات والمواعيد والفوترة والتقارير.',
          ctaCalc: 'تخصيص في الحاسبة',
          ctaStart: 'اطلب هذا النطاق',
          deliverables: [
            { num: '01', title: 'حسابات متعددة وصلاحيات مخصصة', desc: 'لوحات تحكم وصلاحيات واضحة للإدارة والموظفين.' },
            { num: '02', title: 'سير عمل العملاء والفواتير والمخزون', desc: 'إدارة المواعيد والملفات والفواتير في مساحة عمل واحدة.' },
            { num: '03', title: 'تقارير PDF وتنبيهات تلقائية', desc: 'تصدير التقارير فورًا ومتابعة العمليات دون جهد يدوي.' }
          ]
        }
      }
    },
    commerce: {
      index: '03',
      mode: 'commerce',
      calcUrl: 'calculator.html?type=ecommerce',
      startUrl: 'start-project.html?package=ecommerce',
      labels: {
        en: {
          tab: '03 E-Commerce',
          eyebrow: 'Interactive scope preview',
          heading: 'Choose a path, preview what ships.',
          includedLabel: 'Included architecture',
          fitPrefix: 'Best for:',
          fit: 'Retail brands & wholesalers',
          timelineLabel: 'Typical delivery',
          timeline: '4–5 weeks',
          priceLabel: 'Starting from',
          price: '85,000 DZD',
          summary: 'A conversion-focused storefront built for smooth mobile checkout, cash-on-delivery readiness, and back-office stock control.',
          ctaCalc: 'Customize in calculator',
          ctaStart: 'Request this scope',
          deliverables: [
            { num: '01', title: 'Product catalog, variants & search', desc: 'Structured collections with instant filtering on any device.' },
            { num: '02', title: 'COD & local payment readiness', desc: 'Checkout tailored for Algerian wilayas and international orders.' },
            { num: '03', title: 'Order & inventory management', desc: 'Real-time stock sync, order statuses, and automated alerts.' }
          ]
        },
        fr: {
          tab: '03 E-Commerce',
          eyebrow: 'Aperçu de périmètre interactif',
          heading: 'Choisissez un axe, visualisez le livrable.',
          includedLabel: 'Architecture incluse',
          fitPrefix: 'Idéal pour :',
          fit: 'Marques retail & grossistes',
          timelineLabel: 'Délai habituel',
          timeline: '4–5 semaines',
          priceLabel: 'À partir de',
          price: '85 000 DZD',
          summary: 'Une boutique conçue pour convertir : tunnel mobile fluide, paiement à la livraison et gestion complète des commandes.',
          ctaCalc: 'Personnaliser dans le calculateur',
          ctaStart: 'Demander cette formule',
          deliverables: [
            { num: '01', title: 'Catalogue produits & recherche rapide', desc: 'Variantes, catégories claires et navigation optimisée.' },
            { num: '02', title: 'Paiement à la livraison & local', desc: 'Commande adaptée aux wilayas d’Algérie et paiements locaux.' },
            { num: '03', title: 'Suivi des commandes & stocks', desc: 'Tableau de gestion en temps réel avec alertes automatiques.' }
          ]
        },
        ar: {
          tab: '03 متجر إلكتروني',
          eyebrow: 'معاينة تفاعلية لنطاق المشروع',
          heading: 'اختر مسارك واستعرض ما سيتم بناؤه.',
          includedLabel: 'المخرجات الأساسية',
          fitPrefix: 'مناسب لـ:',
          fit: 'العلامات التجارية وتجار الجملة',
          timelineLabel: 'مدة التسليم المعتادة',
          timeline: '4–5 أسابيع',
          priceLabel: 'ابتداءً من',
          price: '85,000 دج',
          summary: 'متجر إلكتروني مصمم لرفع المبيعات مع تجربة طلب سريعة، دعم الدفع عند الاستلام، ولوحة تحكم للمخزون.',
          ctaCalc: 'تخصيص في الحاسبة',
          ctaStart: 'اطلب هذا النطاق',
          deliverables: [
            { num: '01', title: 'كتالوج منتجات وخيارات وبحث سريع', desc: 'عرض منظم للمنتجات والخصائص وتصفية فورية على الهاتف.' },
            { num: '02', title: 'جاهزية الدفع عند الاستلام والمحلي', desc: 'مسار طلب مهيأ للولايات الجزائرية ووسائل الدفع المحلية.' },
            { num: '03', title: 'إدارة الطلبات والمخزون والتنبيهات', desc: 'متابعة حالة التوصيل وتحديث المخزون وتنبيهات تلقائية.' }
          ]
        }
      }
    }
  };

  function normalizeMode(mode) {
    return VALID_MODES.indexOf(mode) !== -1 ? mode : 'studio';
  }

  function normalizeLang(lang) {
    return lang === 'fr' || lang === 'ar' ? lang : 'en';
  }

  function getScopeData(mode, lang) {
    var m = normalizeMode(mode);
    var l = normalizeLang(lang);
    var entry = SCOPE_CONFIG[m];
    return {
      mode: m,
      lang: l,
      index: entry.index,
      calcUrl: entry.calcUrl,
      startUrl: entry.startUrl,
      copy: entry.labels[l]
    };
  }

  function getScopeUrls(mode) {
    var entry = SCOPE_CONFIG[normalizeMode(mode)];
    return { calcUrl: entry.calcUrl, startUrl: entry.startUrl };
  }

  function initHeroScope(doc, win) {
    if (!doc) return null;
    var panel = doc.getElementById('hero-scope-panel');
    if (!panel) return null;

    var state = { mode: 'studio' };

    var eyebrowEl = panel.querySelector('[data-scope-el="eyebrow"]');
    var headingEl = panel.querySelector('[data-scope-el="heading"]');
    var includedLabelEl = panel.querySelector('[data-scope-el="included-label"]');
    var fitEl = panel.querySelector('[data-scope-el="fit"]');
    var timelineLabelEl = panel.querySelector('[data-scope-el="timeline-label"]');
    var timelineEl = panel.querySelector('[data-scope-el="timeline"]');
    var priceLabelEl = panel.querySelector('[data-scope-el="price-label"]');
    var priceEl = panel.querySelector('[data-scope-el="price"]');
    var summaryEl = panel.querySelector('[data-scope-el="summary"]');
    var calcLinkEl = panel.querySelector('[data-scope-el="calc-link"]');
    var startLinkEl = panel.querySelector('[data-scope-el="start-link"]');
    var listItems = panel.querySelectorAll('[data-scope-item]');
    var tabButtons = panel.querySelectorAll('[data-scope-mode]');

    function currentLang() {
      var l = doc.documentElement && doc.documentElement.lang;
      if (l === 'fr' || l === 'ar') return l;
      try {
        var stored = win && win.localStorage && win.localStorage.getItem('novaweb_lang');
        if (stored === 'fr' || stored === 'ar') return stored;
      } catch (e) {}
      return 'en';
    }

    function render(nextMode) {
      if (nextMode) state.mode = normalizeMode(nextMode);
      var lang = currentLang();
      var data = getScopeData(state.mode, lang);
      var c = data.copy;
      var arrowChar = lang === 'ar' ? '←' : '→';

      if (eyebrowEl) eyebrowEl.textContent = c.eyebrow;
      if (headingEl) headingEl.textContent = c.heading;
      if (includedLabelEl) includedLabelEl.textContent = c.includedLabel;
      if (fitEl) fitEl.textContent = c.fitPrefix + ' ' + c.fit;
      if (timelineLabelEl) timelineLabelEl.textContent = c.timelineLabel;
      if (timelineEl) timelineEl.textContent = c.timeline;
      if (priceLabelEl) priceLabelEl.textContent = c.priceLabel;
      if (priceEl) priceEl.textContent = c.price;
      if (summaryEl) summaryEl.textContent = c.summary;

      function setLinkWithArrow(linkEl, href, label) {
        if (!linkEl) return;
        linkEl.href = href;
        linkEl.textContent = label + ' ';
        var arrowSpan = doc.createElement('span');
        arrowSpan.className = 'arrow';
        arrowSpan.setAttribute('aria-hidden', 'true');
        arrowSpan.textContent = arrowChar;
        linkEl.appendChild(arrowSpan);
      }

      setLinkWithArrow(calcLinkEl, data.calcUrl, c.ctaCalc);
      setLinkWithArrow(startLinkEl, data.startUrl, c.ctaStart);

      listItems.forEach(function (row, idx) {
        var item = c.deliverables[idx];
        if (!item) return;
        var numNode = row.querySelector('[data-scope-el="item-num"]');
        var titleNode = row.querySelector('[data-scope-el="item-title"]');
        var descNode = row.querySelector('[data-scope-el="item-desc"]');
        if (numNode) numNode.textContent = item.num;
        if (titleNode) titleNode.textContent = item.title;
        if (descNode) descNode.textContent = item.desc;
      });

      tabButtons.forEach(function (btn) {
        var btnMode = btn.getAttribute('data-scope-mode');
        var btnData = getScopeData(btnMode, lang);
        btn.textContent = btnData.copy.tab;
        var isActive = btnMode === state.mode;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }

    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = normalizeMode(btn.getAttribute('data-scope-mode'));
        if (m !== state.mode) {
          render(m);
        }
        if (win && typeof win.dispatchEvent === 'function' && typeof win.CustomEvent === 'function') {
          win.dispatchEvent(new win.CustomEvent('novaweb:set3dmode', { detail: { mode: m } }));
        }
      });
    });

    if (win) {
      win.addEventListener('novaweb:3dmode', function (ev) {
        if (ev && ev.detail && ev.detail.mode) {
          var next = normalizeMode(ev.detail.mode);
          if (next !== state.mode) render(next);
        }
      });
    }

    if (typeof MutationObserver !== 'undefined' && doc.documentElement) {
      var langObs = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          if (mutations[i].attributeName === 'lang') {
            render();
            break;
          }
        }
      });
      langObs.observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }

    render('studio');
    return { render: render, getState: function () { return state.mode; } };
  }

  root.NovaWebScope = {
    VALID_MODES: VALID_MODES,
    SCOPE_CONFIG: SCOPE_CONFIG,
    normalizeMode: normalizeMode,
    normalizeLang: normalizeLang,
    getScopeData: getScopeData,
    getScopeUrls: getScopeUrls,
    initHeroScope: initHeroScope
  };

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        initHeroScope(document, window);
      }, { once: true });
    } else {
      initHeroScope(document, window);
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
