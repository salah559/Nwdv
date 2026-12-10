import type { LangCode } from './types';

export const ENGINE_STRINGS = {
  toggleTitle: {
    en: 'Smart Project Cost Estimator',
    fr: 'Calculateur de Devis Intelligent',
    ar: 'حاسبة تسعير المشاريع الذكية'
  },
  toggleSubtitle: {
    en: 'Optional: configure scope in 5 steps to auto-fill package details and breakdown below.',
    fr: 'Optionnel : configurez votre projet en 5 étapes pour pré-remplir le devis ci-dessous.',
    ar: 'اختياري: حدد مواصفات مشروعك في 5 خطوات ليتم مزامنة الباقة والتفاصيل تلقائيًا في النموذج.'
  },
  toggleOn: { en: 'Estimator Active', fr: 'Calculateur Activé', ar: 'الحاسبة مفعّلة' },
  toggleOff: { en: 'Enable Estimator', fr: 'Activer le Calculateur', ar: 'تفعيل الحاسبة' },
  syncBanner: {
    en: 'Live sync active — changes below update your Package & Project Description automatically.',
    fr: 'Synchronisation active — vos choix mettent à jour la formule et la description automatiquement.',
    ar: 'المزامنة التلقائية مفعّلة — كل تعديل يحدّث حقل الباقة ووصف المشروع مباشرة.'
  },
  steps: [
    { en: 'Service', fr: 'Service', ar: 'الخدمة' },
    { en: 'Pages & Langs', fr: 'Pages & Langues', ar: 'الصفحات واللغات' },
    { en: 'Design & Motion', fr: 'Design & Motion', ar: 'التصميم والحركة' },
    { en: 'Features & DZ APIs', fr: 'Fonctions & APIs DZ', ar: 'الميزات والتكاملات' },
    { en: 'Scale & Hosting', fr: 'Délai & Hébergement', ar: 'الأولوية والاستضافة' }
  ],
  stepTitles: [
    { en: '1. Category & Base Service', fr: '1. Catégorie & Service de Base', ar: '1. التصنيف والخدمة الأساسية' },
    { en: '2. Pages & Multilingual System', fr: '2. Pages & Système Multilingue', ar: '2. عدد الصفحات ونظام اللغات' },
    { en: '3. Design Complexity & Animations', fr: '3. Niveau de Design & Animations', ar: '3. مستوى التصميم والحركات التفاعلية' },
    { en: '4. Features, Delivery & Payments', fr: '4. Fonctionnalités, Livraison & Paiements', ar: '4. الميزات، التوصيل والدفع الإلكتروني' },
    { en: '5. Complexity, Priority, Domain & Hosting', fr: '5. Complexité, Délai, Domaine & Maintenance', ar: '5. التعقيد، الأولوية، النطاق والصيانة' }
  ],
  currencyLabel: { en: 'Display currency', fr: 'Devise affichée', ar: 'عملة العرض' },
  usdtDisclaimer: {
    en: 'USDT figures are indicative estimates calculated at 1 USDT = {rate} DA. Final invoicing is in Algerian Dinar (DA).',
    fr: 'Les montants en USDT sont indicatifs (1 USDT = {rate} DA). La facturation finale est établie en Dinar Algérien (DA).',
    ar: 'المبالغ بعملة USDT تقريبية فقط وفق سعر 1 USDT = {rate} دج، وتُعتمد الفاتورة النهائية بالدينار الجزائري.'
  },
  adminRateBtn: { en: 'Exchange Rate', fr: 'Taux DZD/USDT', ar: 'سعر الصرف' },
  adminRateTitle: {
    en: 'Admin DZD / USDT Exchange Rate',
    fr: 'Paramètre Admin : Taux DZD / USDT',
    ar: 'إعداد الإدارة: سعر صرف الدينار مقابل USDT'
  },
  adminRateHint: {
    en: 'Stored locally in browser storage for instant currency conversion.',
    fr: 'Enregistré dans le navigateur pour la conversion instantanée.',
    ar: 'يُحفظ في المتصفح لتحويل الأسعار فوريًا.'
  },
  saveRate: { en: 'Save Rate', fr: 'Enregistrer', ar: 'حفظ السعر' },
  summaryHeading: { en: 'Live Quotation Summary', fr: 'Résumé du Devis en Direct', ar: 'ملخص عرض السعر المباشر' },
  oneTimeTotal: { en: 'One-time build total', fr: 'Total développement (unique)', ar: 'إجمالي التطوير (دفعة واحدة)' },
  annualTotal: { en: 'Annual recurring (.com + Hosting)', fr: 'Récurrent annuel (.com + Hébergement)', ar: 'التكلفة السنوية (النطاق + الاستضافة)' },
  monthlyTotal: { en: 'Monthly maintenance', fr: 'Maintenance mensuelle', ar: 'الصيانة الشهرية' },
  estDelivery: { en: 'Estimated delivery', fr: 'Délai estimé', ar: 'المدة التقديرية للتسليم' },
  daysUnit: { en: 'days', fr: 'jours', ar: 'يوم عمل' },
  reset: { en: 'Reset', fr: 'Réinitialiser', ar: 'إعادة تعيين' },
  copy: { en: 'Copy Quote', fr: 'Copier', ar: 'نسخ الملخص' },
  copied: { en: 'Copied!', fr: 'Copié !', ar: 'تم النسخ!' },
  exportPdf: { en: 'Export 1-Page PDF', fr: 'Exporter Devis PDF', ar: 'تصدير عرض سعر PDF' },
  generatingPdf: { en: 'Generating...', fr: 'Génération...', ar: 'جاري الإنشاء...' },
  prev: { en: 'Previous', fr: 'Précédent', ar: 'السابق' },
  next: { en: 'Next Step', fr: 'Étape Suivante', ar: 'الخطوة التالية' },
  useInRequest: {
    en: 'Continue to Project Request',
    fr: 'Envoyer ce Devis',
    ar: 'أرسل هذا العرض مع طلب مشروعك'
  }
} as const;

export function str(
  item: { en: string; fr: string; ar: string },
  lang: LangCode,
  vars?: Record<string, string | number>
): string {
  let out = lang === 'ar' ? item.ar : lang === 'fr' ? item.fr : item.en;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.replace(`{${k}}`, String(v));
    }
  }
  return out;
}
