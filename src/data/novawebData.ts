export type Lang = 'ar' | 'en' | 'fr';
export type AccentTheme = 'jade' | 'sky' | 'ember' | 'rose';
export type ServiceCategoryKey = 'all' | 'web' | 'commerce' | 'apps';

export interface ProjectCaseStudy {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  gallery: string[];
  liveUrl: string;
  domainLabel: string;
  year: string;
  deliverables: string[];
  stack: string[];
  featuredOnHome?: boolean;
  published?: boolean;
  sortOrder?: number;
}

export interface ProcessStep {
  num: string;
  title: string;
  desc: string;
  tags: string[];
}

export interface ServiceCatalogItem {
  id: string;
  num: string;
  category: Exclude<ServiceCategoryKey, 'all'>;
  title: string;
  summary: string;
  timeline: string;
  recommendedPackage: string;
  deliverables: string[];
}

export interface AgencyMetric {
  value: string;
  label: string;
  context: string;
}

export interface WorkflowStage {
  num: string;
  title: string;
  desc: string;
}

export interface PricingTier {
  id: string;
  name: string;
  badge?: string;
  priceLabel: string;
  customQuoteNote: string;
  timeline: string;
  description: string;
  features: string[];
  ctaLabel: string;
  featured?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface StudioContent {
  dir: 'rtl' | 'ltr';
  brand: string;
  nav: {
    projects: string;
    process: string;
    services: string;
    pricing: string;
    faq: string;
    cta: string;
  };
  hero: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    highlights: string[];
    scrollPrefix: string;
    scrollAction: string;
    seeInAction: string;
  };
  dock: {
    dayLabel: string;
    nightLabel: string;
  };
  trustedLabel: string;
  projectsSection: {
    heading: string;
    subheading: string;
    visitLabel: string;
    detailsLabel: string;
    deliverablesLabel: string;
    stackLabel: string;
    requestSimilar: string;
    closeModal: string;
    studioCard: {
      kicker: string;
      title: string;
      summary: string;
      metrics: string[];
      ctaLabel: string;
    };
    items: ProjectCaseStudy[];
  };
  processSection: {
    heading: string;
    exploreCta: string;
    steps: ProcessStep[];
  };
  servicesCatalog: {
    heading: string;
    subheading: string;
    categories: { key: ServiceCategoryKey; label: string }[];
    requestCta: string;
    timelineLabel: string;
    items: ServiceCatalogItem[];
    metrics: AgencyMetric[];
    workflowHeading: string;
    workflowSteps: WorkflowStage[];
    stackLabel: string;
    techStack: string[];
  };
  pricingSection: {
    heading: string;
    subheading: string;
    toggleStandard: string;
    toggleCustom: string;
    popularLabel: string;
    paymentNote: string;
    tiers: PricingTier[];
  };
  faqSection: {
    heading: string;
    subheading: string;
    panelTitle: string;
    directEmailPrompt: string;
    items: FaqItem[];
  };
  contactSection: {
    heading: string;
    subheading: string;
    locationLabel: string;
    locationValue: string;
    emailLabel: string;
    phoneLabel: string;
    whatsappCta: string;
    formTitle: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    packageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    successTitle: string;
    successBody: string;
    sendAnother: string;
    validationError: string;
  };
  closingStage: {
    heading: string;
    subtitle: string;
    whatsappCta: string;
    briefCta: string;
  };
  footer: {
    tagline: string;
    colAgency: string;
    colServices: string;
    colProjects: string;
    colContact: string;
    rights: string;
  };
}

export const NOVAWEB_CONTACT = {
  location: 'Oran, Algeria',
  email: 'novawebdv@gmail.com',
  phoneDisplay: '+213 663 699 433',
  phoneRaw: '213663699433',
  website: 'https://novawebdv.com',
  whatsappBase: 'https://wa.me/213663699433',
};

export const CLIENT_MARKS = [
  'Nilvia',
  'AMB Adhésifs',
  'Lakasbarts',
  'Novaweb Studio',
];

export const STUDIO_TRANSLATIONS: Record<Lang, StudioContent> = {
  ar: {
    dir: 'rtl',
    brand: 'Novaweb',
    nav: {
      projects: 'المشاريع',
      process: 'منهجيتنا',
      services: 'الخدمات',
      pricing: 'الأسعار',
      faq: 'الأسئلة',
      cta: 'ابدأ مشروعك',
    },
    hero: {
      title: 'نجاحك يستحق أن يُقاس رقمياً',
      subtitle:
        'نبني أنظمة تصميم عالية الأداء، مواقع مؤسسية، ومتاجر إلكترونية تدفع النمو من خلال التميز التقني.',
      primaryCta: 'احصل على موقعك',
      secondaryCta: 'استعرض الخدمات',
      highlights: ['تصميم مخصص بالكامل', 'متاجر إلكترونية وتطبيقات', 'تحسين SEO وأداء فائق'],
      scrollPrefix: 'مرّر',
      scrollAction: 'لفتح الحاسوب واستكشاف أعمالنا',
      seeInAction: 'تصفح جميع المشاريع',
    },
    dock: {
      dayLabel: 'نهاري',
      nightLabel: 'ليلي',
    },
    trustedLabel: 'مشاريع حقيقية منجزة على novawebdv.com',
    projectsSection: {
      heading: 'مشاريع مختارة من أعمالنا',
      subheading:
        'استعرض مشاريع Novaweb الحقيقية بصورها الفعلية — انقر على أي بطاقة لعرض التفاصيل أو زيارة الموقع مباشرة.',
      visitLabel: 'زيارة المشروع',
      detailsLabel: 'تفاصيل',
      deliverablesLabel: 'أبرز المكونات المنجزة',
      stackLabel: 'التقنيات المستخدمة',
      requestSimilar: 'اطلب مشروعاً مشابهاً عبر واتساب',
      closeModal: 'إغلاق',
      studioCard: {
        kicker: 'جاهزون لمشروعك القادم',
        title: 'مواقع مصممة لتنمو مع عملك',
        summary: 'من المواقع التعريفية للشركات إلى المتاجر الإلكترونية والأنظمة المخصصة.',
        metrics: ['+98 سرعة Lighthouse', 'دعم العربية · الفرنسية · الإنجليزية', 'تسليم خلال 1–3 أسابيع'],
        ctaLabel: 'تصفح جميع الخدمات',
      },
      items: [
        {
          id: 'nilvia',
          title: 'Nilvia',
          category: 'موقع شركة (Company Website)',
          description: 'شركة جزائرية متخصصة في الاستيراد والتصدير — بوابة مؤسسية لعرض الخدمات التجارية والتواصل الدولي.',
          image: '/projects/nilvia.png',
          gallery: [
            '/projects/nilvia.png',
            '/projects/nilvia-1.png',
            '/projects/nilvia-2.png',
            '/projects/nilvia-3.png',
          ],
          liveUrl: 'https://nilvialilmokayathaelalami.dz',
          domainLabel: 'nilvialilmokayathaelalami.dz',
          year: '2026',
          deliverables: [
            'تصميم مؤسسي احترافي يعكس نشاط الاستيراد والتصدير',
            'عرض منظم للخدمات التجارية واللوجستية',
            'تهيئة لمحركات البحث وسرعة التصفح على جميع الأجهزة',
          ],
          stack: ['React', 'Tailwind CSS', 'SEO'],
        },
        {
          id: 'ambadhesifs',
          title: 'AMB Adhésifs (Gluesta)',
          category: 'موقع صناعي وتجاري (Industrial B2B)',
          description: 'مصنع جزائري متخصص في صناعة وتسويق المواد اللاصقة عالية الأداء للمحترفين والحرفيين منذ 2018.',
          image: '/projects/ambadhesifs.png',
          gallery: [
            '/projects/ambadhesifs.png',
            '/projects/ambadhesifs-1.png',
            '/projects/ambadhesifs-2.png',
            '/projects/ambadhesifs-3.png',
          ],
          liveUrl: 'https://www.ambadhesifs.com/',
          domainLabel: 'ambadhesifs.com',
          year: '2026',
          deliverables: [
            'واجهة متعددة اللغات (FR / EN / AR) لعرض منتجات Gluesta',
            'كتالوج تفصيلي لأكثر من 50 منتجاً صناعياً وتجارياً',
            'بنية سريعة ومتجاوبة مع طلب عروض الأسعار المباشر',
          ],
          stack: ['React', 'Tailwind CSS', 'Multi-Language'],
        },
        {
          id: 'lakasbarts',
          title: 'Lakasbarts',
          category: 'موقع ثقافي (Culture Website)',
          description: 'منصة ثقافية جزائرية تبرز الفن والتراث الثقافي بهوية بصرية أنيقة وتجربة استكشاف سلسة.',
          image: '/projects/lakasbarts.png',
          gallery: [
            '/projects/lakasbarts.png',
            '/projects/lakasbarts-1.png',
            '/projects/lakasbarts-2.png',
            '/projects/lakasbarts-3.png',
          ],
          liveUrl: 'https://lakasbarts.com/index.html',
          domainLabel: 'lakasbarts.com',
          year: '2026',
          deliverables: [
            'هوية بصرية ثقافية تبرز المحتوى الفني الجزائري',
            'تنسيق تحريري مريح للقراءة واستعراض المعارض',
            'تصميم متجاوب وأداء خفيف عبر المتصفحات',
          ],
          stack: ['HTML5 / CSS3', 'Responsive Design', 'Editorial UI'],
        },
      ],
    },
    processSection: {
      heading: 'ما نقوم به في Novaweb',
      exploreCta: 'استكشف دليل الخدمات الكامل',
      steps: [
        {
          num: '01',
          title: 'تصميم الويب والهوية (UI/UX)',
          desc: 'واجهات مخصصة، أنظمة مكونات متكاملة، وتجربة مستخدم سلسة تبرز قيمة علامتك التجارية.',
          tags: ['نماذج Figma', 'واجهات متجاوبة', 'دعم RTL و LTR'],
        },
        {
          num: '02',
          title: 'تطوير المواقع والمتاجر',
          desc: 'مواقع شركات سريعة ومتاجر إلكترونية متكاملة مع السلة، الطلبات، وإدارة المخزون.',
          tags: ['React و TypeScript', 'متاجر إلكترونية', 'تعدد اللغات'],
        },
        {
          num: '03',
          title: 'الأنظمة وتطبيقات الموبايل',
          desc: 'لوحات تحكم، بوابات حجز، وربط API مع تطبيقات iOS و Android لتشغيل أعمالك رقمياً.',
          tags: ['لوحات تحكم', 'تطبيقات الموبايل', 'تكامل API'],
        },
        {
          num: '04',
          title: 'تحسين SEO والسرعة والأمان',
          desc: 'بنية تقنية مهيأة لتصدر نتائج Google مع استضافة سحابية، شهادات SSL، وصيانة مستمرة.',
          tags: ['فهرسة Google', 'أداء فائق +95', 'دعم وصيانة'],
        },
      ],
    },
    servicesCatalog: {
      heading: 'خدمات رقمية متكاملة مصممة لنمو أعمالك',
      subheading:
        'نوفر منظومة هندسية وتصميمية متكاملة للشركات، المتاجر، ورواد الأعمال في الجزائر والخارج — كل خدمة تبنى من الصفر لتلائم أهدافك.',
      categories: [
        { key: 'all', label: 'جميع الخدمات' },
        { key: 'web', label: 'التصميم والمواقع' },
        { key: 'commerce', label: 'المتاجر الإلكترونية' },
        { key: 'apps', label: 'التطبيقات والأداء' },
      ],
      requestCta: 'اطلب هذه الخدمة',
      timelineLabel: 'مدة الإنجاز المتوقعة',
      items: [
        {
          id: 'ui-ux-systems',
          num: '01',
          category: 'web',
          title: 'تصميم واجهات وتجربة المستخدم (UI/UX)',
          summary: 'نصمم واجهات حديثة واضحة المسار البصري تحول الزائر إلى عميل دون تعقيد أو قوالب مكررة.',
          timeline: '5–10 أيام',
          recommendedPackage: 'بورتفوليو (Portfolio)',
          deliverables: [
            'بناء نظام ألوان وخطوط متناسق مع هوية الشركة',
            'تصميم نماذج تفاعلية للهاتف والحاسوب قبل البرمجة',
            'توزيع ذكي للمحتوى باللغة العربية (RTL) والفرنسية والإنجليزية',
            'مراجعة شاملة لقابلية الاستخدام ووضوح أزرار اتخاذ القرار',
          ],
        },
        {
          id: 'corporate-landing',
          num: '02',
          category: 'web',
          title: 'المواقع التعريفية ومواقع الشركات B2B',
          summary: 'واجهات رقمية موثوقة للمؤسسات، المصانع، والوكالات لعرض الخدمات والكتالوجات واستقبال طلبات العروض.',
          timeline: '1–2 أسبوع',
          recommendedPackage: 'بورتفوليو (Portfolio)',
          deliverables: [
            'صفحات خدمات ومشاريع قابلة للتحديث والتوسع بسهولة',
            'دعم تعدد اللغات (عربي / فرنسي / إنجليزي) في نفس الموقع',
            'ربط مباشر مع البريد الإلكتروني وواتساب لالتقاط العملاء',
            'رسوم ثلاثية الأبعاد وحركات ناعمة بدون إبطاء للمتصفح',
          ],
        },
        {
          id: 'ecommerce-stores',
          num: '03',
          category: 'commerce',
          title: 'تطوير المتاجر الإلكترونية المتكاملة',
          summary: 'متجر إلكتروني سريع وموثوق لإدارة المبيعات اليومية عبر الويب والهاتف مع تجربة شراء من صفحة واحدة.',
          timeline: '2–3 أسابيع',
          recommendedPackage: 'متجر إلكتروني (Store)',
          deliverables: [
            'كتالوج منتجات مع الفلاتر، الأحجام، والألوان والأسعار بالدينار',
            'نموذج طلب سريع مناسب للسوق الجزائري (58 ولاية)',
            'توافق مع الدفع عند الاستلام وربط BaridiMob / CCP / البطاقة الذهبية',
            'لوحة تحكم لإدارة الطلبات، المخزون، وكوبونات الخصم',
          ],
        },
        {
          id: 'custom-apps',
          num: '04',
          category: 'apps',
          title: 'تطبيقات الويب المخصصة والموبايل',
          summary: 'منصات أعمال تفاعلية وتطبيقات مخصصة للحجوزات، المتابعة، وإدارة فرق العمل والعملاء.',
          timeline: '1–2 شهر',
          recommendedPackage: 'موقع أعمال + تطبيق',
          deliverables: [
            'تطوير واجهات تفاعلية متقدمة ولوحات إحصائيات حية',
            'تطبيقات iOS و Android مرتبطة بقاعدة بيانات واحدة',
            'أنظمة صلاحيات للمستخدمين، العملاء، والمديرين',
            'ربط واجهات البرمجة (API) وإشعارات البريد والهاتف',
          ],
        },
        {
          id: 'seo-performance',
          num: '05',
          category: 'apps',
          title: 'تحسين محركات البحث SEO والسرعة',
          summary: 'هندسة تقنية تضمن فهرسة صفحاتك في نتائج البحث الأولى وتحميل الموقع في أقل من ثانية واحدة.',
          timeline: '1 أسبوع',
          recommendedPackage: 'بورتفوليو (Portfolio)',
          deliverables: [
            'تحقيق نتائج +95 في اختبارات Google Lighthouse للأداء',
            'إعداد البيانات المهيكلة (Schema) وخرائط الموقع Sitemap',
            'تحسين العناوين، الكلمات المفتاحية، والروابط المشاركة OpenGraph',
            'ضغط الصور والأصول وتهيئة الذاكرة المخبئية لسرعة التصفح',
          ],
        },
        {
          id: 'hosting-care',
          num: '06',
          category: 'web',
          title: 'النشر، الاستضافة، والأمان والصيانة',
          summary: 'نتكفل بالجانب التقني الكامل بعد التسليم ليبقى موقعك متاحاً ومحمياً ومحدثاً على مدار الساعة.',
          timeline: 'دعم مستمر',
          recommendedPackage: 'متجر إلكتروني (Store)',
          deliverables: [
            'ربط اسم النطاق (.dz / .com) وإعداد البريد المهني',
            'شهادات تشفير SSL وحماية ضد الهجمات والاختراقات',
            'نسخ احتياطي دوري تلقائي لملفات الموقع وقاعدة البيانات',
            'تحديثات تقنية مستمرة ودعم فني سريع عبر واتساب',
          ],
        },
      ],
      metrics: [
        { value: '+98', label: 'درجة الأداء والسرعة', context: 'تحسين كامل لمعايير Core Web Vitals' },
        { value: '1–3', label: 'أسابيع للتسليم', context: 'من اعتماد التصميم حتى الإطلاق الفعلي' },
        { value: '3', label: 'لغات أصلية متكاملة', context: 'العربية (RTL) والفرنسية والإنجليزية' },
        { value: '24h', label: 'استجابة ودعم مباشر', context: 'مرافقة تقنية مستمرة من وهران لكل العالم' },
      ],
      workflowHeading: 'كيف ننفذ مشروعك في 4 مراحل واضحة',
      workflowSteps: [
        {
          num: '01',
          title: 'التحليل وتحديد الأهداف',
          desc: 'نفهم نشاطك التجاري، الجمهور المستهدف، ونحدد الهيكلة والصفحات والخصائص المطلوبة بدقة.',
        },
        {
          num: '02',
          title: 'تصميم الهوية والواجهة',
          desc: 'نعد النموذج البصري الكامل لنسختي الحاسوب والهاتف للمراجعة والموافقة قبل بدء التطوير.',
        },
        {
          num: '03',
          title: 'البرمجة والربط التقني',
          desc: 'نبني الموقع بكود نظيف وسريع، نربط النماذج أو وسائل الدفع، ونختبر الأداء على كل الأجهزة.',
        },
        {
          num: '04',
          title: 'الإطلاق، الأرشفة، والمتابعة',
          desc: 'ننشر الموقع على الدومين الخاص بك مع ضبط Google Search Console ونبقى معك للدعم والتطوير.',
        },
      ],
      stackLabel: 'التقنيات المعتمدة في مشاريعنا',
      techStack: ['React', 'TypeScript', 'Next.js', 'Three.js', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'Firebase', 'Cloudflare'],
    },
    pricingSection: {
      heading: 'أسعار شفافة تناسب مشروعك',
      subheading:
        'اختر الخطة المثالية لاحتياجات عملك. جميع الباقات قابلة للتخصيص حسب الميزات المطلوبة مع استشارة أولية مجانية.',
      toggleStandard: 'المواصفات الأساسية',
      toggleCustom: 'تخصيص حسب الطلب',
      popularLabel: 'الأكثر طلباً',
      paymentNote: 'الأسعار بالدينار الجزائري وقابلة للتكييف حسب متطلبات المشروع. الدفع على دفعتين مرنتين.',
      tiers: [
        {
          id: 'portfolio',
          name: 'بورتفوليو / موقع تعريفي',
          priceLabel: '1–2 أسبوع للتسليم',
          customQuoteNote: 'قابل للتوسيع بإضافة لغات متعددة، مدونة، أو ربط حجز مواعيد مخصص.',
          timeline: '1–2 أسبوع',
          description: 'مثالي للشركات الناشئة، المكاتب المهنية، والمحافظ الشخصية.',
          features: [
            'تصميم مخصص متجاوب مع الهاتف والحاسوب',
            'نموذج تواصل وربط مباشر مع واتساب',
            'تهيئة أساسية لمحركات البحث (SEO)',
            'سرعة تحميل عالية وشهادة حماية SSL',
            'دعم لغة واحدة أو متعددة اللغات',
          ],
          ctaLabel: 'اطلب هذه الباقة',
        },
        {
          id: 'store',
          name: 'متجر إلكتروني (Store)',
          badge: 'الأكثر طلباً',
          priceLabel: '2–3 أسابيع للتسليم',
          customQuoteNote: 'يشمل تخصيص الدفع عبر BaridiMob / CCP، شحن 58 ولاية، وإشعارات الطلبات.',
          timeline: '2–3 أسابيع',
          description: 'حل متكامل للبيع عبر الإنترنت مع إدارة المنتجات والطلبات.',
          features: [
            'كتالوج المنتجات المصنّف والبحث السريع',
            'سلة التسوق ونموذج الطلب في صفحة واحدة',
            'حساب توصيل الولايات وخيارات الدفع',
            'لوحة تحكم لإدارة المخزون والطلبات',
            'تحسين كامل لتجربة الشراء عبر الموبايل',
          ],
          ctaLabel: 'ابدأ متجرك الآن',
          featured: true,
        },
        {
          id: 'grand-business',
          name: 'منصة أعمال + تطبيق',
          priceLabel: '1–2 شهر للتسليم',
          customQuoteNote: 'بنية هندسية مفصلة بالكامل حسب سير عمل مؤسستك مع اتفاقية صيانة سنوية.',
          timeline: '1–2 شهر',
          description: 'حل مؤسسي متكامل يجمع بين تطبيق ويب وتطبيق موبايل.',
          features: [
            'تصميم نظام واجهات متكامل لهوية العلامة',
            'تطبيق ويب متقدم ولوحة تحليلات وصلاحيات',
            'تطبيق موبايل (iOS / Android)',
            'تكامل مع واجهات برمجة API والأنظمة الداخلية',
            'استضافة سحابية، مراقبة أداء، وصيانة مخصصة',
          ],
          ctaLabel: 'اطلب استشارة مجانية',
        },
      ],
    },
    faqSection: {
      heading: 'أسئلة شائعة قبل البدء',
      subheading: 'اختر سؤالاً للاطلاع على تفاصيل الأسعار، مدة الإنجاز، الاستضافة، وطرق الدفع.',
      panelTitle: 'إجابات Novaweb',
      directEmailPrompt: 'لديك استفسار آخر؟ راسلنا عبر',
      items: [
        {
          id: 'custom-pricing',
          question: 'هل يمكن تخصيص الباقات والأسعار؟',
          answer:
            'نعم، الباقات المعروضة هي نقاط انطلاق مرنة. نقوم بتفصيل العرض المالي والتقني بدقة بناءً على عدد الصفحات، اللغات، والميزات التي يحتاجها مشروعك فعلياً.',
        },
        {
          id: 'timeline',
          question: 'كم وقتاً يستغرق تصميم وبناء المشروع؟',
          answer:
            'تستغرق المواقع التعريفية والشركات بين أسبوع إلى أسبوعين، المتاجر الإلكترونية بين أسبوعين إلى 3 أسابيع، بينما تستغرق منصات الأعمال وتطبيقات الموبايل من شهر إلى شهرين.',
        },
        {
          id: 'domain-hosting',
          question: 'هل يتضمن العمل حجز الدومين والاستضافة؟',
          answer:
            'نعم، نساعدك في اختيار وحجز اسم النطاق المناسب (.com أو .dz) وإعداد الاستضافة السحابية مع شهادة الأمان SSL والبريد المهني باسم شركتك.',
        },
        {
          id: 'support',
          question: 'هل توفرون الدعم والتعديلات بعد الإطلاق؟',
          answer:
            'بالتأكيد. نقدم فترة مرافقة ودعم تقني بعد التسليم لإضافة التعديلات البسيطة، مراقبة السرعة والأمان، وتدريبك على إدارة المحتوى أو الطلبات.',
        },
        {
          id: 'payments',
          question: 'ما طرق الدفع المتاحة داخل وخارج الجزائر؟',
          answer:
            'نقبل الدفع عبر التحويل البنكي، BaridiMob و CCP داخل الجزائر، مع إمكانية جدولة الدفع على مرحلتين (دفعة بداية العمل ودفعة عند التسليم النهائي).',
        },
      ],
    },
    contactSection: {
      heading: 'تواصل معنا',
      subheading: 'أخبرنا عن مشروعك أو الخدمة المطلوبة — نرد عادة خلال 24 ساعة.',
      locationLabel: 'الموقع',
      locationValue: 'وهران، الجزائر (Oran, Algeria)',
      emailLabel: 'البريد الإلكتروني',
      phoneLabel: 'الهاتف والواتساب',
      whatsappCta: 'تواصل عبر واتساب',
      formTitle: 'أرسل تفاصيل مشروعك',
      namePlaceholder: 'اسمك الكامل',
      emailPlaceholder: 'بريدك الإلكتروني أو رقم الهاتف',
      packageLabel: 'الخدمة أو الباقة المطلوبة',
      messagePlaceholder: 'اشرح باختصار فكرة الموقع أو الخدمة المطلوبة...',
      submitLabel: 'إرسال الطلب',
      successTitle: 'تم استلام طلبك بنجاح',
      successBody: 'شكراً لتواصلك مع فريق Novaweb. سنراجع التفاصيل ونرد عليك في أقرب وقت.',
      sendAnother: 'إرسال طلب آخر',
      validationError: 'يرجى إدخال الاسم وبيانات التواصل وتفاصيل المشروع.',
    },
    closingStage: {
      heading: 'هل أنت مستعد لبدء مشروعك؟',
      subtitle: 'احصل على موقعك في أسرع وقت بأعلى احترافية وبسعر يناسب مشروعك.',
      whatsappCta: 'تحدث عبر واتساب',
      briefCta: 'أرسل رسالة',
    },
    footer: {
      tagline: 'نبني المستقبل الرقمي بدقة وأداء وشغف — استوديو هندسة الويب والتجارة الإلكترونية.',
      colAgency: 'التنقل',
      colServices: 'الخدمات',
      colProjects: 'المشاريع',
      colContact: 'تواصل',
      rights: '© 2026 Novaweb. جميع الحقوق محفوظة.',
    },
  },

  en: {
    dir: 'ltr',
    brand: 'Novaweb',
    nav: {
      projects: 'Projects',
      process: 'Approach',
      services: 'Services',
      pricing: 'Pricing',
      faq: 'FAQ',
      cta: 'Get Started',
    },
    hero: {
      title: 'Your success deserves to be measured digitally',
      subtitle:
        'We engineer high-performance design systems, corporate websites, and e-commerce stores that drive measurable growth.',
      primaryCta: 'Get Your Website',
      secondaryCta: 'Explore Services',
      highlights: ['Custom UI Engineering', 'E-Commerce & Apps', 'Technical SEO & Speed'],
      scrollPrefix: 'Scroll',
      scrollAction: 'to open and explore our work',
      seeInAction: 'Browse all projects',
    },
    dock: {
      dayLabel: 'Day',
      nightLabel: 'Night',
    },
    trustedLabel: 'Real client websites deployed by Novaweb',
    projectsSection: {
      heading: 'Selected projects from our portfolio',
      subheading:
        'Explore live client websites built by Novaweb — click any card for case details or visit the live domain.',
      visitLabel: 'Visit Project',
      detailsLabel: 'Details',
      deliverablesLabel: 'Key deliverables',
      stackLabel: 'Stack',
      requestSimilar: 'Request similar build on WhatsApp',
      closeModal: 'Close',
      studioCard: {
        kicker: 'Built to scale',
        title: 'Tailored web engineering for real businesses',
        summary: 'From corporate portals to multi-language catalogs and fast online stores.',
        metrics: ['98+ Lighthouse Speed', 'Arabic · French · English RTL/LTR', '1–3 Weeks Launch'],
        ctaLabel: 'Browse All Services',
      },
      items: [
        {
          id: 'nilvia',
          title: 'Nilvia',
          category: 'Company Website',
          description: 'Import and export Algerian company — corporate website built for international trade visibility.',
          image: '/projects/nilvia.png',
          gallery: [
            '/projects/nilvia.png',
            '/projects/nilvia-1.png',
            '/projects/nilvia-2.png',
            '/projects/nilvia-3.png',
          ],
          liveUrl: 'https://nilvialilmokayathaelalami.dz',
          domainLabel: 'nilvialilmokayathaelalami.dz',
          year: '2026',
          deliverables: [
            'Corporate B2B web presence for import/export trade',
            'Structured presentation of commercial logistics services',
            'Responsive layout and search-ready structure',
          ],
          stack: ['React', 'Tailwind CSS', 'SEO'],
        },
        {
          id: 'ambadhesifs',
          title: 'AMB Adhésifs (Gluesta)',
          category: 'Industrial Showcase',
          description: 'Algerian adhesive manufacturer since 2018 — showcasing Gluesta high-performance industrial and retail glue lines.',
          image: '/projects/ambadhesifs.png',
          gallery: [
            '/projects/ambadhesifs.png',
            '/projects/ambadhesifs-1.png',
            '/projects/ambadhesifs-2.png',
            '/projects/ambadhesifs-3.png',
          ],
          liveUrl: 'https://www.ambadhesifs.com/',
          domainLabel: 'ambadhesifs.com',
          year: '2026',
          deliverables: [
            'Trilingual showcase (FR / EN / AR) for Gluesta products',
            'Structured catalog across 50+ industrial adhesive references',
            'Mobile-first layout with direct quote request flow',
          ],
          stack: ['React', 'Tailwind CSS', 'Multi-Language'],
        },
        {
          id: 'lakasbarts',
          title: 'Lakasbarts',
          category: 'Culture Website',
          description: 'Algerian culture website highlighting art, heritage, and creative exhibitions.',
          image: '/projects/lakasbarts.png',
          gallery: [
            '/projects/lakasbarts.png',
            '/projects/lakasbarts-1.png',
            '/projects/lakasbarts-2.png',
            '/projects/lakasbarts-3.png',
          ],
          liveUrl: 'https://lakasbarts.com/index.html',
          domainLabel: 'lakasbarts.com',
          year: '2026',
          deliverables: [
            'Editorial showcase tailored for Algerian culture & art',
            'Clean visual hierarchy for collections and stories',
            'Fast cross-device performance',
          ],
          stack: ['HTML5 / CSS3', 'Responsive Design', 'Editorial UI'],
        },
      ],
    },
    processSection: {
      heading: 'What we do at Novaweb',
      exploreCta: 'Explore full services catalog',
      steps: [
        {
          num: '01',
          title: 'UI/UX & Brand Systems',
          desc: 'Bespoke interfaces, cohesive component libraries, and accessible flows crafted for conversion.',
          tags: ['Figma Prototypes', 'Responsive UI', 'RTL & LTR Native'],
        },
        {
          num: '02',
          title: 'Web & E-Commerce Builds',
          desc: 'High-speed corporate sites and full online stores with cart, checkout, and inventory management.',
          tags: ['React & TypeScript', 'Online Stores', 'Multi-Language'],
        },
        {
          num: '03',
          title: 'Web Apps & Mobile Systems',
          desc: 'Custom dashboards, booking portals, and iOS/Android companion apps synced over clean APIs.',
          tags: ['Admin Dashboards', 'iOS & Android', 'API Integration'],
        },
        {
          num: '04',
          title: 'Technical SEO & Cloud Care',
          desc: 'Search engine architecture, sub-second speed tuning, SSL security, and ongoing maintenance.',
          tags: ['Google Indexing', '95+ Lighthouse', '24/7 Uptime Care'],
        },
      ],
    },
    servicesCatalog: {
      heading: 'Full-spectrum web engineering & digital services',
      subheading:
        'From first wireframe to production cloud deployment — every capability required to launch, scale, and maintain your digital presence.',
      categories: [
        { key: 'all', label: 'All Services' },
        { key: 'web', label: 'Design & Web' },
        { key: 'commerce', label: 'E-Commerce' },
        { key: 'apps', label: 'Apps & SEO' },
      ],
      requestCta: 'Request Service',
      timelineLabel: 'Typical timeline',
      items: [
        {
          id: 'ui-ux-systems',
          num: '01',
          category: 'web',
          title: 'UI/UX Design & Visual Systems',
          summary: 'Tailored interface design with crisp hierarchy and zero generic templates.',
          timeline: '5–10 days',
          recommendedPackage: 'Portfolio',
          deliverables: [
            'Custom typography, color tokens, and brand component library',
            'Interactive desktop and mobile prototypes before engineering',
            'Native Arabic (RTL), French, and English layout precision',
            'Accessibility and conversion-focused user journey structure',
          ],
        },
        {
          id: 'corporate-landing',
          num: '02',
          category: 'web',
          title: 'Corporate Websites & B2B Portals',
          summary: 'Authoritative company portals for manufacturers, exporters, and service firms.',
          timeline: '1–2 weeks',
          recommendedPackage: 'Portfolio',
          deliverables: [
            'Expandable service, catalog, and project case-study pages',
            'Seamless trilingual switching (AR / FR / EN) in one site',
            'Direct WhatsApp & email lead capture workflows',
            'Subtle 3D & motion storytelling tuned for fast rendering',
          ],
        },
        {
          id: 'ecommerce-stores',
          num: '03',
          category: 'commerce',
          title: 'E-Commerce Stores & Checkout Systems',
          summary: 'Conversion-ready online storefronts built for mobile buyers and streamlined fulfillment.',
          timeline: '2–3 weeks',
          recommendedPackage: 'Store Website',
          deliverables: [
            'Filterable product catalog with variants, stock, and DA pricing',
            'Single-page express checkout tailored for local delivery zones',
            'Cash on delivery, BaridiMob, CCP, and card integrations',
            'Order tracking, inventory dashboard, and promo code controls',
          ],
        },
        {
          id: 'custom-apps',
          num: '04',
          category: 'apps',
          title: 'Custom Web & Mobile Applications',
          summary: 'Purpose-built booking tools, client portals, dashboards, and mobile apps.',
          timeline: '1–2 months',
          recommendedPackage: 'Grand Business Website + App',
          deliverables: [
            'Interactive web applications and real-time analytics dashboards',
            'Cross-platform iOS and Android apps sharing a single backend',
            'Role-based access controls for admins, staff, and customers',
            'Clean REST/webhook API integrations and automated notifications',
          ],
        },
        {
          id: 'seo-performance',
          num: '05',
          category: 'apps',
          title: 'Technical SEO & Core Web Vitals',
          summary: 'Engineering-grade optimization so Google indexes you fast and visitors never wait.',
          timeline: '1 week',
          recommendedPackage: 'Portfolio',
          deliverables: [
            '95+ Google Lighthouse performance, SEO, and accessibility scores',
            'Structured JSON-LD schema markup and dynamic XML sitemaps',
            'Optimized semantic headings, meta tags, and social preview cards',
            'Asset compression, caching headers, and font-loading tuning',
          ],
        },
        {
          id: 'hosting-care',
          num: '06',
          category: 'web',
          title: 'Cloud Hosting, Domain & Ongoing Care',
          summary: 'End-to-end deployment, SSL hardening, backups, and responsive technical support.',
          timeline: 'Ongoing',
          recommendedPackage: 'Store Website',
          deliverables: [
            'Domain setup (.dz / .com) and branded business email routing',
            'HTTPS/SSL certificates and edge security configuration',
            'Automated scheduled backups for site assets and databases',
            'Direct technical support and iterative feature updates',
          ],
        },
      ],
      metrics: [
        { value: '98+', label: 'Lighthouse Performance', context: 'Tuned for Core Web Vitals speed' },
        { value: '1–3', label: 'Weeks to Launch', context: 'From approved brief to live site' },
        { value: '3', label: 'Native Languages', context: 'Arabic RTL, French & English ready' },
        { value: '24h', label: 'Direct Response SLA', context: 'Dedicated engineering team in Oran' },
      ],
      workflowHeading: 'How every Novaweb build moves from brief to launch',
      workflowSteps: [
        {
          num: '01',
          title: 'Discovery & Scope',
          desc: 'We map your business goals, target buyers, content architecture, and required integrations.',
        },
        {
          num: '02',
          title: 'Interface Design',
          desc: 'We craft bespoke desktop and mobile screen designs for your sign-off before writing code.',
        },
        {
          num: '03',
          title: 'Full-Stack Engineering',
          desc: 'Clean TypeScript & React builds, payment/form wiring, and cross-device QA testing.',
        },
        {
          num: '04',
          title: 'Launch & Growth',
          desc: 'Domain go-live, Google Search Console indexing, and ongoing technical support.',
        },
      ],
      stackLabel: 'Core engineering stack',
      techStack: ['React', 'TypeScript', 'Next.js', 'Three.js', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'Firebase', 'Cloudflare'],
    },
    pricingSection: {
      heading: 'Transparent pricing',
      subheading: 'Choose the perfect plan for your business needs. Flexible DZD (DA) packages with free initial consultation.',
      toggleStandard: 'Standard Plan',
      toggleCustom: 'Custom Scope',
      popularLabel: 'Most Popular',
      paymentNote: 'Base plans scale cleanly around your exact requirements. Two-milestone payment schedule.',
      tiers: [
        {
          id: 'portfolio',
          name: 'Portfolio',
          priceLabel: '1–2 Weeks Delivery',
          customQuoteNote: 'Expandable with multi-language support, blog CMS, or custom booking integrations.',
          timeline: '1–2 weeks',
          description: 'Perfect for showcase websites, agencies, and personal portfolios.',
          features: [
            'Custom Responsive UI Design',
            'Direct Contact & WhatsApp Flow',
            'Technical SEO Foundation',
            'Sub-Second Page Loading & SSL',
            'Single or Multi-Language Ready',
          ],
          ctaLabel: 'Get Started',
        },
        {
          id: 'store',
          name: 'Store Website',
          badge: 'Most Popular',
          priceLabel: '2–3 Weeks Delivery',
          customQuoteNote: 'Includes tailored BaridiMob/CCP checkout, 58-wilaya shipping matrix, and order alerts.',
          timeline: '2–3 weeks',
          description: 'Complete e-commerce solution for online selling.',
          features: [
            'Filterable Product Catalog',
            'Express Cart & 1-Page Checkout',
            'Delivery Zones & Payment Setup',
            'Inventory & Order Dashboard',
            'Mobile-First Buyer Experience',
          ],
          ctaLabel: 'Get Started',
          featured: true,
        },
        {
          id: 'grand-business',
          name: 'Grand Business Website + App',
          priceLabel: '1–2 Months Delivery',
          customQuoteNote: 'Full custom software architecture matching internal workflows with dedicated SLA.',
          timeline: '1–2 months',
          description: 'Complete business solution with web and mobile app.',
          features: [
            'Bespoke Design System & Brand UI',
            'Full-Stack Web Application',
            'Mobile App (iOS / Android)',
            'API Integration & Analytics Dashboard',
            'Cloud Hosting, Security & Support',
          ],
          ctaLabel: 'Get Started',
        },
      ],
    },
    faqSection: {
      heading: 'Frequently asked questions',
      subheading: 'Select a topic to see how we handle scope, timelines, hosting, support, and payments.',
      panelTitle: 'Novaweb Help',
      directEmailPrompt: 'Something else? Write to',
      items: [
        {
          id: 'custom-pricing',
          question: 'Can plans and prices be customized?',
          answer:
            'Yes. Every listed tier is a starting baseline that we tailor around your exact page count, languages, and functional requirements.',
        },
        {
          id: 'timeline',
          question: 'How long does a project take?',
          answer:
            'Typically: Showcase & Portfolio sites take 1–2 weeks, E-Commerce stores 2–3 weeks, and Grand Business platforms + apps 1–2 months.',
        },
        {
          id: 'domain-hosting',
          question: 'Do you handle domains, hosting, and SSL?',
          answer:
            'Yes, we configure your domain (.com or .dz), set up fast cloud hosting, install HTTPS/SSL security, and configure professional email addresses.',
        },
        {
          id: 'support',
          question: 'Do you provide post-launch support?',
          answer:
            'Yes, we provide technical support, speed checks, and periodic maintenance to keep your site reliable after launch.',
        },
        {
          id: 'payments',
          question: 'What payment methods are available?',
          answer:
            'We accept bank transfers, BaridiMob / CCP electronic payments, and milestone-based scheduling (start & delivery).',
        },
      ],
    },
    contactSection: {
      heading: 'Contact us',
      subheading: 'Tell us about your project or service needs — we usually reply within 24 hours.',
      locationLabel: 'Location',
      locationValue: 'Oran, Algeria',
      emailLabel: 'Email',
      phoneLabel: 'Phone & WhatsApp',
      whatsappCta: 'Chat on WhatsApp',
      formTitle: 'Send a message',
      namePlaceholder: 'Your Name',
      emailPlaceholder: 'Your Email or Phone',
      packageLabel: 'Service / Project Type',
      messagePlaceholder: 'Tell us about your project...',
      submitLabel: 'Send Message',
      successTitle: 'Message received',
      successBody: 'Thank you for contacting Novaweb. We will reply within 24 hours.',
      sendAnother: 'Send another message',
      validationError: 'Please fill in your name, contact info, and message.',
    },
    closingStage: {
      heading: 'Ready to start your project?',
      subtitle: 'Get your website in the shortest time with the highest professionalism and clear pricing.',
      whatsappCta: 'Chat on WhatsApp',
      briefCta: "Let's Talk",
    },
    footer: {
      tagline: 'Building the digital future with precision, performance, and passion.',
      colAgency: 'Navigation',
      colServices: 'Services',
      colProjects: 'Projects',
      colContact: 'Connect',
      rights: '© 2026 Novaweb. All rights reserved.',
    },
  },

  fr: {
    dir: 'ltr',
    brand: 'Novaweb',
    nav: {
      projects: 'Projets',
      process: 'Méthode',
      services: 'Services',
      pricing: 'Tarifs',
      faq: 'FAQ',
      cta: 'Commencer',
    },
    hero: {
      title: 'Votre réussite mérite d’être mesurée numériquement',
      subtitle:
        'Nous concevons des systèmes de design performants, sites d’entreprise et boutiques en ligne orientés croissance.',
      primaryCta: 'Obtenir votre site',
      secondaryCta: 'Voir les services',
      highlights: ['Design sur mesure', 'Boutiques & Applications', 'SEO technique & Rapidité'],
      scrollPrefix: 'Défiler',
      scrollAction: 'pour ouvrir et voir nos réalisations',
      seeInAction: 'Explorer les projets',
    },
    dock: {
      dayLabel: 'Jour',
      nightLabel: 'Nuit',
    },
    trustedLabel: 'Projets clients réalisés par Novaweb',
    projectsSection: {
      heading: 'Projets sélectionnés',
      subheading:
        'Découvrez nos réalisations en ligne — cliquez sur une carte pour voir les détails ou ouvrir le site réel.',
      visitLabel: 'Visiter le projet',
      detailsLabel: 'Détails',
      deliverablesLabel: 'Livrables clés',
      stackLabel: 'Technologies',
      requestSimilar: 'Demander un projet similaire',
      closeModal: 'Fermer',
      studioCard: {
        kicker: 'Prêt pour votre projet',
        title: 'Des sites conçus pour faire croître votre activité',
        summary: 'Des vitrines institutionnelles B2B aux boutiques e-commerce rapides et multilingues.',
        metrics: ['Score Lighthouse 98+', 'Arabe · Français · Anglais', 'Livraison en 1–3 semaines'],
        ctaLabel: 'Explorer tous les services',
      },
      items: [
        {
          id: 'nilvia',
          title: 'Nilvia',
          category: 'Site Entreprise',
          description: 'Entreprise algérienne d’import-export — site institutionnel pour le commerce international.',
          image: '/projects/nilvia.png',
          gallery: [
            '/projects/nilvia.png',
            '/projects/nilvia-1.png',
            '/projects/nilvia-2.png',
            '/projects/nilvia-3.png',
          ],
          liveUrl: 'https://nilvialilmokayathaelalami.dz',
          domainLabel: 'nilvialilmokayathaelalami.dz',
          year: '2026',
          deliverables: [
            'Vitrine B2B pour l’import et l’export',
            'Présentation structurée des services',
            'Design responsive et structure SEO',
          ],
          stack: ['React', 'Tailwind CSS', 'SEO'],
        },
        {
          id: 'ambadhesifs',
          title: 'AMB Adhésifs (Gluesta)',
          category: 'Site Industriel',
          description: 'Fabricant algérien d’adhésifs depuis 2018 — vitrine trilingue présentant les gammes industrielles Gluesta.',
          image: '/projects/ambadhesifs.png',
          gallery: [
            '/projects/ambadhesifs.png',
            '/projects/ambadhesifs-1.png',
            '/projects/ambadhesifs-2.png',
            '/projects/ambadhesifs-3.png',
          ],
          liveUrl: 'https://www.ambadhesifs.com/',
          domainLabel: 'ambadhesifs.com',
          year: '2026',
          deliverables: [
            'Site trilingue (FR / EN / AR) pour les solutions Gluesta',
            'Catalogue structuré de plus de 50 références adhésives',
            'Navigation mobile optimisée et demande de devis directe',
          ],
          stack: ['React', 'Tailwind CSS', 'Multi-Language'],
        },
        {
          id: 'lakasbarts',
          title: 'Lakasbarts',
          category: 'Site Culturel',
          description: 'Site culturel algérien dédié aux arts, au patrimoine et aux expositions.',
          image: '/projects/lakasbarts.png',
          gallery: [
            '/projects/lakasbarts.png',
            '/projects/lakasbarts-1.png',
            '/projects/lakasbarts-2.png',
            '/projects/lakasbarts-3.png',
          ],
          liveUrl: 'https://lakasbarts.com/index.html',
          domainLabel: 'lakasbarts.com',
          year: '2026',
          deliverables: [
            'Identité éditoriale dédiée à la culture algérienne',
            'Mise en valeur des œuvres et expositions',
            'Performance rapide multi-écrans',
          ],
          stack: ['HTML5 / CSS3', 'Responsive Design', 'Editorial UI'],
        },
      ],
    },
    processSection: {
      heading: 'Ce que nous faisons',
      exploreCta: 'Découvrir tous nos services',
      steps: [
        {
          num: '01',
          title: 'Design UI/UX & Systèmes Visuels',
          desc: 'Interfaces sur mesure, bibliothèques de composants et parcours fluides orientés conversion.',
          tags: ['Maquettes Figma', 'Design Responsive', 'Arabe RTL & LTR'],
        },
        {
          num: '02',
          title: 'Sites Web & Boutiques en Ligne',
          desc: 'Sites vitrines rapides et boutiques e-commerce complètes avec panier, commandes et gestion de stock.',
          tags: ['React & TypeScript', 'E-Commerce', 'Multilingue'],
        },
        {
          num: '03',
          title: 'Applications Web & Mobiles',
          desc: 'Tableaux de bord métier, portails de réservation et applications iOS/Android connectées par API.',
          tags: ['Dashboards', 'iOS & Android', 'Intégrations API'],
        },
        {
          num: '04',
          title: 'SEO Technique, Vitesse & Suivi',
          desc: 'Indexation Google optimisée, temps de chargement instantané, sécurité SSL et maintenance continue.',
          tags: ['Référencement Google', 'Score +95', 'Maintenance'],
        },
      ],
    },
    servicesCatalog: {
      heading: 'Des services numériques complets, de la conception au lancement',
      subheading:
        'Chaque entreprise a des objectifs uniques. Nous livrons des solutions web et mobiles rapides, multilingues et prêtes à convertir vos visiteurs.',
      categories: [
        { key: 'all', label: 'Tous les services' },
        { key: 'web', label: 'Design & Web' },
        { key: 'commerce', label: 'E-Commerce' },
        { key: 'apps', label: 'Apps & SEO' },
      ],
      requestCta: 'Demander ce service',
      timelineLabel: 'Délai estimé',
      items: [
        {
          id: 'ui-ux-systems',
          num: '01',
          category: 'web',
          title: 'Design UI/UX & Identité Numérique',
          summary: 'Des interfaces claires et mémorables, conçues sans modèles génériques.',
          timeline: '5–10 jours',
          recommendedPackage: 'Portfolio',
          deliverables: [
            'Système typographique et palette alignés à votre marque',
            'Maquettes interactives Desktop et Mobile avant développement',
            'Adaptation native Arabe (RTL), Français et Anglais',
            'Parcours ergonomique optimisé pour l’engagement client',
          ],
        },
        {
          id: 'corporate-landing',
          num: '02',
          category: 'web',
          title: 'Sites Entreprise & Portails B2B',
          summary: 'Présence professionnelle crédible pour usines, sociétés d’import-export et agences.',
          timeline: '1–2 semaines',
          recommendedPackage: 'Portfolio',
          deliverables: [
            'Pages services, catalogues et études de cas évolutives',
            'Changement fluide de langue (FR / EN / AR) sur un seul site',
            'Capture de prospects directe via WhatsApp et formulaires',
            'Animations fluides et vitrines 3D légères sur tous appareils',
          ],
        },
        {
          id: 'ecommerce-stores',
          num: '03',
          category: 'commerce',
          title: 'Boutiques E-Commerce Performantes',
          summary: 'Solution de vente en ligne pensée pour le mobile et le traitement rapide des commandes.',
          timeline: '2–3 semaines',
          recommendedPackage: 'Site Boutique',
          deliverables: [
            'Catalogue filtrable avec variantes, stocks et tarifs en DA',
            'Commande express sur une page adaptée aux 58 wilayas',
            'Paiement à la livraison, BaridiMob, CCP et cartes bancaires',
            'Tableau de bord commandes, gestion de stock et codes promo',
          ],
        },
        {
          id: 'custom-apps',
          num: '04',
          category: 'apps',
          title: 'Applications Web & Mobiles sur Mesure',
          summary: 'Outils de gestion, plateformes de réservation, dashboards et apps iOS/Android.',
          timeline: '1–2 mois',
          recommendedPackage: 'Grand Business + App',
          deliverables: [
            'Applications web réactives et tableaux de bord analytiques',
            'Applications mobiles iOS et Android connectées au même serveur',
            'Gestion des rôles et espaces sécurisés pour équipes et clients',
            'Connexion API tierces et notifications automatisées',
          ],
        },
        {
          id: 'seo-performance',
          num: '05',
          category: 'apps',
          title: 'SEO Technique & Core Web Vitals',
          summary: 'Architecture propre pour être bien positionné sur Google dès le premier jour.',
          timeline: '1 semaine',
          recommendedPackage: 'Portfolio',
          deliverables: [
            'Scores Lighthouse 95+ en performance et accessibilité',
            'Balises structurées Schema, métadonnées OpenGraph et Sitemap',
            'Optimisation sémantique des titres et mots-clés cibles',
            'Compression des médias et mise en cache haute vitesse',
          ],
        },
        {
          id: 'hosting-care',
          num: '06',
          category: 'web',
          title: 'Hébergement Cloud, Domaine & Support',
          summary: 'Déploiement clé en main, certificats SSL, sauvegardes et maintenance technique.',
          timeline: 'Continu',
          recommendedPackage: 'Site Boutique',
          deliverables: [
            'Configuration de domaine (.dz / .com) et e-mails professionnels',
            'Sécurisation HTTPS/SSL et protection applicative continue',
            'Sauvegardes automatiques régulières des données et médias',
            'Support réactif et évolutions techniques sur demande',
          ],
        },
      ],
      metrics: [
        { value: '98+', label: 'Score Performance', context: 'Optimisé pour Core Web Vitals' },
        { value: '1–3', label: 'Semaines de livraison', context: 'De la maquette validée au lancement' },
        { value: '3', label: 'Langues natives', context: 'Arabe RTL, Français et Anglais' },
        { value: '24h', label: 'Réponse & Support', context: 'Équipe dédiée basée à Oran' },
      ],
      workflowHeading: 'Notre processus de réalisation en 4 étapes claires',
      workflowSteps: [
        {
          num: '01',
          title: 'Audit & Cadrage',
          desc: 'Analyse de votre activité, de vos clients et définition précise de l’arborescence.',
        },
        {
          num: '02',
          title: 'Design sur Mesure',
          desc: 'Création des écrans Desktop et Mobile pour validation visuelle avant développement.',
        },
        {
          num: '03',
          title: 'Développement & Tests',
          desc: 'Code React/TypeScript rapide, intégration des paiements et tests multi-écrans.',
        },
        {
          num: '04',
          title: 'Lancement & Suivi',
          desc: 'Mise en ligne sur votre domaine, indexation Google et accompagnement continu.',
        },
      ],
      stackLabel: 'Technologies utilisées au studio',
      techStack: ['React', 'TypeScript', 'Next.js', 'Three.js', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'Firebase', 'Cloudflare'],
    },
    pricingSection: {
      heading: 'Tarifs transparents',
      subheading: 'Choisissez le forfait idéal pour votre activité. Formules modulables en DA avec consultation gratuite.',
      toggleStandard: 'Forfait standard',
      toggleCustom: 'Sur mesure',
      popularLabel: 'Le plus populaire',
      paymentNote: 'Chaque formule s’adapte précisément à vos besoins. Paiement flexible en deux étapes.',
      tiers: [
        {
          id: 'portfolio',
          name: 'Portfolio',
          priceLabel: 'Livraison 1–2 sem.',
          customQuoteNote: 'Extensible avec options multilingues, blog CMS ou réservation intégrée.',
          timeline: '1–2 semaines',
          description: 'Parfait pour les sites vitrines, cabinets et portfolios.',
          features: [
            'Design responsive sur mesure',
            'Formulaire de contact & WhatsApp',
            'Base SEO optimisée pour Google',
            'Chargement rapide & certificat SSL',
            'Prêt pour une ou plusieurs langues',
          ],
          ctaLabel: 'Commencer',
        },
        {
          id: 'store',
          name: 'Site Boutique',
          badge: 'Le plus populaire',
          priceLabel: 'Livraison 2–3 sem.',
          customQuoteNote: 'Inclut configuration BaridiMob/CCP, livraison 58 wilayas et suivi des commandes.',
          timeline: '2–3 semaines',
          description: 'Solution e-commerce complète pour vendre en ligne.',
          features: [
            'Catalogue produits filtrable',
            'Panier & commande sur 1 page',
            'Zones de livraison & paiement',
            'Gestion des stocks et commandes',
            'Optimisé pour les achats mobiles',
          ],
          ctaLabel: 'Commencer',
          featured: true,
        },
        {
          id: 'grand-business',
          name: 'Grand Business + App',
          priceLabel: 'Livraison 1–2 mois',
          customQuoteNote: 'Architecture logicielle dédiée à vos processus internes avec support prioritaire.',
          timeline: '1–2 mois',
          description: 'Solution complète avec application web et app mobile.',
          features: [
            'Système de design personnalisé',
            'Application web complète',
            'App mobile (iOS / Android)',
            'Intégration API & analytique',
            'Hébergement, sécurité & support',
          ],
          ctaLabel: 'Commencer',
        },
      ],
    },
    faqSection: {
      heading: 'Questions fréquentes',
      subheading: 'Sélectionnez une question sur nos tarifs, délais, hébergement, support et paiements.',
      panelTitle: 'Aide Novaweb',
      directEmailPrompt: 'Autre question ? Écrivez à',
      items: [
        {
          id: 'custom-pricing',
          question: 'Les formules peuvent-elles être personnalisées ?',
          answer:
            'Oui, chaque pack constitue une base flexible ajustée selon le nombre de pages, les langues et les fonctionnalités exactes de votre projet.',
        },
        {
          id: 'timeline',
          question: 'Combien de temps prend le projet ?',
          answer:
            'Généralement : Portfolio 1–2 semaines, Boutique 2–3 semaines, et Grand Business + App 1–2 mois.',
        },
        {
          id: 'domain-hosting',
          question: 'Gérez-vous le nom de domaine et l’hébergement ?',
          answer:
            'Oui, nous configurons votre domaine (.com ou .dz), l’hébergement cloud rapide, le certificat SSL et vos adresses e-mail professionnelles.',
        },
        {
          id: 'support',
          question: 'Fournissez-vous un support après lancement ?',
          answer:
            'Oui, nous assurons un support technique réactif, les mises à jour et le suivi de performance après la mise en ligne.',
        },
        {
          id: 'payments',
          question: 'Quels modes de paiement sont disponibles ?',
          answer:
            'Nous acceptons les virements bancaires, paiements électroniques (BaridiMob / CCP) avec échelonnement en deux étapes.',
        },
      ],
    },
    contactSection: {
      heading: 'Contactez-nous',
      subheading: 'Parlez-nous de votre projet — nous répondons généralement sous 24 heures.',
      locationLabel: 'Localisation',
      locationValue: 'Oran, Algérie',
      emailLabel: 'E-mail',
      phoneLabel: 'Téléphone & WhatsApp',
      whatsappCta: 'Discuter sur WhatsApp',
      formTitle: 'Envoyer un message',
      namePlaceholder: 'Votre nom',
      emailPlaceholder: 'Votre e-mail ou téléphone',
      packageLabel: 'Service / Type de projet',
      messagePlaceholder: 'Décrivez brièvement votre projet...',
      submitLabel: 'Envoyer le message',
      successTitle: 'Message reçu',
      successBody: 'Merci d’avoir contacté Novaweb. Nous vous répondrons sous 24 heures.',
      sendAnother: 'Envoyer un autre message',
      validationError: 'Veuillez renseigner votre nom, vos coordonnées et votre message.',
    },
    closingStage: {
      heading: 'Prêt à démarrer votre projet ?',
      subtitle: 'Obtenez votre site web dans les meilleurs délais avec le plus grand professionnalisme.',
      whatsappCta: 'Discuter sur WhatsApp',
      briefCta: 'Parlons-en',
    },
    footer: {
      tagline: 'Construire l’avenir numérique avec précision, performance et passion.',
      colAgency: 'Navigation',
      colServices: 'Services',
      colProjects: 'Projets',
      colContact: 'Contact',
      rights: '© 2026 Novaweb. Tous droits réservés.',
    },
  },
};
