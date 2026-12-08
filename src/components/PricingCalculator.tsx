import { ArrowUpRight, Check, Coins } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Lang } from '../data/novawebData';

export const PRICING_RATE_STORAGE_KEY = 'novaweb_dzd_usdt_rate_v1';

export interface ExchangeRateConfig {
  rate: number; // DZD per 1 USDT
  updatedAt: string;
}

export function getStoredExchangeRate(): ExchangeRateConfig {
  try {
    const raw = localStorage.getItem(PRICING_RATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ExchangeRateConfig>;
      if (typeof parsed.rate === 'number' && parsed.rate > 0 && parsed.updatedAt) {
        return { rate: parsed.rate, updatedAt: parsed.updatedAt };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { rate: 245, updatedAt: '2026-12-08' };
}

export function saveStoredExchangeRate(rate: number): ExchangeRateConfig {
  const next: ExchangeRateConfig = {
    rate,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  try {
    localStorage.setItem(PRICING_RATE_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('novaweb-rate-updated'));
  } catch {
    // ignore storage errors
  }
  return next;
}

interface PricingCalculatorProps {
  lang: Lang;
  onSelectEstimate: (summary: string) => void;
}

type CategoryId = 'websites' | 'ecommerce' | 'webapps' | 'mobile' | 'branding';
type Currency = 'DZD' | 'USDT';

interface ServiceItem {
  id: string;
  category: CategoryId;
  priceDzd: number;
  label: Record<Lang, string>;
}

interface AddonItem {
  id: string;
  priceDzd: number;
  label: Record<Lang, string>;
}

const CATEGORIES: { id: CategoryId; label: Record<Lang, string> }[] = [
  { id: 'websites', label: { ar: 'مواقع الويب', en: 'Websites', fr: 'Sites Web' } },
  { id: 'ecommerce', label: { ar: 'التجارة الإلكترونية', en: 'E-commerce', fr: 'E-commerce' } },
  { id: 'webapps', label: { ar: 'تطبيقات ومنصات الويب', en: 'Web Apps', fr: 'Apps Web' } },
  { id: 'mobile', label: { ar: 'تطبيقات الهاتف', en: 'Mobile Apps', fr: 'Apps Mobile' } },
  { id: 'branding', label: { ar: 'الهوية و UI/UX', en: 'UI/UX & Branding', fr: 'UI/UX & Branding' } },
];

const SERVICES: ServiceItem[] = [
  // A. Website Development
  { id: 'landing', category: 'websites', priceDzd: 35000, label: { ar: 'صفحة هبوط (Landing Page)', en: 'Landing Page', fr: 'Landing Page' } },
  { id: 'personal', category: 'websites', priceDzd: 40000, label: { ar: 'موقع شخصي', en: 'Personal Website', fr: 'Site Personnel' } },
  { id: 'basic-biz', category: 'websites', priceDzd: 55000, label: { ar: 'موقع شركة أساسي', en: 'Basic Business Website', fr: 'Site Entreprise Basique' } },
  { id: 'pro-showcase', category: 'websites', priceDzd: 85000, label: { ar: 'موقع تعريفي احترافي', en: 'Professional Showcase Website', fr: 'Site Vitrine Professionnel' } },
  { id: 'premium-custom', category: 'websites', priceDzd: 150000, label: { ar: 'موقع مخصص فاخر (Premium)', en: 'Premium Custom Website', fr: 'Site Sur-Mesure Premium' } },
  { id: 'catalog', category: 'websites', priceDzd: 110000, label: { ar: 'موقع كتالوج منتجات', en: 'Product Catalog Website', fr: 'Site Catalogue Produits' } },
  { id: 'restaurant', category: 'websites', priceDzd: 65000, label: { ar: 'موقع مطعم', en: 'Restaurant Website', fr: 'Site Restaurant' } },
  { id: 'hotel', category: 'websites', priceDzd: 120000, label: { ar: 'موقع فندق', en: 'Hotel Website', fr: 'Site Hôtel' } },
  { id: 'medical', category: 'websites', priceDzd: 90000, label: { ar: 'موقع عيادة طبية / أسنان', en: 'Dental / Medical Website', fr: 'Site Médical / Dentaire' } },
  { id: 'realestate', category: 'websites', priceDzd: 120000, label: { ar: 'موقع عقارات', en: 'Real Estate Website', fr: 'Site Immobilier' } },
  { id: 'travel', category: 'websites', priceDzd: 85000, label: { ar: 'موقع وكالة سياحة وأسفار', en: 'Travel Agency Website', fr: 'Site Agence de Voyage' } },

  // B. E-commerce Development
  { id: 'ecom-basic', category: 'ecommerce', priceDzd: 100000, label: { ar: 'متجر إلكتروني أساسي', en: 'Basic E-commerce Store', fr: 'Boutique E-commerce Basique' } },
  { id: 'ecom-pro', category: 'ecommerce', priceDzd: 180000, label: { ar: 'متجر إلكتروني احترافي', en: 'Professional E-commerce Store', fr: 'Boutique E-commerce Pro' } },
  { id: 'ecom-adv', category: 'ecommerce', priceDzd: 300000, label: { ar: 'متجر إلكتروني متقدم', en: 'Advanced E-commerce Store', fr: 'Boutique E-commerce Avancée' } },
  { id: 'ecom-custom', category: 'ecommerce', priceDzd: 450000, label: { ar: 'منصة تجارة إلكترونية مخصصة', en: 'Custom E-commerce Platform', fr: 'Plateforme E-commerce Sur-Mesure' } },
  { id: 'marketplace', category: 'ecommerce', priceDzd: 600000, label: { ar: 'سوق متعدد التجار (Marketplace)', en: 'Multi-vendor Marketplace', fr: 'Marketplace Multi-vendeurs' } },

  // C. Web Applications & Platforms
  { id: 'webapp-simple', category: 'webapps', priceDzd: 150000, label: { ar: 'تطبيق ويب بسيط', en: 'Simple Web Application', fr: 'Application Web Simple' } },
  { id: 'admin-dash', category: 'webapps', priceDzd: 100000, label: { ar: 'لوحة تحكم إدارية', en: 'Admin Dashboard', fr: 'Tableau de Bord Admin' } },
  { id: 'booking', category: 'webapps', priceDzd: 180000, label: { ar: 'نظام إدارة الحجوزات', en: 'Booking Management System', fr: 'Système de Réservation' } },
  { id: 'saas', category: 'webapps', priceDzd: 350000, label: { ar: 'منصة SaaS', en: 'SaaS Platform', fr: 'Plateforme SaaS' } },
  { id: 'crm', category: 'webapps', priceDzd: 250000, label: { ar: 'نظام CRM', en: 'CRM System', fr: 'Système CRM' } },
  { id: 'erp', category: 'webapps', priceDzd: 400000, label: { ar: 'نظام ERP', en: 'ERP System', fr: 'Système ERP' } },
  { id: 'custom-mgmt', category: 'webapps', priceDzd: 250000, label: { ar: 'نظام تسيير مخصص', en: 'Custom Management System', fr: 'Système de Gestion Sur-Mesure' } },
  { id: 'multi-user', category: 'webapps', priceDzd: 350000, label: { ar: 'منصة متعددة المستخدمين', en: 'Multi-user Platform', fr: 'Plateforme Multi-utilisateurs' } },
  { id: 'api', category: 'webapps', priceDzd: 35000, label: { ar: 'تطوير وربط API', en: 'API Development & Integration', fr: 'Développement & Intégration API' } },

  // D. Mobile Applications
  { id: 'android-simple', category: 'mobile', priceDzd: 180000, label: { ar: 'تطبيق أندرويد بسيط', en: 'Simple Android Application', fr: 'Application Android Simple' } },
  { id: 'mobile-pro', category: 'mobile', priceDzd: 300000, label: { ar: 'تطبيق هاتف احترافي', en: 'Professional Mobile Application', fr: 'Application Mobile Pro' } },
  { id: 'mobile-adv', category: 'mobile', priceDzd: 500000, label: { ar: 'تطبيق هاتف متقدم', en: 'Advanced Mobile Application', fr: 'Application Mobile Avancée' } },
  { id: 'cross-platform', category: 'mobile', priceDzd: 350000, label: { ar: 'تطبيق متعدد المنصات (iOS & Android)', en: 'Cross-platform Application', fr: 'Application Cross-platform' } },
  { id: 'mobile-backend', category: 'mobile', priceDzd: 400000, label: { ar: 'تطبيق هاتف مع Backend', en: 'Mobile App with Backend', fr: 'App Mobile avec Backend' } },

  // E. UI/UX & Branding
  { id: 'logo', category: 'branding', priceDzd: 8000, label: { ar: 'تصميم شعار (Logo)', en: 'Logo Design', fr: 'Création de Logo' } },
  { id: 'identity', category: 'branding', priceDzd: 25000, label: { ar: 'هوية بصرية متكاملة', en: 'Brand Identity', fr: 'Identité Visuelle' } },
  { id: 'uiux', category: 'branding', priceDzd: 35000, label: { ar: 'تصميم واجهات UI/UX', en: 'UI/UX Design', fr: 'Design UI/UX' } },
];

const ADDONS: AddonItem[] = [
  { id: 'extraLang', priceDzd: 20000, label: { ar: 'لغة إضافية', en: 'Extra Language', fr: 'Langue supplémentaire' } },
  { id: 'cib', priceDzd: 30000, label: { ar: 'دفع إلكتروني CIB / الذهبية', en: 'CIB / Edahabia Payment', fr: 'Paiement CIB / Edahabia' } },
  { id: 'delivery', priceDzd: 25000, label: { ar: 'ربط التوصيل (Yalidine / ZR)', en: 'Delivery API (Yalidine / ZR)', fr: 'API Livraison (Yalidine / ZR)' } },
  { id: 'hosting', priceDzd: 25000, label: { ar: 'نطاق .dz/.com + استضافة سنوية', en: 'Domain + Annual Hosting', fr: 'Domaine + Hébergement 1 an' } },
  { id: 'seo', priceDzd: 25000, label: { ar: 'تحسين SEO متقدم', en: 'Advanced SEO Setup', fr: 'SEO Avancé' } },
];

export function PricingCalculator({ lang, onSelectEstimate }: PricingCalculatorProps) {
  const [category, setCategory] = useState<CategoryId>('websites');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('pro-showcase');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [currency, setCurrency] = useState<Currency>('DZD');
  const [rateConfig, setRateConfig] = useState<ExchangeRateConfig>(() => getStoredExchangeRate());

  useEffect(() => {
    const syncRate = () => setRateConfig(getStoredExchangeRate());
    window.addEventListener('novaweb-rate-updated', syncRate);
    window.addEventListener('storage', syncRate);
    return () => {
      window.removeEventListener('novaweb-rate-updated', syncRate);
      window.removeEventListener('storage', syncRate);
    };
  }, []);

  const categoryServices = useMemo(
    () => SERVICES.filter((s) => s.category === category),
    [category],
  );

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === selectedServiceId) ?? categoryServices[0],
    [selectedServiceId, categoryServices],
  );

  const totalDzd = useMemo(() => {
    const addonsSum = selectedAddons.reduce((sum, id) => {
      const found = ADDONS.find((a) => a.id === id);
      return sum + (found?.priceDzd ?? 0);
    }, 0);
    return (selectedService?.priceDzd ?? 0) + addonsSum;
  }, [selectedService, selectedAddons]);

  const formatAmount = (dzd: number) => {
    if (currency === 'DZD') {
      return `${dzd.toLocaleString('en-US')} ${lang === 'ar' ? 'دج' : 'DA'}`;
    }
    const usdt = Math.round(dzd / rateConfig.rate);
    return `${usdt.toLocaleString('en-US')} USDT`;
  };

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="rounded-2xl border border-foreground/10 bg-card/90 p-4 sm:p-6 shadow-sm">
      {/* Header + Currency Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-foreground">
            {lang === 'ar'
              ? 'حاسبة التسعير التفصيلية (السوق الجزائري)'
              : lang === 'fr'
                ? 'Calculateur de prix détaillé (Marché Algérien)'
                : 'Detailed Algerian Market Price Calculator'}
          </h3>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {lang === 'ar'
              ? `سعر الصرف المرجعي: 1 USDT ≈ ${rateConfig.rate} دج (آخر تحديث: ${rateConfig.updatedAt})`
              : lang === 'fr'
                ? `Taux indicatif : 1 USDT ≈ ${rateConfig.rate} DA (MàJ : ${rateConfig.updatedAt})`
                : `Indicative rate: 1 USDT ≈ ${rateConfig.rate} DA (Updated: ${rateConfig.updatedAt})`}
          </p>
        </div>

        <div className="inline-flex self-start items-center gap-1 rounded-xl border border-border bg-background p-1">
          <Coins className="ms-1.5 size-3.5 text-muted-foreground" />
          {(['DZD', 'USDT'] as Currency[]).map((curr) => (
            <button
              key={curr}
              type="button"
              onClick={() => setCurrency(curr)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                currency === curr
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {curr}
            </button>
          ))}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setCategory(cat.id);
              const first = SERVICES.find((s) => s.category === cat.id);
              if (first) setSelectedServiceId(first.id);
            }}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
              category === cat.id
                ? 'border-accent bg-accent-soft text-foreground'
                : 'border-border bg-background text-muted-foreground hover:text-foreground'
            }`}
          >
            {cat.label[lang]}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {categoryServices.map((srv) => {
          const active = srv.id === selectedService?.id;
          return (
            <button
              key={srv.id}
              type="button"
              onClick={() => setSelectedServiceId(srv.id)}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-start text-xs transition-colors ${
                active
                  ? 'border-accent bg-accent-soft text-foreground font-medium'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="truncate">{srv.label[lang]}</span>
              <span className="shrink-0 font-mono text-[11px] font-semibold text-foreground">
                {formatAmount(srv.priceDzd)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Add-ons */}
      <div className="mt-4 border-t border-border pt-4">
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          {lang === 'ar' ? 'إضافات اختيارية' : lang === 'fr' ? 'Options supplémentaires' : 'Optional Add-ons'}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {ADDONS.map((addon) => {
            const checked = selectedAddons.includes(addon.id);
            return (
              <button
                key={addon.id}
                type="button"
                onClick={() => toggleAddon(addon.id)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-xs transition-colors ${
                  checked
                    ? 'border-accent bg-accent-soft text-foreground font-medium'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span
                    className={`inline-flex size-4 shrink-0 items-center justify-center rounded border ${
                      checked ? 'border-accent bg-accent text-accent-foreground' : 'border-foreground/25'
                    }`}
                  >
                    {checked && <Check className="size-3" />}
                  </span>
                  <span className="truncate">{addon.label[lang]}</span>
                </span>
                <span className="shrink-0 font-mono text-[11px]">+{formatAmount(addon.priceDzd)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Total & Apply */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-border pt-4">
        <div>
          <p className="text-xs text-muted-foreground">
            {lang === 'ar'
              ? 'التقدير الإجمالي (مبدئي)'
              : lang === 'fr'
                ? 'Estimation totale (indicative)'
                : 'Estimated Total (Indicative)'}
          </p>
          <p className="text-xl font-bold text-accent tabular-nums">{formatAmount(totalDzd)}</p>
          {currency === 'USDT' && (
            <p className="text-[10px] text-muted-foreground">
              {lang === 'ar'
                ? 'المبلغ بـ USDT تقديري وليس سعر صرف مضمون.'
                : lang === 'fr'
                  ? 'Équivalent USDT indicatif, non garanti.'
                  : 'USDT amount is an indicative equivalent, not a guaranteed exchange quote.'}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelectEstimate(`${selectedService.label[lang]} — ${formatAmount(totalDzd)}`)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-accent px-5 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
        >
          <span>
            {lang === 'ar' ? 'اعتماد هذا التقدير في الطلب' : lang === 'fr' ? 'Appliquer au devis' : 'Apply to Request'}
          </span>
          <ArrowUpRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
