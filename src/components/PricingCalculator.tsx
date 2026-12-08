import { ArrowUpRight, Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Lang } from '../data/novawebData';

interface PricingCalculatorProps {
  lang: Lang;
  onSelectEstimate: (summary: string) => void;
}

interface BaseOption {
  id: string;
  price: number;
  label: Record<Lang, string>;
  range: Record<Lang, string>;
}

interface AddonOption {
  id: string;
  price: number;
  label: Record<Lang, string>;
}

const BASE_OPTIONS: BaseOption[] = [
  {
    id: 'landing',
    price: 35000,
    label: { ar: 'صفحة هبوط (Landing Page)', en: 'Landing Page', fr: 'Landing Page' },
    range: { ar: '25,000 – 45,000 دج', en: '25,000 – 45,000 DZD', fr: '25 000 – 45 000 DA' },
  },
  {
    id: 'vitrine',
    price: 85000,
    label: { ar: 'موقع تعريفي (Site Vitrine)', en: 'Business Website', fr: 'Site Vitrine' },
    range: { ar: '60,000 – 130,000 دج', en: '60,000 – 130,000 DZD', fr: '60 000 – 130 000 DA' },
  },
  {
    id: 'ecommerce',
    price: 190000,
    label: { ar: 'متجر إلكتروني (E-Commerce)', en: 'E-Commerce Store', fr: 'Boutique E-Commerce' },
    range: { ar: '150,000 – 350,000 دج', en: '150,000 – 350,000 DZD', fr: '150 000 – 350 000 DA' },
  },
  {
    id: 'custom3d',
    price: 400000,
    label: { ar: 'نظام مخصص / تجربة 3D', en: 'Custom / 3D Web App', fr: 'Sur-mesure / Web 3D' },
    range: { ar: 'ابتداءً من 400,000 دج', en: 'From 400,000 DZD', fr: 'À partir de 400 000 DA' },
  },
];

const ADDONS: AddonOption[] = [
  {
    id: 'extraLang',
    price: 20000,
    label: { ar: 'إضافة لغة إضافية (+20,000 دج)', en: 'Extra Language (+20,000 DZD)', fr: 'Langue supplémentaire (+20 000 DA)' },
  },
  {
    id: 'cib',
    price: 30000,
    label: { ar: 'دفع إلكتروني CIB / الذهبية (+30,000 دج)', en: 'CIB / Edahabia Payment (+30,000 DZD)', fr: 'Paiement CIB / Edahabia (+30 000 DA)' },
  },
  {
    id: 'delivery',
    price: 25000,
    label: { ar: 'ربط التوصيل Yalidine / ZR (+25,000 دج)', en: 'Delivery API Integration (+25,000 DZD)', fr: 'Intégration Livraison (+25 000 DA)' },
  },
  {
    id: 'hosting',
    price: 25000,
    label: { ar: 'نطاق .dz/.com + استضافة سنوية (+25,000 دج)', en: 'Domain + Annual Hosting (+25,000 DZD)', fr: 'Domaine + Hébergement 1 an (+25 000 DA)' },
  },
  {
    id: 'seo',
    price: 25000,
    label: { ar: 'تحسين SEO متقدم (+25,000 دج)', en: 'Advanced SEO Setup (+25,000 DZD)', fr: 'SEO Avancé (+25 000 DA)' },
  },
];

export function PricingCalculator({ lang, onSelectEstimate }: PricingCalculatorProps) {
  const [selectedBase, setSelectedBase] = useState<string>('vitrine');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const baseObj = BASE_OPTIONS.find((b) => b.id === selectedBase) ?? BASE_OPTIONS[1];
  const total = useMemo(() => {
    const addonsSum = selectedAddons.reduce((sum, id) => {
      const found = ADDONS.find((a) => a.id === id);
      return sum + (found?.price ?? 0);
    }, 0);
    return baseObj.price + addonsSum;
  }, [baseObj.price, selectedAddons]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const formattedTotal = `${total.toLocaleString('en-US')} ${lang === 'ar' ? 'دج' : lang === 'fr' ? 'DA' : 'DZD'}`;

  const title =
    lang === 'ar'
      ? 'حاسبة التسعير التقديرية (السوق الجزائري)'
      : lang === 'fr'
        ? 'Estimateur de prix (Marché Algérien)'
        : 'Algerian Market Price Estimator';

  const ctaText =
    lang === 'ar'
      ? 'اطلب هذا العرض الآن'
      : lang === 'fr'
        ? 'Commander ce devis'
        : 'Request This Estimate';

  return (
    <div className="mx-auto mt-12 w-full max-w-[1000px] px-4 sm:px-8">
      <div className="rounded-[24px] border border-foreground/[0.08] bg-card/95 p-5 sm:p-8 shadow-[0_24px_60px_-36px_rgb(0_0_0/0.18)]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">{title}</h3>
          <span className="text-xl sm:text-2xl font-bold text-accent tabular-nums">{formattedTotal}</span>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2.5">
              {lang === 'ar' ? '1. اختر نوع المشروع' : lang === 'fr' ? '1. Type de projet' : '1. Project Type'}
            </p>
            <div className="grid gap-2">
              {BASE_OPTIONS.map((opt) => {
                const active = opt.id === selectedBase;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedBase(opt.id)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-start text-xs sm:text-sm transition-colors ${
                      active
                        ? 'border-accent bg-accent-soft text-foreground font-medium'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>{opt.label[lang]}</span>
                    <span className="font-mono text-[11px] opacity-80">{opt.range[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2.5">
              {lang === 'ar' ? '2. إضافات اختيارية' : lang === 'fr' ? '2. Options supplémentaires' : '2. Optional Add-ons'}
            </p>
            <div className="grid gap-2">
              {ADDONS.map((addon) => {
                const checked = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-start text-xs sm:text-sm transition-colors ${
                      checked
                        ? 'border-accent bg-accent-soft text-foreground font-medium'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span
                      className={`inline-flex size-4 shrink-0 items-center justify-center rounded border ${
                        checked ? 'border-accent bg-accent text-accent-foreground' : 'border-foreground/25'
                      }`}
                    >
                      {checked && <Check className="size-3" />}
                    </span>
                    <span>{addon.label[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">
            {lang === 'ar'
              ? 'السعر التقديري تقريبي وقابل للتخصيص حسب تفاصيل المشروع.'
              : lang === 'fr'
                ? 'Estimation indicative ajustable selon votre cahier des charges.'
                : 'Indicative estimate tailored to your exact project scope.'}
          </p>
          <button
            type="button"
            onClick={() => onSelectEstimate(`${baseObj.label[lang]} (${formattedTotal})`)}
            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-accent px-6 text-xs sm:text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            <span>{ctaText}</span>
            <ArrowUpRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
