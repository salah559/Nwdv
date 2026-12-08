import type { Lang } from './novawebData';

export type PricingCategoryId =
  | 'websites'
  | 'ecommerce'
  | 'webapps'
  | 'mobile'
  | 'uiux'
  | 'branding'
  | 'seo'
  | 'maintenance'
  | 'custom';

export interface PricingService {
  id: string;
  category: PricingCategoryId;
  basePriceDzd: number;
  estimatedDays: number;
  isSinglePage?: boolean;
  isCustomQuote?: boolean;
  label: Record<Lang, string>;
  description: Record<Lang, string>;
}

export interface PricingOption {
  id: string;
  priceDzd: number;
  isCustomQuote?: boolean;
  label: Record<Lang, string>;
}

export const PRICING_CATEGORIES: { id: PricingCategoryId; label: Record<Lang, string> }[] = [
  { id: 'websites', label: { ar: 'تطوير المواقع', en: 'Website Development', fr: 'Sites Web' } },
  { id: 'ecommerce', label: { ar: 'التجارة الإلكترونية', en: 'E-commerce', fr: 'E-commerce' } },
  { id: 'webapps', label: { ar: 'تطبيقات الويب و SaaS', en: 'Web Apps & SaaS', fr: 'Apps Web & SaaS' } },
  { id: 'mobile', label: { ar: 'تطبيقات الهاتف', en: 'Mobile Apps', fr: 'Apps Mobile' } },
  { id: 'uiux', label: { ar: 'تصميم UI/UX', en: 'UI/UX Design', fr: 'Design UI/UX' } },
  { id: 'branding', label: { ar: 'الهوية البصرية', en: 'Branding', fr: 'Branding' } },
  { id: 'seo', label: { ar: 'SEO والمحتوى', en: 'SEO & Content', fr: 'SEO & Contenu' } },
  { id: 'maintenance', label: { ar: 'الصيانة والاستضافة', en: 'Maintenance & Hosting', fr: 'Maintenance & Hébergement' } },
  { id: 'custom', label: { ar: 'تطوير مخصص', en: 'Custom Development', fr: 'Sur-Mesure' } },
];

export const PRICING_SERVICES: PricingService[] = [
  // A. Website Development
  { id: 'landing', category: 'websites', basePriceDzd: 35000, estimatedDays: 4, isSinglePage: true, label: { ar: 'صفحة هبوط (Landing Page)', en: 'Landing Page', fr: 'Landing Page' }, description: { ar: 'صفحة مبيعات أو حملة إعلانية عالية التحويل', en: 'High-converting single campaign page', fr: 'Page unique à forte conversion' } },
  { id: 'personal', category: 'websites', basePriceDzd: 45000, estimatedDays: 5, label: { ar: 'موقع شخصي', en: 'Personal Website', fr: 'Site Personnel' }, description: { ar: 'سيرة ذاتية رقمية وحضور شخصي احترافي', en: 'Digital CV & personal brand presence', fr: 'CV numérique et présence personnelle' } },
  { id: 'basic-biz', category: 'websites', basePriceDzd: 55000, estimatedDays: 7, label: { ar: 'موقع شركة أساسي', en: 'Basic Business Website', fr: 'Site Entreprise Basique' }, description: { ar: 'تعريف بالنشاط والخدمات ونموذج تواصل', en: 'Company overview, services & contact', fr: 'Présentation, services et contact' } },
  { id: 'pro-biz', category: 'websites', basePriceDzd: 75000, estimatedDays: 10, label: { ar: 'موقع شركة احترافي', en: 'Professional Business Website', fr: 'Site Entreprise Pro' }, description: { ar: 'تصميم متكامل يعكس قوة العلامة التجارية', en: 'Full corporate presence with custom polish', fr: 'Présence corporate complète et soignée' } },
  { id: 'custom-corp', category: 'websites', basePriceDzd: 110000, estimatedDays: 14, label: { ar: 'موقع مؤسسي مخصص', en: 'Custom Corporate Website', fr: 'Site Corporate Sur-Mesure' }, description: { ar: 'هندسة مخصصة للشركات والمؤسسات الكبرى', en: 'Tailored architecture for enterprises', fr: 'Architecture sur-mesure pour entreprises' } },
  { id: 'medical', category: 'websites', basePriceDzd: 100000, estimatedDays: 12, label: { ar: 'موقع عيادة طبية / أسنان', en: 'Medical / Dental Website', fr: 'Site Médical / Dentaire' }, description: { ar: 'عرض التخصصات وحجز المواعيد', en: 'Specialties showcase & appointment booking', fr: 'Spécialités et prise de rendez-vous' } },
  { id: 'hotel', category: 'websites', basePriceDzd: 130000, estimatedDays: 14, label: { ar: 'موقع فندق', en: 'Hotel Website', fr: 'Site Hôtel' }, description: { ar: 'عرض الغرف والخدمات مع نظام حجز', en: 'Rooms showcase & reservation flow', fr: 'Présentation des chambres et réservation' } },
  { id: 'restaurant', category: 'websites', basePriceDzd: 75000, estimatedDays: 8, label: { ar: 'موقع مطعم', en: 'Restaurant Website', fr: 'Site Restaurant' }, description: { ar: 'قائمة الطعام الرقمية وحجز الطاولات', en: 'Digital menu & table reservations', fr: 'Menu numérique et réservation de tables' } },
  { id: 'realestate', category: 'websites', basePriceDzd: 150000, estimatedDays: 16, label: { ar: 'موقع عقارات', en: 'Real Estate Website', fr: 'Site Immobilier' }, description: { ar: 'عرض العقارات مع بحث وفلاتر متقدمة', en: 'Property listings with advanced filters', fr: 'Annonces immobilières avec filtres' } },
  { id: 'travel', category: 'websites', basePriceDzd: 100000, estimatedDays: 12, label: { ar: 'موقع وكالة سياحة وأسفار', en: 'Travel Agency Website', fr: 'Site Agence de Voyage' }, description: { ar: 'عروض الرحلات وبرامج السياحة', en: 'Tour packages & travel booking', fr: 'Circuits touristiques et réservations' } },
  { id: 'portfolio', category: 'websites', basePriceDzd: 50000, estimatedDays: 6, label: { ar: 'موقع معرض أعمال (Portfolio)', en: 'Portfolio Website', fr: 'Site Portfolio' }, description: { ar: 'عرض إبداعي للمشاريع والأعمال', en: 'Creative showcase for your work', fr: 'Vitrine créative pour vos projets' } },
  { id: 'catalog', category: 'websites', basePriceDzd: 100000, estimatedDays: 12, label: { ar: 'موقع كتالوج منتجات', en: 'Product Catalog Website', fr: 'Site Catalogue Produits' }, description: { ar: 'عرض المنتجات بدون سلة شراء مباشرة', en: 'Structured product catalog without checkout', fr: 'Catalogue produits sans paiement en ligne' } },
  { id: 'blog', category: 'websites', basePriceDzd: 110000, estimatedDays: 12, label: { ar: 'موقع إخباري / مدونة', en: 'News / Blog Website', fr: 'Site Actualités / Blog' }, description: { ar: 'نشر المقالات والأخبار مع تصنيفات', en: 'Editorial publishing & categories', fr: 'Publication d’articles et catégories' } },

  // B. E-commerce Development
  { id: 'ecom-basic', category: 'ecommerce', basePriceDzd: 150000, estimatedDays: 14, label: { ar: 'متجر إلكتروني أساسي', en: 'Basic Store', fr: 'Boutique Basique' }, description: { ar: 'متجر متكامل للدفع عند الاستلام', en: 'Complete store with Cash on Delivery', fr: 'Boutique complète avec paiement à la livraison' } },
  { id: 'ecom-pro', category: 'ecommerce', basePriceDzd: 200000, estimatedDays: 18, label: { ar: 'متجر إلكتروني احترافي', en: 'Professional Store', fr: 'Boutique Professionnelle' }, description: { ar: 'إدارة متقدمة للمخزون والطلبات', en: 'Advanced order & inventory management', fr: 'Gestion avancée des commandes et stocks' } },
  { id: 'ecom-adv', category: 'ecommerce', basePriceDzd: 250000, estimatedDays: 22, label: { ar: 'متجر إلكتروني متقدم', en: 'Advanced Store', fr: 'Boutique Avancée' }, description: { ar: 'تحليلات، كوبونات، وتكاملات شاملة', en: 'Analytics, coupons & full integrations', fr: 'Analytique, coupons et intégrations' } },
  { id: 'ecom-custom', category: 'ecommerce', basePriceDzd: 400000, estimatedDays: 30, label: { ar: 'منصة تجارة إلكترونية مخصصة', en: 'Custom E-commerce Platform', fr: 'Plateforme E-commerce Sur-Mesure' }, description: { ar: 'بنية مخصصة عالية الأداء', en: 'High-performance custom architecture', fr: 'Architecture sur-mesure haute performance' } },
  { id: 'marketplace', category: 'ecommerce', basePriceDzd: 600000, estimatedDays: 45, label: { ar: 'سوق متعدد التجار (Marketplace)', en: 'Multi-vendor Marketplace', fr: 'Marketplace Multi-vendeurs' }, description: { ar: 'لوحات تحكم للبائعين والعمولات', en: 'Vendor dashboards & commission engine', fr: 'Espaces vendeurs et gestion des commissions' } },

  // C. Web Applications & SaaS
  { id: 'webapp-simple', category: 'webapps', basePriceDzd: 300000, estimatedDays: 25, label: { ar: 'تطبيق ويب بسيط', en: 'Simple Web Application', fr: 'Application Web Simple' }, description: { ar: 'تطبيق ويب تفاعلي بوظائف محددة', en: 'Interactive web app with core workflows', fr: 'Application web avec fonctions essentielles' } },
  { id: 'webapp-pro', category: 'webapps', basePriceDzd: 400000, estimatedDays: 35, label: { ar: 'تطبيق ويب احترافي', en: 'Professional Web Application', fr: 'Application Web Pro' }, description: { ar: 'بنية متكاملة وقاعدة بيانات متقدمة', en: 'Full architecture & advanced database', fr: 'Architecture complète et base de données' } },
  { id: 'webapp-adv', category: 'webapps', basePriceDzd: 600000, estimatedDays: 45, label: { ar: 'تطبيق ويب متقدم', en: 'Advanced Web Application', fr: 'Application Web Avancée' }, description: { ar: 'أداء عالٍ وميزات فورية معقدة', en: 'High-scale real-time web platform', fr: 'Plateforme temps réel haute performance' } },
  { id: 'saas', category: 'webapps', basePriceDzd: 500000, estimatedDays: 40, label: { ar: 'منصة SaaS', en: 'SaaS Platform', fr: 'Plateforme SaaS' }, description: { ar: 'اشتراكات، مستأجرين متعددين، وفوترة', en: 'Subscriptions, multi-tenancy & billing', fr: 'Abonnements, multi-tenant et facturation' } },
  { id: 'crm', category: 'webapps', basePriceDzd: 350000, estimatedDays: 30, label: { ar: 'نظام CRM', en: 'CRM System', fr: 'Système CRM' }, description: { ar: 'إدارة العملاء والمبيعات والمتابعة', en: 'Customer & sales pipeline management', fr: 'Gestion clients et pipeline commercial' } },
  { id: 'erp', category: 'webapps', basePriceDzd: 600000, estimatedDays: 50, label: { ar: 'نظام ERP', en: 'ERP System', fr: 'Système ERP' }, description: { ar: 'تخطيط موارد المؤسسة والمحاسبة', en: 'Enterprise resource planning suite', fr: 'Progiciel de gestion intégré' } },
  { id: 'booking-plat', category: 'webapps', basePriceDzd: 300000, estimatedDays: 25, label: { ar: 'منصة حجوزات', en: 'Booking Platform', fr: 'Plateforme de Réservation' }, description: { ar: 'نظام حجوزات وجدولة متكامل', en: 'Full scheduling & booking engine', fr: 'Système de réservation et planning' } },
  { id: 'custom-mgmt', category: 'webapps', basePriceDzd: 350000, estimatedDays: 30, label: { ar: 'نظام تسيير مخصص', en: 'Custom Management System', fr: 'Système de Gestion Sur-Mesure' }, description: { ar: 'مصمم خصيصاً لعمليات شركتك', en: 'Built around your internal operations', fr: 'Conçu pour vos processus internes' } },

  // D. Mobile Applications
  { id: 'mob-simple', category: 'mobile', basePriceDzd: 600000, estimatedDays: 35, label: { ar: 'تطبيق أندرويد بسيط', en: 'Simple Android Application', fr: 'Application Android Simple' }, description: { ar: 'تطبيق أندرويد بواجهات نظيفة', en: 'Clean native/hybrid Android app', fr: 'Application Android simple et fluide' } },
  { id: 'mob-pro', category: 'mobile', basePriceDzd: 800000, estimatedDays: 45, label: { ar: 'تطبيق أندرويد احترافي', en: 'Professional Android Application', fr: 'Application Android Pro' }, description: { ar: 'تطبيق متكامل مع API وإشعارات', en: 'Full Android app with API & push', fr: 'Application Android avec API et notifications' } },
  { id: 'mob-cross', category: 'mobile', basePriceDzd: 900000, estimatedDays: 50, label: { ar: 'تطبيق متعدد المنصات (Android + iOS)', en: 'Cross-platform Application', fr: 'Application Cross-platform' }, description: { ar: 'يعمل على أندرويد وآيفون بكفاءة عالية', en: 'Single codebase for Android & iOS', fr: 'Application fluide Android & iOS' } },
  { id: 'mob-adv', category: 'mobile', basePriceDzd: 1200000, estimatedDays: 65, label: { ar: 'تطبيق هاتف متقدم', en: 'Advanced Mobile Application', fr: 'Application Mobile Avancée' }, description: { ar: 'ميزات فورية وتتبع ومزامنة', en: 'Real-time tracking & complex workflows', fr: 'Suivi temps réel et fonctions avancées' } },
  { id: 'mob-custom', category: 'mobile', basePriceDzd: 0, estimatedDays: 60, isCustomQuote: true, label: { ar: 'تطبيق معقد مخصص (حسب العرض)', en: 'Complex Custom App (By Quote)', fr: 'App Complexe Sur Devis' }, description: { ar: 'تحديد السعر حسب دراسة النطاق', en: 'Scoped and quoted per requirements', fr: 'Chiffrage selon cahier des charges' } },

  // E. UI/UX Design
  { id: 'ui-wire', category: 'uiux', basePriceDzd: 15000, estimatedDays: 4, label: { ar: 'مخططات UI/UX Wireframes', en: 'UI/UX Wireframes', fr: 'Wireframes UI/UX' }, description: { ar: 'هيكلة الصفحات وتجربة المستخدم', en: 'Information architecture & wireframes', fr: 'Architecture et maquettes filaires' } },
  { id: 'ui-web', category: 'uiux', basePriceDzd: 35000, estimatedDays: 7, label: { ar: 'تصميم واجهات موقع UI/UX', en: 'Website UI/UX Design', fr: 'Design UI/UX Site Web' }, description: { ar: 'تصميم كامل على Figma', en: 'Complete Figma website design', fr: 'Design complet sur Figma' } },
  { id: 'ui-app', category: 'uiux', basePriceDzd: 50000, estimatedDays: 10, label: { ar: 'تصميم واجهات تطبيق UI/UX', en: 'Application UI/UX Design', fr: 'Design UI/UX Application' }, description: { ar: 'واجهات تطبيقات الويب والموبايل', en: 'Web & mobile app interface design', fr: 'Design d’interfaces web & mobile' } },
  { id: 'ui-sys', category: 'uiux', basePriceDzd: 25000, estimatedDays: 6, label: { ar: 'نظام تصميم (Design System)', en: 'Design System', fr: 'Design System' }, description: { ar: 'مكتبة مكونات وألوان موحدة', en: 'Reusable components & tokens', fr: 'Bibliothèque de composants et tokens' } },
  { id: 'ui-proto', category: 'uiux', basePriceDzd: 20000, estimatedDays: 5, label: { ar: 'نموذج تفاعلي Figma Prototype', en: 'Figma Prototype', fr: 'Prototype Figma' }, description: { ar: 'محاكاة تفاعلية قبل البرمجة', en: 'Interactive clickable prototype', fr: 'Prototype interactif cliquable' } },

  // F. Branding
  { id: 'logo-basic', category: 'branding', basePriceDzd: 10000, estimatedDays: 3, label: { ar: 'تصميم شعار (Logo)', en: 'Logo Design', fr: 'Création de Logo' }, description: { ar: 'شعار حديث مع ملفات عالية الدقة', en: 'Modern logo with vector files', fr: 'Logo moderne avec fichiers vectoriels' } },
  { id: 'logo-pro', category: 'branding', basePriceDzd: 18000, estimatedDays: 5, label: { ar: 'شعار احترافي (3 مقترحات)', en: 'Professional Logo', fr: 'Logo Professionnel' }, description: { ar: 'دراسة بصرية ومقترحات متعددة', en: 'Multiple concepts & revisions', fr: 'Plusieurs concepts et révisions' } },
  { id: 'brand-full', category: 'branding', basePriceDzd: 35000, estimatedDays: 8, label: { ar: 'هوية بصرية كاملة', en: 'Complete Brand Identity', fr: 'Identité Visuelle Complète' }, description: { ar: 'الشعار، الألوان، الخطوط، ودليل الهوية', en: 'Logo, palette, typography & guidelines', fr: 'Logo, couleurs, typographie et charte' } },
  { id: 'brand-prem', category: 'branding', basePriceDzd: 60000, estimatedDays: 12, label: { ar: 'هوية بصرية فاخرة (Premium)', en: 'Premium Brand Identity', fr: 'Identité Visuelle Premium' }, description: { ar: 'هوية شاملة مع مطبوعات وسوشيال ميديا', en: 'Full brand suite & social assets', fr: 'Identité complète et supports' } },
  { id: 'social-pack', category: 'branding', basePriceDzd: 20000, estimatedDays: 5, label: { ar: 'باقة تصاميم سوشيال ميديا', en: 'Social Media Design Package', fr: 'Pack Réseaux Sociaux' }, description: { ar: 'قوالب احترافية لمنصات التواصل', en: 'Branded social media templates', fr: 'Modèles professionnels réseaux sociaux' } },

  // G. SEO & Digital Optimization
  { id: 'seo-basic', category: 'seo', basePriceDzd: 12000, estimatedDays: 3, label: { ar: 'إعداد SEO أساسي', en: 'Basic SEO Setup', fr: 'Configuration SEO Basique' }, description: { ar: 'تهيئة الوسوم وخريطة الموقع', en: 'Meta tags & sitemap setup', fr: 'Balises meta et sitemap' } },
  { id: 'seo-adv', category: 'seo', basePriceDzd: 25000, estimatedDays: 7, label: { ar: 'إعداد SEO متقدم', en: 'Advanced SEO Setup', fr: 'Configuration SEO Avancée' }, description: { ar: 'تحسين شامل وبحث كلمات مفتاحية', en: 'Full on-page & keyword strategy', fr: 'Optimisation complète et mots-clés' } },
  { id: 'seo-audit', category: 'seo', basePriceDzd: 15000, estimatedDays: 4, label: { ar: 'تدقيق تقني Technical SEO Audit', en: 'Technical SEO Audit', fr: 'Audit SEO Technique' }, description: { ar: 'تقرير مفصل للأخطاء والسرعة', en: 'Full technical & speed report', fr: 'Rapport technique complet' } },
  { id: 'speed-opt', category: 'seo', basePriceDzd: 15000, estimatedDays: 4, label: { ar: 'تحسين سرعة الموقع', en: 'Website Speed Optimization', fr: 'Optimisation Vitesse' }, description: { ar: 'تحسين Core Web Vitals والأداء', en: 'Core Web Vitals optimization', fr: 'Optimisation Core Web Vitals' } },

  // H. Maintenance & Support
  { id: 'maint-basic', category: 'maintenance', basePriceDzd: 8000, estimatedDays: 1, label: { ar: 'صيانة أساسية (شهرياً)', en: 'Basic Maintenance (Monthly)', fr: 'Maintenance Basique (Mensuel)' }, description: { ar: 'نسخ احتياطي ومراقبة الأمان', en: 'Backups & security monitoring', fr: 'Sauvegardes et sécurité' } },
  { id: 'maint-pro', category: 'maintenance', basePriceDzd: 15000, estimatedDays: 1, label: { ar: 'صيانة احترافية (شهرياً)', en: 'Professional Maintenance (Monthly)', fr: 'Maintenance Pro (Mensuel)' }, description: { ar: 'تحديثات مستمرة ودعم فني سريع', en: 'Updates & priority support', fr: 'Mises à jour et support prioritaire' } },
  { id: 'maint-adv', category: 'maintenance', basePriceDzd: 30000, estimatedDays: 1, label: { ar: 'صيانة متقدمة (شهرياً)', en: 'Advanced Maintenance (Monthly)', fr: 'Maintenance Avancée (Mensuel)' }, description: { ar: 'إدارة خوادم وتطوير مستمر', en: 'Server management & ongoing dev', fr: 'Gestion serveur et évolutions' } },

  // I. Custom Development
  { id: 'custom-dev', category: 'custom', basePriceDzd: 0, estimatedDays: 30, isCustomQuote: true, label: { ar: 'مشروع برمجي مخصص (حسب الطلب)', en: 'Custom Software Project (By Quote)', fr: 'Projet Sur-Mesure (Sur Devis)' }, description: { ar: 'تحديد التسعير بعد دراسة المتطلبات', en: 'Custom architecture scoped per brief', fr: 'Chiffrage après étude du besoin' } },
];

export const PAGE_TIERS: { id: string; extraPages: number; label: Record<Lang, string> }[] = [
  { id: '1', extraPages: 0, label: { ar: 'صفحة واحدة', en: '1 Page', fr: '1 Page' } },
  { id: '2-5', extraPages: 0, label: { ar: '2–5 صفحات (مشمولة)', en: '2–5 Pages (Included)', fr: '2–5 Pages (Inclus)' } },
  { id: '6-10', extraPages: 5, label: { ar: '6–10 صفحات (+25,000 دج)', en: '6–10 Pages (+25,000 DA)', fr: '6–10 Pages (+25 000 DA)' } },
  { id: '11-15', extraPages: 10, label: { ar: '11–15 صفحة (+50,000 دج)', en: '11–15 Pages (+50,000 DA)', fr: '11–15 Pages (+50 000 DA)' } },
  { id: '16-25', extraPages: 20, label: { ar: '16–25 صفحة (+100,000 دج)', en: '16–25 Pages (+100,000 DA)', fr: '16–25 Pages (+100 000 DA)' } },
  { id: '26-50', extraPages: 35, label: { ar: '26–50 صفحة (+175,000 دج)', en: '26–50 Pages (+175,000 DA)', fr: '26–50 Pages (+175 000 DA)' } },
  { id: '50+', extraPages: 50, label: { ar: 'أكثر من 50 صفحة (حسب العرض)', en: '50+ Pages (Custom)', fr: '50+ Pages (Sur Devis)' } },
];

export const AVAILABLE_LANGUAGES: { id: string; label: Record<Lang, string> }[] = [
  { id: 'ar', label: { ar: 'العربية (RTL تلقائي)', en: 'Arabic (Auto RTL)', fr: 'Arabe (RTL Auto)' } },
  { id: 'fr', label: { ar: 'الفرنسية', en: 'French', fr: 'Français' } },
  { id: 'en', label: { ar: 'الإنجليزية', en: 'English', fr: 'Anglais' } },
  { id: 'es', label: { ar: 'الإسبانية', en: 'Spanish', fr: 'Espagnol' } },
  { id: 'de', label: { ar: 'الألمانية', en: 'German', fr: 'Allemand' } },
  { id: 'it', label: { ar: 'الإيطالية', en: 'Italian', fr: 'Italien' } },
  { id: 'tr', label: { ar: 'التركية', en: 'Turkish', fr: 'Turc' } },
  { id: 'other', label: { ar: 'أخرى', en: 'Other', fr: 'Autre' } },
];

export const DESIGN_LEVELS: PricingOption[] = [
  { id: 'basic-tpl', priceDzd: 0, label: { ar: 'قالب أساسي (0 دج)', en: 'Basic Template (0 DA)', fr: 'Modèle Basique (0 DA)' } },
  { id: 'custom-tpl', priceDzd: 15000, label: { ar: 'قالب مخصص (+15,000 دج)', en: 'Customized Template (+15,000 DA)', fr: 'Modèle Personnalisé (+15 000 DA)' } },
  { id: 'pro-uiux', priceDzd: 35000, label: { ar: 'UI/UX احترافي مخصص (+35,000 دج)', en: 'Professional Custom UI/UX (+35,000 DA)', fr: 'UI/UX Pro Sur-Mesure (+35 000 DA)' } },
  { id: 'prem-design', priceDzd: 60000, label: { ar: 'تصميم فاخر (+60,000 دج)', en: 'Premium Custom Design (+60,000 DA)', fr: 'Design Premium (+60 000 DA)' } },
  { id: 'adv-inter', priceDzd: 90000, label: { ar: 'تصميم تفاعلي متقدم (+90,000 دج)', en: 'Advanced Interactive Design (+90,000 DA)', fr: 'Design Interactif Avancé (+90 000 DA)' } },
];

export const ANIMATION_OPTIONS: PricingOption[] = [
  { id: 'scroll-basic', priceDzd: 5000, label: { ar: 'أنيميشن تمرير أساسي', en: 'Basic Scroll Animations', fr: 'Animations Scroll Basiques' } },
  { id: 'scroll-adv', priceDzd: 12000, label: { ar: 'أنيميشن تمرير متقدم', en: 'Advanced Scroll Animations', fr: 'Animations Scroll Avancées' } },
  { id: 'gsap', priceDzd: 20000, label: { ar: 'حركات GSAP احترافية', en: 'GSAP Animations', fr: 'Animations GSAP' } },
  { id: 'complex-anim', priceDzd: 30000, label: { ar: 'أنيميشن تفاعلي معقد', en: 'Complex Interactive Animations', fr: 'Animations Interactives Complexes' } },
  { id: 'threejs', priceDzd: 35000, label: { ar: 'عناصر ثلاثية الأبعاد Three.js', en: 'Three.js / 3D Elements', fr: 'Éléments 3D / Three.js' } },
  { id: 'threejs-adv', priceDzd: 60000, label: { ar: 'تجربة 3D متقدمة', en: 'Advanced 3D Experience', fr: 'Expérience 3D Avancée' } },
  { id: 'bg-inter', priceDzd: 10000, label: { ar: 'خلفية تفاعلية', en: 'Interactive Background', fr: 'Arrière-plan Interactif' } },
  { id: 'parallax', priceDzd: 8000, label: { ar: 'تأثيرات Parallax', en: 'Parallax Effects', fr: 'Effets Parallax' } },
  { id: 'hero-anim', priceDzd: 12000, label: { ar: 'قسم رئيسي متحرك (Hero)', en: 'Animated Hero Section', fr: 'Section Hero Animée' } },
  { id: 'page-trans', priceDzd: 10000, label: { ar: 'انتقالات صفحات مخصصة', en: 'Custom Page Transitions', fr: 'Transitions de Pages' } },
];

export const WEBSITE_FEATURES: PricingOption[] = [
  { id: 'contact-form', priceDzd: 3000, label: { ar: 'نموذج تواصل', en: 'Contact Form', fr: 'Formulaire de Contact' } },
  { id: 'adv-contact', priceDzd: 6000, label: { ar: 'نموذج تواصل متقدم', en: 'Advanced Contact Form', fr: 'Formulaire Avancé' } },
  { id: 'whatsapp', priceDzd: 5000, label: { ar: 'ربط واتساب مباشر', en: 'WhatsApp Integration', fr: 'Intégration WhatsApp' } },
  { id: 'maps', priceDzd: 3000, label: { ar: 'خرائط جوجل', en: 'Google Maps', fr: 'Google Maps' } },
  { id: 'analytics', priceDzd: 5000, label: { ar: 'Google Analytics', en: 'Google Analytics', fr: 'Google Analytics' } },
  { id: 'gsc', priceDzd: 5000, label: { ar: 'Google Search Console', en: 'Search Console Setup', fr: 'Search Console' } },
  { id: 'blog-sys', priceDzd: 15000, label: { ar: 'نظام مدونة', en: 'Blog System', fr: 'Système de Blog' } },
  { id: 'admin-dash', priceDzd: 25000, label: { ar: 'لوحة تحكم إدارية', en: 'Admin Dashboard', fr: 'Tableau de Bord Admin' } },
  { id: 'cms', priceDzd: 20000, label: { ar: 'نظام إدارة محتوى CMS', en: 'CMS', fr: 'CMS' } },
  { id: 'booking-sys', priceDzd: 30000, label: { ar: 'نظام حجوزات', en: 'Booking System', fr: 'Système de Réservation' } },
  { id: 'auth', priceDzd: 15000, label: { ar: 'تسجيل دخول المستخدمين', en: 'User Authentication', fr: 'Authentification' } },
  { id: 'live-chat', priceDzd: 8000, label: { ar: 'دردشة مباشرة Live Chat', en: 'Live Chat', fr: 'Chat en Direct' } },
  { id: 'search', priceDzd: 10000, label: { ar: 'نظام بحث', en: 'Search System', fr: 'Système de Recherche' } },
  { id: 'adv-search', priceDzd: 20000, label: { ar: 'بحث وفلاتر متقدمة', en: 'Advanced Search & Filters', fr: 'Recherche & Filtres Avancés' } },
  { id: 'pdf-gen', priceDzd: 10000, label: { ar: 'توليد ملفات PDF', en: 'PDF Generation', fr: 'Génération PDF' } },
  { id: 'api-int', priceDzd: 20000, label: { ar: 'ربط API خارجي', en: 'API Integration', fr: 'Intégration API' } },
];

export const DELIVERY_INTEGRATIONS: PricingOption[] = [
  { id: 'yalidine', priceDzd: 20000, label: { ar: 'Yalidine Express', en: 'Yalidine Express', fr: 'Yalidine Express' } },
  { id: 'zrexpress', priceDzd: 20000, label: { ar: 'ZR Express', en: 'ZR Express', fr: 'ZR Express' } },
  { id: 'maystro', priceDzd: 20000, label: { ar: 'Maystro Delivery', en: 'Maystro Delivery', fr: 'Maystro Delivery' } },
  { id: 'noest', priceDzd: 20000, label: { ar: 'Noest Express', en: 'Noest Express', fr: 'Noest Express' } },
];

export const PAYMENT_INTEGRATIONS: PricingOption[] = [
  { id: 'cib', priceDzd: 35000, label: { ar: 'بطاقة CIB', en: 'CIB Integration', fr: 'Paiement CIB' } },
  { id: 'edahabia', priceDzd: 35000, label: { ar: 'البطاقة الذهبية (Edahabia)', en: 'Edahabia Integration', fr: 'Paiement Edahabia' } },
  { id: 'intl-pay', priceDzd: 40000, label: { ar: 'بوابة دفع دولية', en: 'International Gateway', fr: 'Paiement International' } },
];

export const COMPLEXITY_LEVELS: { id: string; multiplier: number; label: Record<Lang, string> }[] = [
  { id: 'basic', multiplier: 1.0, label: { ar: 'أساسي (×1.00)', en: 'Basic (×1.00)', fr: 'Basique (×1.00)' } },
  { id: 'standard', multiplier: 1.15, label: { ar: 'قياسي (×1.15)', en: 'Standard (×1.15)', fr: 'Standard (×1.15)' } },
  { id: 'pro', multiplier: 1.3, label: { ar: 'احترافي (×1.30)', en: 'Professional (×1.30)', fr: 'Professionnel (×1.30)' } },
  { id: 'adv', multiplier: 1.5, label: { ar: 'متقدم (×1.50)', en: 'Advanced (×1.50)', fr: 'Avancé (×1.50)' } },
];

export const DELIVERY_PRIORITIES: { id: string; pct: number; label: Record<Lang, string> }[] = [
  { id: 'standard', pct: 0, label: { ar: 'المدة القياسية (0%)', en: 'Standard Timeline (0%)', fr: 'Délai Standard (0%)' } },
  { id: 'priority', pct: 0.15, label: { ar: 'تسليم أولوية (+15%)', en: 'Priority Delivery (+15%)', fr: 'Livraison Prioritaire (+15%)' } },
  { id: 'urgent', pct: 0.3, label: { ar: 'تسليم مستعجل (+30%)', en: 'Urgent Delivery (+30%)', fr: 'Livraison Urgente (+30%)' } },
];

export const HOSTING_OPTIONS: PricingOption[] = [
  { id: 'none', priceDzd: 0, label: { ar: 'لدينا استضافة بالفعل', en: 'Already have hosting', fr: 'Déjà hébergé' } },
  { id: 'shared', priceDzd: 8000, label: { ar: 'استضافة مشتركة (8,000 دج/سنة)', en: 'Basic Shared (8,000 DA/yr)', fr: 'Hébergement Partagé (8 000 DA/an)' } },
  { id: 'pro-host', priceDzd: 15000, label: { ar: 'استضافة احترافية (15,000 دج/سنة)', en: 'Pro Hosting (15,000 DA/yr)', fr: 'Hébergement Pro (15 000 DA/an)' } },
  { id: 'vps', priceDzd: 35000, label: { ar: 'خادم VPS (35,000 دج/سنة)', en: 'VPS Hosting (35,000 DA/yr)', fr: 'Serveur VPS (35 000 DA/an)' } },
];

export const MAINTENANCE_OPTIONS: PricingOption[] = [
  { id: 'none', priceDzd: 0, label: { ar: 'بدون صيانة شهرية', en: 'No monthly maintenance', fr: 'Sans maintenance mensuelle' } },
  { id: 'm-basic', priceDzd: 8000, label: { ar: 'صيانة أساسية (8,000 دج/شهر)', en: 'Basic (8,000 DA/mo)', fr: 'Basique (8 000 DA/mois)' } },
  { id: 'm-pro', priceDzd: 15000, label: { ar: 'صيانة احترافية (15,000 دج/شهر)', en: 'Pro (15,000 DA/mo)', fr: 'Pro (15 000 DA/mois)' } },
  { id: 'm-adv', priceDzd: 30000, label: { ar: 'صيانة متقدمة (30,000 دج/شهر)', en: 'Advanced (30,000 DA/mo)', fr: 'Avancée (30 000 DA/mois)' } },
];
