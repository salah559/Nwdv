/**
 * NovaWeb Project Cost Calculator (Algeria / DZD)
 * Admin: update PRICING and DELIVERY_RULES below.
 * All prices are in integer DZD.
 */
window.NovaWebCalculatorConfig = {
  currency: 'DZD',
  currencyLabel: 'DZD',
  currencySuffix: 'دج',
  localeFormat: 'en-DZ',
  disclaimer: {
    en: "This is an indicative estimate (starting/minimum range), not a final contract price. The final quotation depends on your exact requirements, content, integrations, and project scope.",
    fr: "Ceci est une estimation indicative (gamme de départ/minimum), pas un prix final contractuel. Le devis final dépend de vos besoins exacts, du contenu, des intégrations et de la portée du projet.",
    ar: "هذا تقدير إرشادي (نطاق بداية/حد أدنى) وليس سعرًا نهائيًا للتعاقد. يعتمد عرض السعر النهائي على متطلباتك الدقيقة والمحتوى والتكاملات ونطاق المشروع."
  },
  // Base prices (integer DZD) - smart entry pricing for Algerian market
  projectTypes: [
    { id: 'landing',      en: 'Landing page',                 fr: 'Landing page',                  ar: 'صفحة هبوط',                 base: 25000,  weeks: 1 },
    { id: 'website',      en: 'Professional website',        fr: 'Site web professionnel',       ar: 'موقع احترافي',              base: 45000,  weeks: 2 },
    { id: 'ecommerce',    en: 'E-commerce website',           fr: 'Site e-commerce',               ar: 'متجر إلكتروني',             base: 85000,  weeks: 4 },
    { id: 'webapp',       en: 'Web application',              fr: 'Application web',               ar: 'تطبيق ويب',                 base: 120000, weeks: 5 },
    { id: 'business',     en: 'Business management system',   fr: 'Système de gestion métier',    ar: 'نظام إدارة أعمال',          base: 150000, weeks: 6 },
    { id: 'mobile',       en: 'Mobile-friendly web platform', fr: 'Plateforme web mobile',        ar: 'منصة ويب متوافقة مع الجوال', base: 100000, weeks: 4 }
  ],
  // Feature add-ons (integer DZD)
  features: [
    { id: 'seo',          en: 'Basic SEO setup',              fr: 'SEO de base',                   ar: 'تهيئة SEO أساسية',            price: 8000,   weeks: 0.5 },
    { id: 'blog',         en: 'Blog / Insights section',      fr: 'Blog / section articles',        ar: 'قسم مدونة / مقالات',         price: 10000,  weeks: 0.5 },
    { id: 'cms',          en: 'Admin dashboard / CMS',        fr: 'Dashboard admin / CMS',          ar: 'لوحة تحكم / CMS',            price: 30000,  weeks: 1.5 },
    { id: 'auth',         en: 'Login / user accounts',        fr: 'Connexion / comptes utilisateurs', ar: 'تسجيل دخول / حسابات مستخدمين', price: 25000, weeks: 1 },
    { id: 'payment',      en: 'Online payment integration',   fr: 'Intégration paiement en ligne',  ar: 'دمج الدفع الإلكتروني',       price: 20000,  weeks: 1 },
    { id: 'booking',      en: 'Booking / appointment system', fr: 'Réservation / rendez-vous',      ar: 'نظام حجز / مواعيد',          price: 20000,  weeks: 1 },
    { id: 'chat',         en: 'WhatsApp / chat integration',  fr: 'Intégration WhatsApp / chat',    ar: 'دمج واتساب / دردشة',         price: 5000,   weeks: 0.2 },
    { id: 'multilang',    en: 'Multilingual (EN/FR)',         fr: 'Multilingue (EN/FR)',            ar: 'تعدد اللغات (EN/FR)',        price: 12000,  weeks: 0.8 },
    { id: 'analytics',    en: 'Analytics & tracking setup',   fr: 'Analytics & suivi',              ar: 'إعداد التحليلات والتتبع',    price: 5000,   weeks: 0.2 },
    { id: 'maintenance',  en: 'Maintenance plan (1 month)',   fr: 'Maintenance (1 mois)',           ar: 'خطة صيانة (شهر واحد)',       price: 8000,   weeks: 0 }
  ],
  // Complexity multiplier (integer percent) to keep integer math
  complexity: [
    { id: 'simple',   en: 'Simple (basic needs)',      fr: 'Simple (besoins de base)',      ar: 'بسيط (احتياجات أساسية)',        percent: 100 },
    { id: 'standard', en: 'Standard (recommended)',     fr: 'Standard (recommandé)',          ar: 'قياسي (موصى به)',               percent: 120 },
    { id: 'advanced', en: 'Advanced (custom features)', fr: 'Avancé (fonctionnalités sur mesure)', ar: 'متقدم (ميزات مخصصة)',    percent: 150 }
  ],
  // Delivery speed adjustment
  delivery: [
    { id: 'normal', en: 'Normal timeline', fr: 'Délai normal',  ar: 'مدة عادية',   percent: 100, speedFactor: 1.0 },
    { id: 'fast',   en: 'Fast delivery',   fr: 'Livraison rapide', ar: 'تسليم سريع', percent: 115, speedFactor: 0.75 }
  ],
  // Pages/content size
  pages: [
    { id: 'small',  en: '1-3 pages/sections',  fr: '1-3 pages/sections',  ar: '1-3 صفحات/أقسام',  price: 0,      weeks: 0 },
    { id: 'medium', en: '4-7 pages/sections',  fr: '4-7 pages/sections',  ar: '4-7 صفحات/أقسام',  price: 15000,  weeks: 1 },
    { id: 'large',  en: '8-15 pages/sections', fr: '8-15 pages/sections', ar: '8-15 صفحة/قسم',    price: 35000,  weeks: 2 }
  ]
};
