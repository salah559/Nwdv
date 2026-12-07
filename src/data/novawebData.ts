export type Lang = 'ar' | 'en' | 'fr';
export type AccentTheme = 'jade' | 'sky' | 'ember' | 'rose';

export interface ProjectCaseStudy {
  id: 'nilvia' | 'bilalquincaillerie' | 'prodeals' | 'lakasbarts';
  title: string;
  category: string;
  description: string;
  image: string;
  liveUrl: string;
  domainLabel: string;
  year: string;
  deliverables: string[];
  stack: string[];
}

export interface ProcessStep {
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
    services: string;
    pricing: string;
    faq: string;
    cta: string;
  };
  hero: {
    title: string;
    subtitle: string;
    primaryCta: string;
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
    items: ProjectCaseStudy[];
  };
  processSection: {
    heading: string;
    steps: ProcessStep[];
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
  'Bilal Quincaillerie',
  'Prodeals',
  'Lakasbarts',
  'Novaweb Studio',
];

export const STUDIO_TRANSLATIONS: Record<Lang, StudioContent> = {
  ar: {
    dir: 'rtl',
    brand: 'Novaweb',
    nav: {
      projects: 'المشاريع',
      services: 'الخدمات',
      pricing: 'الأسعار',
      faq: 'الأسئلة',
      cta: 'ابدأ مشروعك',
    },
    hero: {
      title: 'نجاحك يستحق أن يُقاس رقمياً',
      subtitle:
        'نبني أنظمة تصميم عالية الأداء ومواقع ومتاجر إلكترونية تدفع النمو من خلال التميز التقني.',
      primaryCta: 'احصل على موقعك',
      scrollPrefix: 'مرّر',
      scrollAction: 'لفتح الحاسوب',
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
        'استعرض مشاريع Novaweb الحقيقية بصورها الفعلية — انقر على زر زيارة المشروع لمعاينة كل موقع مباشرة.',
      visitLabel: 'زيارة المشروع',
      detailsLabel: 'تفاصيل',
      deliverablesLabel: 'أبرز المكونات المنجزة',
      stackLabel: 'التقنيات المستخدمة',
      requestSimilar: 'اطلب مشروعاً مشابهاً عبر واتساب',
      closeModal: 'إغلاق',
      items: [
        {
          id: 'nilvia',
          title: 'Nilvia',
          category: 'موقع شركة (Company Website)',
          description: 'شركة جزائرية متخصصة في الاستيراد والتصدير — بوابة مؤسسية لعرض الخدمات التجارية والتواصل الدولي.',
          image: '/projects/nilvia.png',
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
          id: 'bilalquincaillerie',
          title: 'Bilal Quincaillerie',
          category: 'متجر تجاري (Commerce)',
          description: 'موقع تجاري احترافي لبيع الخردوات ومعدات البناء مع عرض واضح للمنتجات وتجربة تصفح سريعة.',
          image: '/projects/bilalquincaillerie.png',
          liveUrl: 'https://bilalquincaillerie.vercel.app/',
          domainLabel: 'bilalquincaillerie.vercel.app',
          year: '2026',
          deliverables: [
            'كتالوج منتجات مرتب لبيع العدد والخردوات',
            'واجهة سريعة متجاوبة مع الهواتف والحواسيب',
            'مسار واضح لاستعراض الأصناف والتواصل للشراء',
          ],
          stack: ['React', 'Vite', 'Responsive UI'],
        },
        {
          id: 'prodeals',
          title: 'Prodeals',
          category: 'تجارة إلكترونية (E-Commerce)',
          description: 'منصة تجارة إلكترونية متكاملة تعرض العروض والمنتجات مع سلة تسوق وتجربة شراء حديثة.',
          image: '/projects/prodeals.png',
          liveUrl: 'https://www.prodealsdzz.com/',
          domainLabel: 'prodealsdzz.com',
          year: '2026',
          deliverables: [
            'تصميم متجر إلكتروني متكامل للبيع عبر الإنترنت',
            'تصفح سريع للعروض وسلة مشتريات سهلة الاستخدام',
            'تهيئة متقدمة للأداء ومحركات البحث',
          ],
          stack: ['E-Commerce', 'Next.js / React', 'Order Flow'],
        },
        {
          id: 'lakasbarts',
          title: 'Lakasbarts',
          category: 'موقع ثقافي (Culture Website)',
          description: 'منصة ثقافية جزائرية تبرز الفن والتراث الثقافي بهوية بصرية أنيقة وتجربة استكشاف سلسة.',
          image: '/projects/lakasbarts.png',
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
      steps: [
        {
          num: '01',
          title: 'تصميم الويب (Web Design)',
          desc: 'واجهات مثالية، مكتبات مكونات متناسقة، وتصاميم سهلة الاستخدام تمنح علامتك حضوراً احترافياً.',
        },
        {
          num: '02',
          title: 'تطوير الويب (Web Development)',
          desc: 'كود نظيف قابل للتوسع والصيانة، محسّن للأداء الفائق والاعتمادية في بيئات الإنتاج.',
        },
        {
          num: '03',
          title: 'تحسين محركات البحث (SEO)',
          desc: 'السرعة والبنية التقنية والأساسيات الهندسية الصحيحة لتحسين ظهور موقعك وجذب العملاء.',
        },
      ],
    },
    pricingSection: {
      heading: 'أسعار شفافة تناسب مشروعك',
      subheading:
        'اختر الخطة المثالية لاحتياجات عملك. جميع الأسعار بالدينار الجزائري (DA) وقابلة للتخصيص.',
      toggleStandard: 'المواصفات الأساسية',
      toggleCustom: 'تخصيص حسب الطلب',
      popularLabel: 'الأكثر شعبية',
      paymentNote: 'الأسعار قابلة للتكييف حسب متطلبات المشروع. استشارة أولية مجانية.',
      tiers: [
        {
          id: 'portfolio',
          name: 'بورتفوليو (Portfolio)',
          priceLabel: '1–2 أسبوع للتسليم',
          customQuoteNote: 'مثالي لمواقع العرض التعريفية والمحافظ الشخصية.',
          timeline: '1–2 أسبوع',
          description: 'مثالي لمواقع العرض والمحافظ.',
          features: [
            'تصميم متجاوب مع جميع الشاشات',
            'نموذج تواصل وربط مباشر',
            'محسّن لمحركات البحث (SEO)',
            'تحميل سريع جداً',
            'ملائم تماماً للموبايل',
          ],
          ctaLabel: 'ابدأ الآن',
        },
        {
          id: 'store',
          name: 'متجر إلكتروني (Store)',
          badge: 'الأكثر شعبية',
          priceLabel: '2–3 أسابيع للتسليم',
          customQuoteNote: 'حل متكامل للبيع عبر الإنترنت مع إدارة المنتجات والطلبات.',
          timeline: '2–3 أسابيع',
          description: 'حل للبيع عبر الإنترنت.',
          features: [
            'كتالوج المنتجات المصنّف',
            'سلة التسوق الذكية',
            'تكامل وسائل الدفع',
            'إدارة المخزون',
            'لوحة العميل وتتبع الطلبات',
          ],
          ctaLabel: 'ابدأ متجرك الآن',
          featured: true,
        },
        {
          id: 'grand-business',
          name: 'موقع أعمال + تطبيق',
          priceLabel: '1–2 شهر للتسليم',
          customQuoteNote: 'حل أعمال كامل يجمع بين الويب وتطبيق الموبايل.',
          timeline: '1–2 شهر',
          description: 'حل أعمال كامل مع ويب وتطبيق موبايل.',
          features: [
            'تصميم مخصص لهوية العلامة',
            'تطبيق ويب متقدم',
            'تطبيق موبايل (iOS / Android)',
            'ميزات متقدمة وتكامل API',
            'لوحة تحليلات واستضافة وصيانة',
          ],
          ctaLabel: 'اطلب استشارة',
        },
      ],
    },
    faqSection: {
      heading: 'أسئلة شائعة قبل البدء',
      subheading: 'اختر سؤالاً للاطلاع على تفاصيل الأسعار، مدة الإنجاز، وطرق الدفع.',
      panelTitle: 'إجابات Novaweb',
      directEmailPrompt: 'لديك استفسار آخر؟ راسلنا عبر',
      items: [
        {
          id: 'custom-pricing',
          question: 'هل يمكن تخصيص الأسعار؟',
          answer:
            'نعم، الأسعار المذكورة هي الأسعار الأساسية. يمكننا تخصيص الحزم حسب احتياجاتك الخاصة وميزات مشروعك.',
        },
        {
          id: 'timeline',
          question: 'كم وقت يستغرق المشروع؟',
          answer:
            'عادة ما يستغرق: بورتفوليو 1–2 أسبوع، متجر إلكتروني 2–3 أسابيع، وموقع أعمال كبير مع تطبيق 1–2 شهر.',
        },
        {
          id: 'support',
          question: 'هل توفرون الدعم بعد الإطلاق؟',
          answer:
            'نعم، نوفر دعم تقني كامل وصيانة دورية حسب نوع الحزمة لضمان عمل موقعك بأفضل أداء.',
        },
        {
          id: 'payments',
          question: 'ما طرق الدفع المتاحة؟',
          answer:
            'نقبل التحويل البنكي والدفع الإلكتروني (BaridiMob / CCP) وطرق دفع أخرى متعددة.',
        },
      ],
    },
    contactSection: {
      heading: 'تواصل معنا',
      subheading: 'أخبرنا عن مشروعك — نرد عادة خلال 24 ساعة.',
      locationLabel: 'الموقع',
      locationValue: 'وهران، الجزائر (Oran, Algeria)',
      emailLabel: 'البريد الإلكتروني',
      phoneLabel: 'الهاتف والواتساب',
      whatsappCta: 'تواصل عبر واتساب',
      formTitle: 'أرسل تفاصيل مشروعك',
      namePlaceholder: 'اسمك',
      emailPlaceholder: 'بريدك الإلكتروني أو رقم الهاتف',
      packageLabel: 'نوع المشروع',
      messagePlaceholder: 'اشرح باختصار فكرة الموقع المطلوب...',
      submitLabel: 'إرسال الرسالة',
      successTitle: 'تم استلام رسالتك بنجاح',
      successBody: 'شكراً لتواصلك مع فريق Novaweb. سنرد عليك في أقرب وقت.',
      sendAnother: 'إرسال رسالة أخرى',
      validationError: 'يرجى إدخال الاسم وبيانات التواصل وتفاصيل المشروع.',
    },
    closingStage: {
      heading: 'هل أنت مستعد لبدء مشروعك؟',
      subtitle: 'احصل على موقعك في أسرع وقت بأعلى احترافية وأقل الأسعار.',
      whatsappCta: 'تحدث عبر واتساب',
      briefCta: 'أرسل رسالة',
    },
    footer: {
      tagline: 'نبني المستقبل الرقمي بدقة وأداء وشغف.',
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
      services: 'Services',
      pricing: 'Pricing',
      faq: 'FAQ',
      cta: 'Get Started',
    },
    hero: {
      title: 'Your success deserves to be measured digitally',
      subtitle:
        'We build high-performance design systems and digital experiences that drive growth through technical excellence.',
      primaryCta: 'Get Your Website',
      scrollPrefix: 'Scroll',
      scrollAction: 'to open and inspect our work',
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
        'Explore live client websites built by Novaweb — click Visit Project on any card to open the live site.',
      visitLabel: 'Visit Project',
      detailsLabel: 'Details',
      deliverablesLabel: 'Key deliverables',
      stackLabel: 'Stack',
      requestSimilar: 'Request similar build on WhatsApp',
      closeModal: 'Close',
      items: [
        {
          id: 'nilvia',
          title: 'Nilvia',
          category: 'Company Website',
          description: 'Import and export Algerian company — corporate website built for international trade visibility.',
          image: '/projects/nilvia.png',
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
          id: 'bilalquincaillerie',
          title: 'Bilal Quincaillerie',
          category: 'Commerce',
          description: 'Commercial hardware website showcasing tools, equipment, and retail catalog with fast navigation.',
          image: '/projects/bilalquincaillerie.png',
          liveUrl: 'https://bilalquincaillerie.vercel.app/',
          domainLabel: 'bilalquincaillerie.vercel.app',
          year: '2026',
          deliverables: [
            'Structured hardware & tool storefront',
            'Mobile-first responsive product browsing',
            'Direct retail & contractor contact flow',
          ],
          stack: ['React', 'Vite', 'Responsive UI'],
        },
        {
          id: 'prodeals',
          title: 'Prodeals',
          category: 'E-Commerce',
          description: 'Full e-commerce project featuring curated product deals, shopping cart, and smooth online checkout.',
          image: '/projects/prodeals.png',
          liveUrl: 'https://www.prodealsdzz.com/',
          domainLabel: 'prodealsdzz.com',
          year: '2026',
          deliverables: [
            'Complete online store architecture',
            'Fast product browsing and cart checkout',
            'Performance & SEO optimization',
          ],
          stack: ['E-Commerce', 'React', 'Order Flow'],
        },
        {
          id: 'lakasbarts',
          title: 'Lakasbarts',
          category: 'Culture Website',
          description: 'Algerian culture website highlighting art, heritage, and creative exhibitions.',
          image: '/projects/lakasbarts.png',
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
      heading: 'What we do',
      steps: [
        {
          num: '01',
          title: 'Web Design',
          desc: 'Pixel-perfect UI, component libraries, and accessible interfaces.',
        },
        {
          num: '02',
          title: 'Web Development',
          desc: 'Scalable, maintainable code, optimized for performance.',
        },
        {
          num: '03',
          title: 'SEO & Performance',
          desc: 'Speed, structure, and technical foundations to improve discoverability.',
        },
      ],
    },
    pricingSection: {
      heading: 'Transparent pricing',
      subheading: 'Choose the perfect plan for your business needs. All prices in DA (Algerian Dinar).',
      toggleStandard: 'Standard Plan',
      toggleCustom: 'Custom Scope',
      popularLabel: 'Most Popular',
      paymentNote: 'Base prices can be customized around your exact requirements. Free initial consultation.',
      tiers: [
        {
          id: 'portfolio',
          name: 'Portfolio',
          priceLabel: '1–2 Weeks Delivery',
          customQuoteNote: 'Perfect for showcase websites and digital portfolios.',
          timeline: '1–2 weeks',
          description: 'Perfect for showcase websites and portfolios.',
          features: [
            'Responsive Design',
            'Contact Form',
            'SEO Optimized',
            'Fast Loading',
            'Mobile Friendly',
          ],
          ctaLabel: 'Get Started',
        },
        {
          id: 'store',
          name: 'Store Website',
          badge: 'Most Popular',
          priceLabel: '2–3 Weeks Delivery',
          customQuoteNote: 'Complete e-commerce solution for online selling.',
          timeline: '2–3 weeks',
          description: 'E-commerce solution for online selling.',
          features: [
            'Product Catalog',
            'Shopping Cart',
            'Payment Integration',
            'Inventory Management',
            'Customer Dashboard & Order Tracking',
          ],
          ctaLabel: 'Get Started',
          featured: true,
        },
        {
          id: 'grand-business',
          name: 'Grand Business Website + App',
          priceLabel: '1–2 Months Delivery',
          customQuoteNote: 'Complete business solution with web and mobile app.',
          timeline: '1–2 months',
          description: 'Complete business solution with web and mobile app.',
          features: [
            'Custom Design',
            'Web Application',
            'Mobile App (iOS / Android)',
            'API Integration & Analytics Dashboard',
            'Hosting, Maintenance & Dedicated Support',
          ],
          ctaLabel: 'Get Started',
        },
      ],
    },
    faqSection: {
      heading: 'Frequently asked questions',
      subheading: 'Pick a question to see how we handle customization, timelines, support, and payments.',
      panelTitle: 'Novaweb Help',
      directEmailPrompt: 'Something else? Write to',
      items: [
        {
          id: 'custom-pricing',
          question: 'Can prices be customized?',
          answer:
            'Yes, the listed plans are base scopes. We can customize packages according to your specific needs.',
        },
        {
          id: 'timeline',
          question: 'How long does the project take?',
          answer:
            'Typically: Portfolio 1–2 weeks, Store 2–3 weeks, Grand Business 1–2 months.',
        },
        {
          id: 'support',
          question: 'Do you provide post-launch support?',
          answer:
            'Yes, we provide full technical support and periodic maintenance depending on the package type.',
        },
        {
          id: 'payments',
          question: 'What payment methods are available?',
          answer:
            'We accept bank transfer, electronic payment (BaridiMob / CCP), and various other payment methods.',
        },
      ],
    },
    contactSection: {
      heading: 'Contact us',
      subheading: 'Tell us about your project — we usually reply within 24 hours.',
      locationLabel: 'Location',
      locationValue: 'Oran, Algeria',
      emailLabel: 'Email',
      phoneLabel: 'Phone & WhatsApp',
      whatsappCta: 'Chat on WhatsApp',
      formTitle: 'Send a message',
      namePlaceholder: 'Your Name',
      emailPlaceholder: 'Your Email or Phone',
      packageLabel: 'Project Type',
      messagePlaceholder: 'Tell us about your project...',
      submitLabel: 'Send Message',
      successTitle: 'Message received',
      successBody: 'Thank you for contacting Novaweb. We will reply within 24 hours.',
      sendAnother: 'Send another message',
      validationError: 'Please fill in your name, contact info, and message.',
    },
    closingStage: {
      heading: 'Ready to start your project?',
      subtitle: 'Get your website in the shortest time with the highest professionalism and lowest prices.',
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
      services: 'Services',
      pricing: 'Tarifs',
      faq: 'FAQ',
      cta: 'Commencer',
    },
    hero: {
      title: 'Votre réussite mérite d’être mesurée numériquement',
      subtitle:
        'Nous concevons des systèmes de design performants et des expériences web modernes qui stimulent votre croissance.',
      primaryCta: 'Obtenir votre site',
      scrollPrefix: 'Défiler',
      scrollAction: 'pour ouvrir et voir nos projets',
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
        'Découvrez nos réalisations avec leurs aperçus réels — cliquez sur Visiter le projet pour ouvrir chaque site.',
      visitLabel: 'Visiter le projet',
      detailsLabel: 'Détails',
      deliverablesLabel: 'Livrables clés',
      stackLabel: 'Technologies',
      requestSimilar: 'Demander un projet similaire',
      closeModal: 'Fermer',
      items: [
        {
          id: 'nilvia',
          title: 'Nilvia',
          category: 'Site Entreprise',
          description: 'Entreprise algérienne d’import-export — site institutionnel pour le commerce international.',
          image: '/projects/nilvia.png',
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
          id: 'bilalquincaillerie',
          title: 'Bilal Quincaillerie',
          category: 'Commerce',
          description: 'Site commercial de quincaillerie et outillage avec navigation rapide et claire.',
          image: '/projects/bilalquincaillerie.png',
          liveUrl: 'https://bilalquincaillerie.vercel.app/',
          domainLabel: 'bilalquincaillerie.vercel.app',
          year: '2026',
          deliverables: [
            'Catalogue d’outillage et quincaillerie',
            'Navigation fluide sur mobile et ordinateur',
            'Parcours direct de commande',
          ],
          stack: ['React', 'Vite', 'Responsive UI'],
        },
        {
          id: 'prodeals',
          title: 'Prodeals',
          category: 'E-Commerce',
          description: 'Projet e-commerce complet avec catalogue produits, panier et parcours d’achat optimisé.',
          image: '/projects/prodeals.png',
          liveUrl: 'https://www.prodealsdzz.com/',
          domainLabel: 'prodealsdzz.com',
          year: '2026',
          deliverables: [
            'Boutique en ligne complète',
            'Panier fluide et tunnel de commande',
            'Optimisation SEO et rapidité',
          ],
          stack: ['E-Commerce', 'React', 'Order Flow'],
        },
        {
          id: 'lakasbarts',
          title: 'Lakasbarts',
          category: 'Site Culturel',
          description: 'Site culturel algérien dédié aux arts, au patrimoine et aux expositions.',
          image: '/projects/lakasbarts.png',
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
      steps: [
        {
          num: '01',
          title: 'Web Design',
          desc: 'Interfaces soignées, systèmes de composants et design accessible.',
        },
        {
          num: '02',
          title: 'Développement Web',
          desc: 'Code évolutif, maintenable et optimisé pour la performance.',
        },
        {
          num: '03',
          title: 'SEO & Performance',
          desc: 'Vitesse, structure et fondamentaux techniques pour maximiser votre visibilité.',
        },
      ],
    },
    pricingSection: {
      heading: 'Tarifs transparents',
      subheading: 'Choisissez le forfait idéal pour votre activité. Prix en DA (Dinar Algérien).',
      toggleStandard: 'Forfait standard',
      toggleCustom: 'Sur mesure',
      popularLabel: 'Le plus populaire',
      paymentNote: 'Les formules sont adaptables selon vos besoins précis. Consultation gratuite.',
      tiers: [
        {
          id: 'portfolio',
          name: 'Portfolio',
          priceLabel: 'Livraison 1–2 sem.',
          customQuoteNote: 'Parfait pour les sites vitrines et portfolios.',
          timeline: '1–2 semaines',
          description: 'Parfait pour les sites vitrines et portfolios.',
          features: [
            'Design responsive',
            'Formulaire de contact',
            'SEO optimisé',
            'Chargement rapide',
            'Mobile friendly',
          ],
          ctaLabel: 'Commencer',
        },
        {
          id: 'store',
          name: 'Site Boutique',
          badge: 'Le plus populaire',
          priceLabel: 'Livraison 2–3 sem.',
          customQuoteNote: 'Solution e-commerce pour la vente en ligne.',
          timeline: '2–3 semaines',
          description: 'Solution e-commerce pour la vente en ligne.',
          features: [
            'Catalogue produits',
            "Panier d'achat",
            'Intégration paiement',
            'Gestion des stocks',
            'Tableau de bord & suivi des commandes',
          ],
          ctaLabel: 'Commencer',
          featured: true,
        },
        {
          id: 'grand-business',
          name: 'Grand Business + App',
          priceLabel: 'Livraison 1–2 mois',
          customQuoteNote: 'Solution complète avec site web et application mobile.',
          timeline: '1–2 mois',
          description: 'Solution complète avec web et application mobile.',
          features: [
            'Design personnalisé',
            'Application web',
            'App mobile (iOS / Android)',
            'Intégration API & analytique',
            'Hébergement, maintenance & support dédié',
          ],
          ctaLabel: 'Commencer',
        },
      ],
    },
    faqSection: {
      heading: 'Questions fréquentes',
      subheading: 'Sélectionnez une question sur nos tarifs, délais, support et paiements.',
      panelTitle: 'Aide Novaweb',
      directEmailPrompt: 'Autre question ? Écrivez à',
      items: [
        {
          id: 'custom-pricing',
          question: 'Les prix peuvent-ils être personnalisés ?',
          answer:
            'Oui, les tarifs indiqués sont des bases modulables selon vos besoins spécifiques.',
        },
        {
          id: 'timeline',
          question: 'Combien de temps prend le projet ?',
          answer:
            'Généralement : Portfolio 1–2 semaines, Boutique 2–3 semaines, Grand Business 1–2 mois.',
        },
        {
          id: 'support',
          question: 'Fournissez-vous un support après lancement ?',
          answer:
            'Oui, nous assurons un support technique complet et une maintenance périodique.',
        },
        {
          id: 'payments',
          question: 'Quels modes de paiement sont disponibles ?',
          answer:
            'Nous acceptons les virements bancaires, paiements électroniques (BaridiMob / CCP) et autres méthodes.',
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
      packageLabel: 'Type de projet',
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
