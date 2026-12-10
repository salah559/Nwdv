import type {
  AddonOption,
  CurrencyCode,
  DesignLevelOption,
  LangCode,
  LocalizedText,
  MultiplierOption,
  PricingState,
  QuoteCalculation,
  QuoteLineItem,
  RecurringOption,
  ServiceCategory,
  ServiceOption
} from './types';

export const DEFAULT_DZD_PER_USDT = 245;
export const RATE_STORAGE_KEY = 'novaweb_dzd_usdt_rate';
export const QUOTE_SYNC_STORAGE_KEY = 'novaweb_smart_quote_draft';

export const INCLUDED_PAGES = 5;
export const EXTRA_PAGE_PRICE_DZD = 5000;
export const EXTRA_LANGUAGE_PRICE_DZD = 12000;
export const TRANSLATION_RATE_UP_TO_5_PAGES_DZD = 8000;
export const TRANSLATION_RATE_6_PLUS_PAGES_DZD = 15000;
export const DOMAIN_COM_ANNUAL_DZD = 3000;

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'website',
    label: { en: 'Website Development', fr: 'Développement de Sites Web', ar: 'تطوير المواقع الإلكترونية' },
    description: {
      en: 'Corporate sites, clinics, hotels, portals, and fast landing pages.',
      fr: 'Sites vitrines, cliniques, hôtels, portails et pages d’atterrissage.',
      ar: 'مواقع الشركات، العيادات، الفنادق، البوابات وصفحات الهبوط.'
    },
    supportsPages: true
  },
  {
    id: 'ecommerce',
    label: { en: 'E-commerce', fr: 'E-commerce', ar: 'التجارة الإلكترونية' },
    description: {
      en: 'Online stores with Algerian COD, delivery APIs, and local payments.',
      fr: 'Boutiques en ligne avec paiement à la livraison, APIs de livraison et CIB/Edahabia.',
      ar: 'متاجر إلكترونية متكاملة مع الدفع المحلي وشركات التوصيل الجزائرية.'
    },
    supportsPages: true
  },
  {
    id: 'webapp',
    label: { en: 'Web Apps & SaaS', fr: 'Applications Web & SaaS', ar: 'تطبيقات الويب وSaaS' },
    description: {
      en: 'Custom portals, CRM, ERP, SaaS platforms, and booking systems.',
      fr: 'Portails sur mesure, CRM, ERP, plateformes SaaS et systèmes de réservation.',
      ar: 'تطبيقات أعمال، أنظمة CRM وERP، منصات SaaS وأنظمة الحجز.'
    },
    supportsPages: true
  },
  {
    id: 'mobile',
    label: { en: 'Mobile Apps', fr: 'Applications Mobiles', ar: 'تطبيقات الهواتف' },
    description: {
      en: 'Native Android and cross-platform Android + iOS mobile experiences.',
      fr: 'Applications mobiles Android natives et multiplateformes Android + iOS.',
      ar: 'تطبيقات أندرويد أو تطبيقات مشتركة لأندرويد وiOS.'
    },
    supportsPages: true
  },
  {
    id: 'uiux',
    label: { en: 'UI/UX Design', fr: 'Design UI/UX', ar: 'تصميم UI/UX' },
    description: {
      en: 'Interactive Figma prototypes, design systems, and user flows.',
      fr: 'Prototypes Figma interactifs, systèmes de design et parcours utilisateurs.',
      ar: 'نماذج تفاعلية وتجربة مستخدم احترافية وأنظمة تصميم.'
    },
    supportsPages: true
  },
  {
    id: 'branding',
    label: { en: 'Branding', fr: 'Identité Visuelle', ar: 'الهوية البصرية' },
    description: {
      en: 'Logo systems, visual guidelines, and brand assets.',
      fr: 'Logotypes, chartes graphiques et supports de marque.',
      ar: 'الشعارات، الهوية البصرية الكاملة ودليل العلامة التجارية.'
    },
    supportsPages: false
  },
  {
    id: 'seo',
    label: { en: 'SEO & Content', fr: 'SEO & Contenu', ar: 'تحسين محركات البحث والمحتوى' },
    description: {
      en: 'Search optimization, technical indexing, and bilingual copywriting.',
      fr: 'Référencement naturel, optimisation technique et rédaction multilingue.',
      ar: 'تهيئة الموقع لمحركات البحث وكتابة المحتوى التسويقي.'
    },
    supportsPages: true
  },
  {
    id: 'maintenance',
    label: { en: 'Maintenance & Support', fr: 'Maintenance & Support', ar: 'الصيانة والدعم التقني' },
    description: {
      en: 'Audits, speed tuning, backups, security hardening, and SLA setup.',
      fr: 'Audits, performance, sauvegardes, sécurisation et suivi technique.',
      ar: 'فحص الأمان، تسريع الأداء، النسخ الاحتياطي والدعم المستمر.'
    },
    supportsPages: false
  },
  {
    id: 'custom',
    label: { en: 'Custom Development', fr: 'Développement Sur Mesure', ar: 'التطوير المخصص' },
    description: {
      en: 'API integrations, business automations, and specialized modules.',
      fr: 'Intégrations d’APIs, automatisations métiers et modules spécialisés.',
      ar: 'ربط الأنظمة البرمجية، الأتمتة وبناء الوحدات الخاصة.'
    },
    supportsPages: true
  }
];

export const SERVICE_OPTIONS: ServiceOption[] = [
  // Website Development (13)
  {
    id: 'web-landing',
    categoryId: 'website',
    label: { en: 'Landing Page', fr: 'Page d’atterrissage (Landing Page)', ar: 'صفحة هبوط (Landing Page)' },
    description: { en: 'Focused single-page conversion showcase.', fr: 'Page unique orientée conversion.', ar: 'صفحة واحدة مركزة للتعريف والتحويل.' },
    basePriceDzd: 35000,
    baseDays: 7,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-personal',
    categoryId: 'website',
    label: { en: 'Personal Website', fr: 'Site Personnel', ar: 'موقع شخصي' },
    description: { en: 'Executive bio, links, and contact channels.', fr: 'Profil professionnel, réalisations et contact.', ar: 'موقع تعريفي شخصي احترافي.' },
    basePriceDzd: 45000,
    baseDays: 10,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-basic-business',
    categoryId: 'website',
    label: { en: 'Basic Business Website', fr: 'Site Vitrine Standard', ar: 'موقع شركة أساسي' },
    description: { en: 'Essential company presentation with inquiry routing.', fr: 'Présentation claire de votre activité.', ar: 'موقع تعريفي أساسي للشركات.' },
    basePriceDzd: 55000,
    baseDays: 12,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-pro-business',
    categoryId: 'website',
    label: { en: 'Pro Business Website', fr: 'Site Entreprise Pro', ar: 'موقع شركة احترافي' },
    description: { en: 'Tailored structure, case studies, and lead funnels.', fr: 'Architecture complète avec études de cas.', ar: 'موقع متكامل للشركات النامية.' },
    basePriceDzd: 75000,
    baseDays: 16,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-custom-corporate',
    categoryId: 'website',
    label: { en: 'Custom Corporate Portal', fr: 'Site Corporate Sur Mesure', ar: 'موقع مؤسسي مخصص' },
    description: { en: 'Bespoke architecture for larger organizations.', fr: 'Portail sur mesure multi-départements.', ar: 'بوابة مؤسسية متقدمة ومخصصة بالكامل.' },
    basePriceDzd: 110000,
    baseDays: 22,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-medical',
    categoryId: 'website',
    label: { en: 'Medical / Dental Clinic', fr: 'Clinique Médicale / Dentaire', ar: 'موقع عيادة طبية / أسنان' },
    description: { en: 'Treatments, doctor profiles, and appointment booking.', fr: 'Soins, médecins et prise de rendez-vous.', ar: 'عرض التخصصات والأطباء وحجز المواعيد.' },
    basePriceDzd: 100000,
    baseDays: 18,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-hotel',
    categoryId: 'website',
    label: { en: 'Hotel & Hospitality', fr: 'Site Hôtel & Hébergement', ar: 'موقع فندق وسياحة' },
    description: { en: 'Rooms showcase, availability inquiry, and gallery.', fr: 'Chambres, galerie et demande de séjour.', ar: 'استعراض الغرف، المعرض وطلب الحجز.' },
    basePriceDzd: 130000,
    baseDays: 21,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-restaurant',
    categoryId: 'website',
    label: { en: 'Restaurant & Café', fr: 'Site Restaurant & Café', ar: 'موقع مطعم ومقهى' },
    description: { en: 'Interactive menu, table booking, and WhatsApp order.', fr: 'Menu digital, réservation de table et WhatsApp.', ar: 'قائمة طعام رقمية وحجز الطاولات.' },
    basePriceDzd: 75000,
    baseDays: 14,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-realestate',
    categoryId: 'website',
    label: { en: 'Real Estate Portal', fr: 'Portail Immobilier', ar: 'منصة عقارات' },
    description: { en: 'Property listings with wilaya/type/budget filters.', fr: 'Catalogue de biens avec filtres par wilaya.', ar: 'عرض العقارات مع فلاتر البحث والولايات.' },
    basePriceDzd: 150000,
    baseDays: 25,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-travel',
    categoryId: 'website',
    label: { en: 'Travel & Tourism Agency', fr: 'Agence de Voyage', ar: 'موقع وكالة سياحة وأسفار' },
    description: { en: 'Tour packages, Omra/excursions, and booking requests.', fr: 'Circuits, séjours et demandes de réservation.', ar: 'عرض الرحلات والبرامج السياحية والحجوزات.' },
    basePriceDzd: 100000,
    baseDays: 18,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-portfolio',
    categoryId: 'website',
    label: { en: 'Creative Portfolio', fr: 'Portfolio Créatif', ar: 'معرض أعمال (Portfolio)' },
    description: { en: 'Editorial showcase for architects, studios, and creators.', fr: 'Vitrine éditoriale pour créatifs et studios.', ar: 'عرض احترافي للأعمال والمشاريع.' },
    basePriceDzd: 50000,
    baseDays: 12,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-catalog',
    categoryId: 'website',
    label: { en: 'Product Catalog (No Cart)', fr: 'Catalogue Produits', ar: 'كتالوج منتجات (بدون دفع)' },
    description: { en: 'Browsable B2B/B2C product sheets with quote inquiries.', fr: 'Fiches produits structurées avec demande de devis.', ar: 'عرض المنتجات والمواصفات مع طلب تسعير.' },
    basePriceDzd: 100000,
    baseDays: 18,
    projectTypeValue: 'Website'
  },
  {
    id: 'web-news-blog',
    categoryId: 'website',
    label: { en: 'News / Magazine / Blog', fr: 'Média / Blog Éditorial', ar: 'موقع إخباري / مدونة' },
    description: { en: 'Article categories, editorial publishing CMS, and search.', fr: 'Gestion d’articles, catégories et moteur de recherche.', ar: 'نشر المقالات والتصنيفات ولوحة تحكم تحريرية.' },
    basePriceDzd: 110000,
    baseDays: 20,
    projectTypeValue: 'Website'
  },

  // E-commerce (5)
  {
    id: 'ecom-basic',
    categoryId: 'ecommerce',
    label: { en: 'Basic Online Store', fr: 'Boutique E-commerce Essentielle', ar: 'متجر إلكتروني أساسي' },
    description: { en: 'Product catalog, cart, and Cash-on-Delivery checkout.', fr: 'Catalogue, panier et commande COD simple.', ar: 'متجر متكامل مع سلة وطلب عند الاستلام.' },
    basePriceDzd: 150000,
    baseDays: 21,
    projectTypeValue: 'E-commerce'
  },
  {
    id: 'ecom-pro',
    categoryId: 'ecommerce',
    label: { en: 'Pro E-commerce Store', fr: 'Boutique E-commerce Pro', ar: 'متجر إلكتروني احترافي' },
    description: { en: 'Variants, wilaya shipping rules, stock & order dashboard.', fr: 'Variantes, tarifs par wilaya, gestion stock et commandes.', ar: 'متغيرات، أسعار التوصيل حسب الولاية ولوحة طلبات.' },
    basePriceDzd: 200000,
    baseDays: 28,
    projectTypeValue: 'E-commerce'
  },
  {
    id: 'ecom-advanced',
    categoryId: 'ecommerce',
    label: { en: 'Advanced E-commerce', fr: 'E-commerce Avancé', ar: 'متجر إلكتروني متقدم' },
    description: { en: 'Promo engine, customer accounts, invoices & analytics.', fr: 'Promotions, comptes clients, factures et analytics.', ar: 'كوبونات، حسابات عملاء، فواتير وإحصائيات.' },
    basePriceDzd: 250000,
    baseDays: 35,
    projectTypeValue: 'E-commerce'
  },
  {
    id: 'ecom-custom',
    categoryId: 'ecommerce',
    label: { en: 'Custom Commerce Platform', fr: 'Plateforme Commerce Sur Mesure', ar: 'منصة تجارة إلكترونية مخصصة' },
    description: { en: 'High-volume custom storefronts and ERP inventory sync.', fr: 'Architecture sur mesure et synchronisation stock.', ar: 'منصة تجارية مخصصة عالية الأداء.' },
    basePriceDzd: 400000,
    baseDays: 45,
    projectTypeValue: 'E-commerce'
  },
  {
    id: 'ecom-marketplace',
    categoryId: 'ecommerce',
    label: { en: 'Multi-Vendor Marketplace', fr: 'Marketplace Multi-Vendeurs', ar: 'سوق متعدد التجار (Marketplace)' },
    description: { en: 'Vendor portals, commission splits, payouts & moderation.', fr: 'Espaces vendeurs, commissions et gestion globale.', ar: 'لوحات للتجار، احتساب العمولات وإدارة السوق.' },
    basePriceDzd: 600000,
    baseDays: 60,
    projectTypeValue: 'E-commerce'
  },

  // Web Apps & SaaS (8)
  {
    id: 'app-simple',
    categoryId: 'webapp',
    label: { en: 'Simple Web Application', fr: 'Application Web Simple', ar: 'تطبيق ويب بسيط' },
    description: { en: 'Focused workflow app with database and user login.', fr: 'Application métier ciblée avec comptes.', ar: 'تطبيق ويب بواجهة مستخدم وقاعدة بيانات.' },
    basePriceDzd: 300000,
    baseDays: 30,
    projectTypeValue: 'Web application'
  },
  {
    id: 'app-pro',
    categoryId: 'webapp',
    label: { en: 'Pro Web Application', fr: 'Application Web Pro', ar: 'تطبيق ويب احترافي' },
    description: { en: 'Role-based dashboards, exports, and automated alerts.', fr: 'Tableaux de bord par rôle, exports et alertes.', ar: 'صلاحيات متعددة، تقارير وتنبيهات ذكية.' },
    basePriceDzd: 400000,
    baseDays: 42,
    projectTypeValue: 'Web application'
  },
  {
    id: 'app-advanced',
    categoryId: 'webapp',
    label: { en: 'Advanced Web Application', fr: 'Application Web Avancée', ar: 'تطبيق ويب متقدم' },
    description: { en: 'Complex real-time workflows, APIs, and audit logs.', fr: 'Flux temps réel, APIs externes et journaux.', ar: 'عمليات متقدمة، ربط برمجي وسجلات تدقيق.' },
    basePriceDzd: 600000,
    baseDays: 60,
    projectTypeValue: 'Web application'
  },
  {
    id: 'app-saas',
    categoryId: 'webapp',
    label: { en: 'SaaS Platform', fr: 'Plateforme SaaS', ar: 'منصة SaaS سحابية' },
    description: { en: 'Multi-tenant workspaces, plans, and billing workflows.', fr: 'Architecture multi-comptes, abonnements et gestion.', ar: 'نظام اشتراكات متعدد المؤسسات والمستخدمين.' },
    basePriceDzd: 500000,
    baseDays: 55,
    projectTypeValue: 'Custom software / SaaS'
  },
  {
    id: 'app-crm',
    categoryId: 'webapp',
    label: { en: 'CRM System', fr: 'Système CRM', ar: 'نظام إدارة العملاء (CRM)' },
    description: { en: 'Leads pipeline, client follow-ups, quotes & team tasks.', fr: 'Suivi prospects, clients, devis et tâches équipe.', ar: 'متابعة العملاء والمبيعات والمهام والفواتير.' },
    basePriceDzd: 350000,
    baseDays: 40,
    projectTypeValue: 'Business system'
  },
  {
    id: 'app-erp',
    categoryId: 'webapp',
    label: { en: 'ERP Business Suite', fr: 'Progiciel ERP Métier', ar: 'نظام تخطيط موارد المؤسسة (ERP)' },
    description: { en: 'Stock, purchasing, invoicing, HR & financial reporting.', fr: 'Stocks, achats, facturation, RH et comptabilité.', ar: 'المخزون، المشتريات، الفوترة والموارد البشرية.' },
    basePriceDzd: 600000,
    baseDays: 65,
    projectTypeValue: 'Business system'
  },
  {
    id: 'app-booking',
    categoryId: 'webapp',
    label: { en: 'Booking & Scheduling Platform', fr: 'Plateforme de Réservation', ar: 'منصة حجوزات ومواعيد' },
    description: { en: 'Calendars, slot availability, SMS/WhatsApp reminders.', fr: 'Agendas, créneaux et confirmations automatiques.', ar: 'جداول المواعيد والتوافر وإشعارات التأكيد.' },
    basePriceDzd: 300000,
    baseDays: 35,
    projectTypeValue: 'Web application'
  },
  {
    id: 'app-custom-mgmt',
    categoryId: 'webapp',
    label: { en: 'Custom Management System', fr: 'Système de Gestion Sur Mesure', ar: 'نظام إدارة مخصص' },
    description: { en: 'Built specifically around your internal operations.', fr: 'Conçu exactement selon vos processus internes.', ar: 'نظام مصمم بالكامل حسب دورة عمل شركتك.' },
    basePriceDzd: 350000,
    baseDays: 40,
    projectTypeValue: 'Business system'
  },

  // Mobile Apps (5)
  {
    id: 'mob-android-simple',
    categoryId: 'mobile',
    label: { en: 'Simple Android App', fr: 'Application Android Simple', ar: 'تطبيق أندرويد بسيط' },
    description: { en: 'Clean Android mobile app for focused customer journeys.', fr: 'Application Android fluide pour parcours ciblé.', ar: 'تطبيق أندرويد عملي بواجهات واضحة.' },
    basePriceDzd: 600000,
    baseDays: 45,
    projectTypeValue: 'Other'
  },
  {
    id: 'mob-android-pro',
    categoryId: 'mobile',
    label: { en: 'Pro Android App', fr: 'Application Android Pro', ar: 'تطبيق أندرويد احترافي' },
    description: { en: 'Rich offline sync, notifications, and admin backend.', fr: 'Mode hors-ligne, notifications push et back-office.', ar: 'إشعارات فورية، لوحة إدارة ومزامنة متقدمة.' },
    basePriceDzd: 800000,
    baseDays: 60,
    projectTypeValue: 'Other'
  },
  {
    id: 'mob-cross',
    categoryId: 'mobile',
    label: { en: 'Cross-Platform (Android + iOS)', fr: 'Multiplateforme (Android + iOS)', ar: 'تطبيق مشترك (Android + iOS)' },
    description: { en: 'Unified codebase published on Google Play & App Store.', fr: 'Base unique publiée sur Google Play & App Store.', ar: 'تطبيق واحد يعمل على أندرويد وآيفون.' },
    basePriceDzd: 900000,
    baseDays: 65,
    projectTypeValue: 'Other'
  },
  {
    id: 'mob-advanced',
    categoryId: 'mobile',
    label: { en: 'Advanced Mobile Platform', fr: 'Application Mobile Avancée', ar: 'تطبيق جوال متقدم' },
    description: { en: 'Live GPS tracking, real-time sockets, and multi-role apps.', fr: 'Géolocalisation temps réel, sockets et multi-rôles.', ar: 'تتبع مباشر، محادثات فورية وحسابات متعددة.' },
    basePriceDzd: 1200000,
    baseDays: 80,
    projectTypeValue: 'Other'
  },
  {
    id: 'mob-complex',
    categoryId: 'mobile',
    label: { en: 'Complex Custom App (By Quote)', fr: 'Projet Mobile Complexe (Sur Devis)', ar: 'تطبيق مخصص معقد (حسب دراسة المشروع)' },
    description: { en: 'Specialized hardware, banking, or high-scale mobility apps.', fr: 'Architecture spécifique estimée après audit technique.', ar: 'تطبيقات واسعة النطاق تسعّر بعد دراسة المتطلبات.' },
    basePriceDzd: null,
    baseDays: 90,
    projectTypeValue: 'Other'
  },

  // UI/UX Design
  {
    id: 'uiux-wireframes',
    categoryId: 'uiux',
    label: { en: 'UX Architecture & Wireframes', fr: 'Architecture UX & Wireframes', ar: 'هيكلة التجربة والنماذج الأولية' },
    description: { en: 'User journeys and low-fidelity screen blueprints.', fr: 'Parcours utilisateurs et maquettes fonctionnelles.', ar: 'تخطيط مسارات المستخدم وتوزيع الشاشات.' },
    basePriceDzd: 35000,
    baseDays: 8,
    projectTypeValue: 'Other'
  },
  {
    id: 'uiux-web',
    categoryId: 'uiux',
    label: { en: 'Website UI/UX Kit', fr: 'Design UI/UX Site Web', ar: 'تصميم واجهات موقع ويب' },
    description: { en: 'Responsive Figma screens + design tokens.', fr: 'Maquettes Figma desktop & mobile + système visuel.', ar: 'تصميم كامل الشاشات على Figma للويب والجوال.' },
    basePriceDzd: 55000,
    baseDays: 12,
    projectTypeValue: 'Other'
  },
  {
    id: 'uiux-saas',
    categoryId: 'uiux',
    label: { en: 'Web App / SaaS UI/UX System', fr: 'Système UI/UX App & SaaS', ar: 'تصميم واجهات تطبيق ويب / SaaS' },
    description: { en: 'Component library, complex tables, and interactive flows.', fr: 'Bibliothèque de composants et écrans métiers.', ar: 'مكتبة مكونات كاملة ولوحات تحكم تفاعلية.' },
    basePriceDzd: 95000,
    baseDays: 18,
    projectTypeValue: 'Other'
  },

  // Branding
  {
    id: 'brand-starter',
    categoryId: 'branding',
    label: { en: 'Logo & Visual Essentials', fr: 'Logo & Bases Visuelles', ar: 'تصميم الشعار والألوان' },
    description: { en: 'Primary logo, color palette, and social avatar kit.', fr: 'Logotype, palette couleurs et formats réseaux.', ar: 'شعار احترافي مع لوحة الألوان والخطوط.' },
    basePriceDzd: 30000,
    baseDays: 7,
    projectTypeValue: 'Other'
  },
  {
    id: 'brand-identity',
    categoryId: 'branding',
    label: { en: 'Startup Brand Identity', fr: 'Identité de Marque Complète', ar: 'هوية بصرية متكاملة' },
    description: { en: 'Logo variations, stationery, typography & guidelines.', fr: 'Déclinaisons logo, papeterie et charte graphique.', ar: 'شعار، مطبوعات، قوالب ودليل الاستخدام.' },
    basePriceDzd: 55000,
    baseDays: 12,
    projectTypeValue: 'Other'
  },
  {
    id: 'brand-book',
    categoryId: 'branding',
    label: { en: 'Enterprise Brand Book', fr: 'Brand Book & Direction Artistique', ar: 'دليل هوية شامل للمؤسسات' },
    description: { en: 'Complete visual direction, icon grid & marketing templates.', fr: 'Direction artistique complète et supports marketing.', ar: 'توجيه بصري متكامل وقوالب تسويقية جاهزة.' },
    basePriceDzd: 95000,
    baseDays: 18,
    projectTypeValue: 'Other'
  },

  // SEO & Content
  {
    id: 'seo-audit',
    categoryId: 'seo',
    label: { en: 'Technical SEO Audit & Indexing', fr: 'Audit SEO Technique & Indexation', ar: 'فحص وتهيئة SEO التقنية' },
    description: { en: 'Core Web Vitals, schema markup, sitemaps & Search Console.', fr: 'Core Web Vitals, données structurées et indexation.', ar: 'تحسين السرعة والبيانات المنظمة والفهرسة.' },
    basePriceDzd: 25000,
    baseDays: 6,
    projectTypeValue: 'Other'
  },
  {
    id: 'seo-growth',
    categoryId: 'seo',
    label: { en: 'On-Page & Local Algeria SEO', fr: 'SEO On-Page & Local Algérie', ar: 'تحسين السيو المحلي والصفحات' },
    description: { en: 'Keyword strategy, metadata, local presence & copy tuning.', fr: 'Mots-clés ciblés, balisage et visibilité locale.', ar: 'استهداف الكلمات المفتاحية والظهور المحلي.' },
    basePriceDzd: 45000,
    baseDays: 12,
    projectTypeValue: 'Other'
  },
  {
    id: 'seo-content-pack',
    categoryId: 'seo',
    label: { en: 'SEO + Bilingual Copywriting Pack', fr: 'Pack SEO & Rédaction Stratégique', ar: 'حزمة السيو وكتابة المحتوى' },
    description: { en: 'Full page copywriting paired with semantic SEO optimization.', fr: 'Rédaction complète des pages optimisée pour Google.', ar: 'صياغة احترافية لمحتوى الصفحات متوافقة مع محركات البحث.' },
    basePriceDzd: 75000,
    baseDays: 16,
    projectTypeValue: 'Other'
  },

  // Maintenance & Support
  {
    id: 'maint-hardening',
    categoryId: 'maintenance',
    label: { en: 'Security Hardening & Backup Setup', fr: 'Sécurisation & Sauvegardes', ar: 'تأمين الموقع والنسخ الاحتياطي' },
    description: { en: 'SSL, firewall rules, automated backups & vulnerability patch.', fr: 'SSL, pare-feu, sauvegardes automatisées et correctifs.', ar: 'فحص الثغرات، تفعيل الحماية والنسخ التلقائي.' },
    basePriceDzd: 20000,
    baseDays: 4,
    projectTypeValue: 'Other'
  },
  {
    id: 'maint-speed',
    categoryId: 'maintenance',
    label: { en: 'Performance & Speed Rescue', fr: 'Optimisation Vitesse & Performance', ar: 'تسريع الأداء وتحسين الاستجابة' },
    description: { en: 'Caching, media compression, bundle optimization & CDN.', fr: 'Cache, compression médias et optimisation chargement.', ar: 'ضغط الأصول وتحسين سرعة التحميل بشكل ملحوظ.' },
    basePriceDzd: 35000,
    baseDays: 7,
    projectTypeValue: 'Other'
  },

  // Custom Development
  {
    id: 'custom-api',
    categoryId: 'custom',
    label: { en: 'API / Third-Party Integration', fr: 'Intégration API & Connecteurs', ar: 'ربط برمجي (API Integration)' },
    description: { en: 'Connect existing tools, CRMs, ERPs, or payment gateways.', fr: 'Connexion entre vos logiciels, ERP et APIs externes.', ar: 'ربط موقعك أو نظامك مع أنظمة ومنصات خارجية.' },
    basePriceDzd: 65000,
    baseDays: 14,
    projectTypeValue: 'Automation / Integration'
  },
  {
    id: 'custom-automation',
    categoryId: 'custom',
    label: { en: 'Workflow Automation Engine', fr: 'Moteur d’Automatisation Métier', ar: 'أتمتة العمليات وسير العمل' },
    description: { en: 'Automated PDF invoicing, WhatsApp triggers, and reports.', fr: 'Facturation PDF, alertes WhatsApp et tâches planifiées.', ar: 'أتمتة الفواتير، الإشعارات والتقارير الدورية.' },
    basePriceDzd: 90000,
    baseDays: 18,
    projectTypeValue: 'Automation / Integration'
  },
  {
    id: 'custom-enterprise',
    categoryId: 'custom',
    label: { en: 'Custom Engineering (By Quote)', fr: 'Ingénierie Spéciale (Sur Devis)', ar: 'تطوير مخصص متقدم (حسب الدراسة)' },
    description: { en: 'Bespoke architecture scoped jointly with your team.', fr: 'Solution sur mesure chiffrée après atelier technique.', ar: 'حل هندسي خاص يُسعّر وفق المواصفات الدقيقة.' },
    basePriceDzd: null,
    baseDays: 45,
    projectTypeValue: 'Custom software / SaaS'
  }
];

export const LANGUAGES_LIST = [
  { id: 'ar', label: { en: 'Arabic (Auto-RTL)', fr: 'Arabe (Auto-RTL)', ar: 'العربية (توجيه RTL تلقائي)' } },
  { id: 'fr', label: { en: 'French', fr: 'Français', ar: 'الفرنسية' } },
  { id: 'en', label: { en: 'English', fr: 'Anglais', ar: 'الإنجليزية' } },
  { id: 'es', label: { en: 'Spanish', fr: 'Espagnol', ar: 'الإسبانية' } }
];

export const DESIGN_LEVELS: DesignLevelOption[] = [
  {
    id: 'basic',
    label: { en: 'Basic Clean Layout', fr: 'Design Essentiel', ar: 'تصميم أساسي نظيف' },
    description: { en: 'Structured layout using clean typographic blocks.', fr: 'Mise en page structurée et rapide.', ar: 'تخطيط منظم وعملي جاهز للانطلاق.' },
    priceDzd: 0,
    days: 0
  },
  {
    id: 'custom_template',
    label: { en: 'Customized Branding Layout', fr: 'Design Personnalisé', ar: 'قالب مخصص لهويتك' },
    description: { en: 'Adapted spacing, colors, and section rhythm to your brand.', fr: 'Adaptation complète aux codes de votre marque.', ar: 'تخصيص الألوان والتفاصيل وفق هويتك.' },
    priceDzd: 15000,
    days: 3
  },
  {
    id: 'pro_uiux',
    label: { en: 'Pro UI/UX Architecture', fr: 'Design UI/UX Pro', ar: 'تصميم UI/UX احترافي' },
    description: { en: 'Bespoke wireframes, conversion hierarchy & responsive polish.', fr: 'Conception UI/UX sur mesure orientée conversion.', ar: 'تجربة مستخدم مصممة لرفع التحويل والثقة.' },
    priceDzd: 35000,
    days: 6
  },
  {
    id: 'premium',
    label: { en: 'Premium Editorial System', fr: 'Design Premium Éditorial', ar: 'تصميم فاخر (Premium)' },
    description: { en: 'Art-directed sections, micro-details & dark/light refinement.', fr: 'Direction artistique poussée et mode sombre/clair.', ar: 'مستوى بصري راقٍ مع وضع نهاري وليلي.' },
    priceDzd: 60000,
    days: 10
  },
  {
    id: 'advanced_interactive',
    label: { en: 'Advanced Interactive Flagship', fr: 'Expérience Interactive Avancée', ar: 'تجربة تفاعلية متطورة' },
    description: { en: 'Signature digital showcase engineered to stand out.', fr: 'Expérience digitale signature haute interaction.', ar: 'واجهة تفاعلية مميزة بأعلى مستوى إبداعي.' },
    priceDzd: 90000,
    days: 14
  }
];

export const ANIMATION_OPTIONS: AddonOption[] = [
  {
    id: 'anim-scroll',
    label: { en: 'Scroll Reveals & Micro-Interactions', fr: 'Animations au Scroll', ar: 'حركات التمرير والتفاعل الدقيق' },
    priceDzd: 8000,
    days: 2
  },
  {
    id: 'anim-gsap',
    label: { en: 'GSAP Choreographed Timelines', fr: 'Séquences GSAP Chorégraphiées', ar: 'حركات متسلسلة احترافية (GSAP)' },
    priceDzd: 18000,
    days: 4
  },
  {
    id: 'anim-threejs',
    label: { en: 'Three.js / Interactive 3D Scene', fr: 'Scène 3D Interactive Three.js', ar: 'مجسمات وتجارب ثلاثية الأبعاد (Three.js)' },
    priceDzd: 45000,
    days: 8
  },
  {
    id: 'anim-parallax',
    label: { en: 'Layered Parallax Depth', fr: 'Profondeur Parallaxe', ar: 'تأثيرات العمق المتوازي (Parallax)' },
    priceDzd: 10000,
    days: 2
  },
  {
    id: 'anim-bg',
    label: { en: 'Interactive Shader / Canvas Backdrop', fr: 'Arrière-plan Interactif Canvas', ar: 'خلفيات تفاعلية ديناميكية' },
    priceDzd: 15000,
    days: 3
  },
  {
    id: 'anim-hero',
    label: { en: 'Animated Flagship Hero', fr: 'Section Hero Animée', ar: 'واجهة افتتاحية متحركة (Animated Hero)' },
    priceDzd: 12000,
    days: 2
  },
  {
    id: 'anim-transitions',
    label: { en: 'Smooth Page Transitions', fr: 'Transitions de Pages Fluides', ar: 'انتقالات سلسة بين الصفحات' },
    priceDzd: 10000,
    days: 2
  }
];

export const FEATURE_OPTIONS: AddonOption[] = [
  {
    id: 'feat-admin',
    label: { en: 'Admin CMS Dashboard', fr: 'Tableau de Bord Admin', ar: 'لوحة تحكم لإدارة المحتوى' },
    priceDzd: 30000,
    days: 5
  },
  {
    id: 'feat-auth',
    label: { en: 'User Accounts & Role Permissions', fr: 'Comptes Clients & Rôles', ar: 'نظام عضويات وصلاحيات' },
    priceDzd: 25000,
    days: 4
  },
  {
    id: 'feat-whatsapp',
    label: { en: 'WhatsApp Lead / Order Routing', fr: 'Intégration Commandes WhatsApp', ar: 'إرسال الطلبات والحجوزات عبر واتساب' },
    priceDzd: 10000,
    days: 1
  },
  {
    id: 'feat-booking',
    label: { en: 'Appointment / Booking Calendar', fr: 'Agenda & Prise de Rendez-vous', ar: 'نظام حجز المواعيد' },
    priceDzd: 28000,
    days: 5
  },
  {
    id: 'feat-pdf-invoice',
    label: { en: 'Automated PDF Invoices / Quotes', fr: 'Génération Factures / Devis PDF', ar: 'توليد فواتير وعروض أسعار PDF تلقائيًا' },
    priceDzd: 20000,
    days: 3
  },
  {
    id: 'feat-analytics',
    label: { en: 'Meta Pixel / GA4 & Conversion Events', fr: 'Meta Pixel / GA4 & Conversions', ar: 'ربط التحليلات وMeta Pixel' },
    priceDzd: 8000,
    days: 1
  }
];

export const DELIVERY_API_OPTIONS: AddonOption[] = [
  { id: 'del-yalidine', label: { en: 'Yalidine Express API', fr: 'API Yalidine Express', ar: 'ربط Yalidine Express' }, priceDzd: 20000, days: 3 },
  { id: 'del-zrexpress', label: { en: 'ZR Express API', fr: 'API ZR Express', ar: 'ربط ZR Express' }, priceDzd: 20000, days: 3 },
  { id: 'del-maystro', label: { en: 'Maystro Delivery API', fr: 'API Maystro Delivery', ar: 'ربط Maystro Delivery' }, priceDzd: 20000, days: 3 },
  { id: 'del-noest', label: { en: 'Noest Express API', fr: 'API Noest Express', ar: 'ربط Noest Express' }, priceDzd: 20000, days: 3 }
];

export const PAYMENT_OPTIONS: AddonOption[] = [
  {
    id: 'pay-cod',
    label: { en: 'Cash on Delivery (COD)', fr: 'Paiement à la livraison (COD)', ar: 'الدفع عند الاستلام (COD)' },
    priceDzd: 0,
    days: 0,
    included: true
  },
  {
    id: 'pay-cib',
    label: { en: 'CIB Interbank Card (SATIM)', fr: 'Carte CIB (SATIM)', ar: 'الدفع ببطاقة CIB' },
    priceDzd: 35000,
    days: 5
  },
  {
    id: 'pay-edahabia',
    label: { en: 'Edahabia (Algérie Poste)', fr: 'Carte Edahabia (Algérie Poste)', ar: 'البطاقة الذهبية (بريد الجزائر)' },
    priceDzd: 35000,
    days: 5
  },
  {
    id: 'pay-intl',
    label: { en: 'International Cards (Stripe / Visa)', fr: 'Cartes Internationales (Visa/MC)', ar: 'الدفع الدولي (Visa / Stripe)' },
    priceDzd: 40000,
    days: 5
  }
];

export const COMPLEXITY_MULTIPLIERS: MultiplierOption[] = [
  {
    id: 'cx-standard',
    label: { en: 'Standard Architecture (x1.00)', fr: 'Architecture Standard (x1.00)', ar: 'بنية قياسية (x1.00)' },
    description: { en: 'Clean production setup without custom backend scale.', fr: 'Architecture standard optimisée.', ar: 'تنفيذ قياسي متكامل.' },
    multiplier: 1.0,
    daysFactor: 1.0
  },
  {
    id: 'cx-moderate',
    label: { en: 'Custom Integrations & Logic (x1.15)', fr: 'Logique & Intégrations Avancées (x1.15)', ar: 'تكاملات مخصصة (x1.15)' },
    description: { en: 'Custom rules, multi-step state, and webhook flows.', fr: 'Règles métiers et flux multi-étapes.', ar: 'قواعد عمل مخصصة وتدفقات مترابطة.' },
    multiplier: 1.15,
    daysFactor: 1.15
  },
  {
    id: 'cx-high',
    label: { en: 'High-Concurrency & Hardened (x1.30)', fr: 'Haute Disponibilité & Sécurité (x1.30)', ar: 'أداء عالٍ وتأمين متقدم (x1.30)' },
    description: { en: 'Strict RBAC, rate guards, caching, and load readiness.', fr: 'Contrôles d’accès stricts et haute charge.', ar: 'حماية متقدمة وصلاحيات دقيقة لضغط الاستخدام.' },
    multiplier: 1.3,
    daysFactor: 1.25
  },
  {
    id: 'cx-enterprise',
    label: { en: 'Enterprise Scale (x1.50)', fr: 'Architecture Entreprise (x1.50)', ar: 'مقياس مؤسسي خاص (x1.50)' },
    description: { en: 'Distributed services, audit trails, and dedicated QA.', fr: 'Services distribués, traçabilité et QA dédiée.', ar: 'بنية مؤسسية شاملة مع اختبارات دقيقة.' },
    multiplier: 1.5,
    daysFactor: 1.4
  }
];

export const DELIVERY_PRIORITIES: MultiplierOption[] = [
  {
    id: 'prio-standard',
    label: { en: 'Standard Schedule (x1.00)', fr: 'Délai Standard (x1.00)', ar: 'الجدول القياسي (x1.00)' },
    description: { en: 'Balanced engineering pace with standard rate.', fr: 'Rythme normal au tarif standard.', ar: 'وتيرة تنفيذ متوازنة بالسعر الأساسي.' },
    multiplier: 1.0,
    daysFactor: 1.0
  },
  {
    id: 'prio-fast',
    label: { en: 'Priority Fast-Track (+20%)', fr: 'Livraison Prioritaire (+20%)', ar: 'تسليم أولوية سريعة (+20%)' },
    description: { en: 'Dedicated sprint allocation (~30% faster delivery).', fr: 'Équipe prioritaire (~30% plus rapide).', ar: 'تخصيص فريق سريع يقلص المدة بنحو 30%.' },
    multiplier: 1.2,
    daysFactor: 0.72
  },
  {
    id: 'prio-urgent',
    label: { en: 'Urgent Express (+35%)', fr: 'Livraison Express Urgente (+35%)', ar: 'تنفيذ مستعجل Express (+35%)' },
    description: { en: 'Accelerated deadline (~45% faster turnaround).', fr: 'Délai accéléré (~45% plus rapide).', ar: 'أقصى سرعة تنفيذ لتقليص المدة بنحو 45%.' },
    multiplier: 1.35,
    daysFactor: 0.55
  }
];

export const HOSTING_OPTIONS: RecurringOption[] = [
  {
    id: 'host-none',
    label: { en: 'Self-Hosted / Client Server', fr: 'Hébergement Client', ar: 'لدى العميل (بدون استضافة)' },
    priceDzd: 0,
    billing: 'none'
  },
  {
    id: 'host-starter',
    label: { en: 'Managed Starter Cloud (8,000 DA/yr)', fr: 'Cloud Starter Géré (8 000 DA/an)', ar: 'استضافة سحابية أساسية (8,000 دج/سنة)' },
    priceDzd: 8000,
    billing: 'annual'
  },
  {
    id: 'host-business',
    label: { en: 'Business Cloud NVMe (18,000 DA/yr)', fr: 'Cloud Business NVMe (18 000 DA/an)', ar: 'استضافة أعمال سريعة NVMe (18,000 دج/سنة)' },
    priceDzd: 18000,
    billing: 'annual'
  },
  {
    id: 'host-dedicated',
    label: { en: 'Dedicated High-Availability (35,000 DA/yr)', fr: 'Serveur Dédié Haute Dispo (35 000 DA/an)', ar: 'خادم مخصص عالي الاعتمادية (35,000 دج/سنة)' },
    priceDzd: 35000,
    billing: 'annual'
  }
];

export const MAINTENANCE_OPTIONS: RecurringOption[] = [
  {
    id: 'maint-none',
    label: { en: 'No Monthly Retainer', fr: 'Sans forfait mensuel', ar: 'بدون عقد صيانة شهري' },
    priceDzd: 0,
    billing: 'none'
  },
  {
    id: 'maint-basic',
    label: { en: 'Essential Care (8,000 DA/mo)', fr: 'Suivi Essentiel (8 000 DA/mois)', ar: 'صيانة أساسية ومراقبة (8,000 دج/شهر)' },
    priceDzd: 8000,
    billing: 'monthly'
  },
  {
    id: 'maint-growth',
    label: { en: 'Growth Support & Updates (16,000 DA/mo)', fr: 'Support Évolutif (16 000 DA/mois)', ar: 'دعم وتحديثات شهرية (16,000 دج/شهر)' },
    priceDzd: 16000,
    billing: 'monthly'
  },
  {
    id: 'maint-enterprise',
    label: { en: 'Priority 24/7 SLA (30,000 DA/mo)', fr: 'SLA Prioritaire 24/7 (30 000 DA/mois)', ar: 'دعم فوري واتفاقية مستوى خدمة (30,000 دج/شهر)' },
    priceDzd: 30000,
    billing: 'monthly'
  }
];

export function getInitialPricingState(initialTypeSlug?: string | null): PricingState {
  let categoryId: PricingState['categoryId'] = 'website';
  let serviceId = 'web-pro-business';

  if (initialTypeSlug) {
    const slug = initialTypeSlug.toLowerCase();
    if (slug.includes('ecom')) {
      categoryId = 'ecommerce';
      serviceId = 'ecom-pro';
    } else if (slug.includes('business') || slug.includes('crm') || slug.includes('erp')) {
      categoryId = 'webapp';
      serviceId = 'app-custom-mgmt';
    } else if (slug.includes('app') || slug.includes('saas')) {
      categoryId = 'webapp';
      serviceId = 'app-pro';
    } else if (slug.includes('mobile')) {
      categoryId = 'mobile';
      serviceId = 'mob-cross';
    } else if (slug.includes('auto') || slug.includes('custom')) {
      categoryId = 'custom';
      serviceId = 'custom-api';
    } else if (slug.includes('landing')) {
      categoryId = 'website';
      serviceId = 'web-landing';
    }
  }

  return {
    categoryId,
    serviceId,
    pagesCount: 5,
    languages: ['en'],
    professionalTranslation: false,
    designLevelId: 'pro_uiux',
    animations: [],
    features: [],
    deliveryApis: [],
    payments: ['pay-cod'],
    complexityId: 'cx-standard',
    priorityId: 'prio-standard',
    domainIncluded: false,
    hostingId: 'host-none',
    maintenanceId: 'maint-none'
  };
}

export function pickText(text: LocalizedText, lang: LangCode): string {
  if (lang === 'ar') return text.ar || text.en;
  if (lang === 'fr') return text.fr || text.en;
  return text.en;
}

export function formatAmount(
  amountDzd: number | null,
  currency: CurrencyCode,
  lang: LangCode,
  dzdPerUsdt: number = DEFAULT_DZD_PER_USDT
): string {
  if (amountDzd === null) {
    if (lang === 'ar') return 'حسب دراسة المشروع';
    if (lang === 'fr') return 'Sur devis';
    return 'By Quote';
  }
  const safeDzd = Math.max(0, Math.round(amountDzd));
  if (currency === 'USDT') {
    const safeRate = dzdPerUsdt > 0 ? dzdPerUsdt : DEFAULT_DZD_PER_USDT;
    const usdt = Math.round((safeDzd / safeRate) * 100) / 100;
    const formatted = usdt.toLocaleString('en-US', {
      minimumFractionDigits: usdt % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
    return `${formatted} USDT`;
  }
  const numStr = safeDzd.toLocaleString('en-US');
  return lang === 'ar' ? `${numStr} دج` : `${numStr} DA`;
}

export function calculateQuote(state: PricingState): QuoteCalculation {
  const category =
    SERVICE_CATEGORIES.find((c) => c.id === state.categoryId) || SERVICE_CATEGORIES[0];
  const service =
    SERVICE_OPTIONS.find((s) => s.id === state.serviceId && s.categoryId === category.id) ||
    SERVICE_OPTIONS.find((s) => s.categoryId === category.id) ||
    SERVICE_OPTIONS[0];

  const isByQuote = service.basePriceDzd === null;
  const baseDzd = service.basePriceDzd;

  const pagesCount = category.supportsPages
    ? Math.max(1, Math.min(100, Math.round(Number(state.pagesCount) || INCLUDED_PAGES)))
    : INCLUDED_PAGES;
  const extraPagesCount = category.supportsPages ? Math.max(0, pagesCount - INCLUDED_PAGES) : 0;
  const pagesCostDzd = extraPagesCount * EXTRA_PAGE_PRICE_DZD;

  const selectedLanguages = Array.from(new Set(state.languages.length ? state.languages : ['en']));
  const extraLanguagesCount = Math.max(0, selectedLanguages.length - 1);
  const languagesCostDzd = extraLanguagesCount * EXTRA_LANGUAGE_PRICE_DZD;
  const autoRtl = selectedLanguages.includes('ar');

  const translationTierRateDzd =
    pagesCount <= INCLUDED_PAGES
      ? TRANSLATION_RATE_UP_TO_5_PAGES_DZD
      : TRANSLATION_RATE_6_PLUS_PAGES_DZD;
  const translationCostDzd = state.professionalTranslation
    ? selectedLanguages.length * translationTierRateDzd
    : 0;

  const designLevel =
    DESIGN_LEVELS.find((d) => d.id === state.designLevelId) || DESIGN_LEVELS[0];
  const designCostDzd = designLevel.priceDzd;

  const selectedAnimations = ANIMATION_OPTIONS.filter((a) => state.animations.includes(a.id));
  const animationsCostDzd = selectedAnimations.reduce((sum, a) => sum + a.priceDzd, 0);

  const selectedFeatures = FEATURE_OPTIONS.filter((f) => state.features.includes(f.id));
  const featuresCostDzd = selectedFeatures.reduce((sum, f) => sum + f.priceDzd, 0);

  const selectedDelivery = DELIVERY_API_OPTIONS.filter((d) => state.deliveryApis.includes(d.id));
  const deliveryApisCostDzd = selectedDelivery.reduce((sum, d) => sum + d.priceDzd, 0);

  const paymentIds = state.payments.includes('pay-cod')
    ? state.payments
    : ['pay-cod', ...state.payments];
  const selectedPayments = PAYMENT_OPTIONS.filter((p) => paymentIds.includes(p.id));
  const paymentsCostDzd = selectedPayments.reduce((sum, p) => sum + p.priceDzd, 0);

  const addonsSum =
    pagesCostDzd +
    languagesCostDzd +
    translationCostDzd +
    designCostDzd +
    animationsCostDzd +
    featuresCostDzd +
    deliveryApisCostDzd +
    paymentsCostDzd;

  const oneTimeSubtotalDzd = (baseDzd ?? 0) + addonsSum;

  const complexityMultiplier =
    COMPLEXITY_MULTIPLIERS.find((m) => m.id === state.complexityId) || COMPLEXITY_MULTIPLIERS[0];
  const priorityMultiplier =
    DELIVERY_PRIORITIES.find((p) => p.id === state.priorityId) || DELIVERY_PRIORITIES[0];

  const afterComplexityDzd = Math.round(oneTimeSubtotalDzd * complexityMultiplier.multiplier);
  const adjustedTotalDzd = Math.round(afterComplexityDzd * priorityMultiplier.multiplier);

  const oneTimeTotalDzd = isByQuote ? null : adjustedTotalDzd;
  const oneTimeAddonsOnlyDzd = Math.round(
    addonsSum * complexityMultiplier.multiplier * priorityMultiplier.multiplier
  );

  const hosting = HOSTING_OPTIONS.find((h) => h.id === state.hostingId) || HOSTING_OPTIONS[0];
  const maintenance =
    MAINTENANCE_OPTIONS.find((m) => m.id === state.maintenanceId) || MAINTENANCE_OPTIONS[0];

  const annualDomainDzd = state.domainIncluded ? DOMAIN_COM_ANNUAL_DZD : 0;
  const annualHostingDzd = hosting.priceDzd;
  const annualTotalDzd = annualDomainDzd + annualHostingDzd;
  const monthlyMaintenanceDzd = maintenance.priceDzd;

  const rawDays =
    service.baseDays +
    Math.ceil(extraPagesCount * 0.6) +
    extraLanguagesCount * 2 +
    designLevel.days +
    selectedAnimations.reduce((s, a) => s + a.days, 0) +
    selectedFeatures.reduce((s, f) => s + f.days, 0) +
    selectedDelivery.reduce((s, d) => s + d.days, 0) +
    selectedPayments.reduce((s, p) => s + p.days, 0);

  const scaledDays = Math.max(
    4,
    Math.round(rawDays * complexityMultiplier.daysFactor * priorityMultiplier.daysFactor)
  );
  const estimatedDaysMin = scaledDays;
  const estimatedDaysMax = scaledDays + Math.max(2, Math.round(scaledDays * 0.18));

  const lineItems: QuoteLineItem[] = [
    {
      key: 'base',
      label: service.label,
      amountDzd: baseDzd,
      kind: 'one_time'
    }
  ];

  if (pagesCostDzd > 0) {
    lineItems.push({
      key: 'pages',
      label: {
        en: `Extra pages (${extraPagesCount} × 5,000 DA)`,
        fr: `Pages supplémentaires (${extraPagesCount} × 5 000 DA)`,
        ar: `صفحات إضافية (${extraPagesCount} × 5,000 دج)`
      },
      amountDzd: pagesCostDzd,
      kind: 'one_time'
    });
  }

  if (languagesCostDzd > 0) {
    lineItems.push({
      key: 'languages',
      label: {
        en: `Additional languages (+${extraLanguagesCount})`,
        fr: `Langues supplémentaires (+${extraLanguagesCount})`,
        ar: `لغات إضافية (+${extraLanguagesCount})`
      },
      amountDzd: languagesCostDzd,
      kind: 'one_time'
    });
  }

  if (translationCostDzd > 0) {
    lineItems.push({
      key: 'translation',
      label: {
        en: `Professional translation (${selectedLanguages.length} lang)`,
        fr: `Traduction professionnelle (${selectedLanguages.length} lang)`,
        ar: `ترجمة احترافية (${selectedLanguages.length} لغات)`
      },
      amountDzd: translationCostDzd,
      kind: 'one_time'
    });
  }

  if (designCostDzd > 0) {
    lineItems.push({
      key: 'design',
      label: designLevel.label,
      amountDzd: designCostDzd,
      kind: 'one_time'
    });
  }

  if (animationsCostDzd > 0) {
    lineItems.push({
      key: 'animations',
      label: {
        en: `Motion & animations (${selectedAnimations.length})`,
        fr: `Animations & effets (${selectedAnimations.length})`,
        ar: `الحركات والتأثيرات (${selectedAnimations.length})`
      },
      amountDzd: animationsCostDzd,
      kind: 'one_time'
    });
  }

  if (featuresCostDzd > 0) {
    lineItems.push({
      key: 'features',
      label: {
        en: `Platform features (${selectedFeatures.length})`,
        fr: `Fonctionnalités (${selectedFeatures.length})`,
        ar: `ميزات المنصة (${selectedFeatures.length})`
      },
      amountDzd: featuresCostDzd,
      kind: 'one_time'
    });
  }

  if (deliveryApisCostDzd > 0) {
    lineItems.push({
      key: 'delivery_apis',
      label: {
        en: `Algerian delivery APIs (${selectedDelivery.length})`,
        fr: `APIs livraison Algérie (${selectedDelivery.length})`,
        ar: `ربط شركات التوصيل (${selectedDelivery.length})`
      },
      amountDzd: deliveryApisCostDzd,
      kind: 'one_time'
    });
  }

  if (paymentsCostDzd > 0) {
    lineItems.push({
      key: 'payments',
      label: {
        en: 'Payment gateways',
        fr: 'Passerelles de paiement',
        ar: 'بوابات الدفع الإلكتروني'
      },
      amountDzd: paymentsCostDzd,
      kind: 'one_time'
    });
  }

  if (annualDomainDzd > 0) {
    lineItems.push({
      key: 'domain',
      label: { en: '.com Domain registration', fr: 'Nom de domaine .com', ar: 'نطاق .com سنوي' },
      amountDzd: annualDomainDzd,
      kind: 'annual'
    });
  }

  if (annualHostingDzd > 0) {
    lineItems.push({
      key: 'hosting',
      label: hosting.label,
      amountDzd: annualHostingDzd,
      kind: 'annual'
    });
  }

  if (monthlyMaintenanceDzd > 0) {
    lineItems.push({
      key: 'maintenance',
      label: maintenance.label,
      amountDzd: monthlyMaintenanceDzd,
      kind: 'monthly'
    });
  }

  return {
    service,
    category,
    isByQuote,
    baseDzd,
    extraPagesCount,
    pagesCostDzd,
    extraLanguagesCount,
    languagesCostDzd,
    autoRtl,
    translationTierRateDzd,
    translationCostDzd,
    designLevel,
    designCostDzd,
    animationsCostDzd,
    featuresCostDzd,
    deliveryApisCostDzd,
    paymentsCostDzd,
    oneTimeSubtotalDzd,
    complexityMultiplier,
    priorityMultiplier,
    afterComplexityDzd,
    oneTimeTotalDzd,
    oneTimeAddonsOnlyDzd,
    annualDomainDzd,
    annualHostingDzd,
    annualTotalDzd,
    monthlyMaintenanceDzd,
    estimatedDaysMin,
    estimatedDaysMax,
    lineItems
  };
}

export function buildSyncedFormPayload(
  state: PricingState,
  quote: QuoteCalculation,
  lang: LangCode,
  currency: CurrencyCode,
  dzdPerUsdt: number
): { packageName: string; messageBlock: string; budgetRange: string; projectTypeValue: string } {
  const serviceName = pickText(quote.service.label, lang);
  const categoryName = pickText(quote.category.label, lang);
  const totalFormatted = formatAmount(quote.oneTimeTotalDzd, currency, lang, dzdPerUsdt);
  const totalDzdFormatted = formatAmount(quote.oneTimeTotalDzd, 'DZD', lang, dzdPerUsdt);

  const packageName = quote.isByQuote
    ? `${categoryName} — ${serviceName} (${totalDzdFormatted})`
    : `${categoryName} — ${serviceName} · ${totalDzdFormatted}`;

  const deliveryNames = DELIVERY_API_OPTIONS.filter((d) => state.deliveryApis.includes(d.id))
    .map((d) => pickText(d.label, lang));
  const paymentNames = PAYMENT_OPTIONS.filter(
    (p) => p.included || state.payments.includes(p.id)
  ).map((p) => pickText(p.label, lang));
  const animNames = ANIMATION_OPTIONS.filter((a) => state.animations.includes(a.id)).map((a) =>
    pickText(a.label, lang)
  );
  const featNames = FEATURE_OPTIONS.filter((f) => state.features.includes(f.id)).map((f) =>
    pickText(f.label, lang)
  );

  const lines = [
    lang === 'ar'
      ? '--- ملخص التسعير الذكي (NOVAWEB) ---'
      : lang === 'fr'
      ? '--- RÉCAPITULATIF DEVIS INTELLIGENT (NOVAWEB) ---'
      : '--- NOVAWEB SMART ESTIMATE SUMMARY ---',
    `${lang === 'ar' ? 'الخدمة' : lang === 'fr' ? 'Service' : 'Service'}: ${categoryName} / ${serviceName}`,
    `${lang === 'ar' ? 'التكلفة التقديرية (مرة واحدة)' : lang === 'fr' ? 'Total projet (unique)' : 'One-time estimate'}: ${totalDzdFormatted}${currency === 'USDT' ? ` (~${totalFormatted})` : ''}`,
    `${lang === 'ar' ? 'المدة المقدرة' : lang === 'fr' ? 'Délai estimé' : 'Estimated timeline'}: ${quote.estimatedDaysMin}–${quote.estimatedDaysMax} ${lang === 'ar' ? 'أيام' : lang === 'fr' ? 'jours' : 'days'}`,
    `${lang === 'ar' ? 'الصفحات واللغات' : lang === 'fr' ? 'Pages & Langues' : 'Pages & Languages'}: ${state.pagesCount} ${lang === 'ar' ? 'صفحة' : 'pages'} | ${state.languages.map((l) => l.toUpperCase()).join(', ')}${quote.autoRtl ? ' (Auto-RTL)' : ''}`,
    `${lang === 'ar' ? 'مستوى التصميم' : lang === 'fr' ? 'Niveau de design' : 'Design tier'}: ${pickText(quote.designLevel.label, lang)}`,
    animNames.length
      ? `${lang === 'ar' ? 'الحركات' : lang === 'fr' ? 'Animations' : 'Animations'}: ${animNames.join(', ')}`
      : null,
    featNames.length
      ? `${lang === 'ar' ? 'الميزات' : lang === 'fr' ? 'Fonctionnalités' : 'Features'}: ${featNames.join(', ')}`
      : null,
    deliveryNames.length
      ? `${lang === 'ar' ? 'شركات التوصيل' : lang === 'fr' ? 'Livraison DZ' : 'Delivery APIs'}: ${deliveryNames.join(', ')}`
      : null,
    `${lang === 'ar' ? 'الدفع' : lang === 'fr' ? 'Paiement' : 'Payments'}: ${paymentNames.join(', ')}`,
    quote.annualTotalDzd > 0
      ? `${lang === 'ar' ? 'التكلفة السنوية المتكررة' : lang === 'fr' ? 'Récurrent annuel' : 'Annual recurring'}: ${formatAmount(quote.annualTotalDzd, 'DZD', lang, dzdPerUsdt)}/yr`
      : null,
    quote.monthlyMaintenanceDzd > 0
      ? `${lang === 'ar' ? 'الصيانة الشهرية' : lang === 'fr' ? 'Maintenance mensuelle' : 'Monthly care'}: ${formatAmount(quote.monthlyMaintenanceDzd, 'DZD', lang, dzdPerUsdt)}/mo`
      : null
  ].filter(Boolean);

  let budgetRange = 'To be discussed';
  if (quote.oneTimeTotalDzd !== null) {
    if (quote.oneTimeTotalDzd < 50000) budgetRange = 'Under 50,000 DZD ($400)';
    else if (quote.oneTimeTotalDzd <= 150000) budgetRange = '50,000 – 150,000 DZD ($400 – $1,200)';
    else if (quote.oneTimeTotalDzd <= 350000) budgetRange = '150,000 – 350,000 DZD ($1,200 – $2,800)';
    else if (quote.oneTimeTotalDzd <= 750000) budgetRange = '350,000 – 750,000 DZD ($2,800 – $6,000)';
    else budgetRange = '750,000+ DZD ($6,000+)';
  }

  return {
    packageName,
    messageBlock: lines.join('\n'),
    budgetRange,
    projectTypeValue: quote.service.projectTypeValue
  };
}
