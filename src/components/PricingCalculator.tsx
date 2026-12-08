import {
  Check,
  Coins,
  Copy,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Lang } from '../data/novawebData';
import { openPrintableQuotePdf, type QuoteLineItem } from '../utils/printQuotePdf';
import {
  ANIMATION_OPTIONS,
  AVAILABLE_LANGUAGES,
  COMPLEXITY_LEVELS,
  DELIVERY_INTEGRATIONS,
  DELIVERY_PRIORITIES,
  DESIGN_LEVELS,
  HOSTING_OPTIONS,
  MAINTENANCE_OPTIONS,
  PAGE_TIERS,
  PAYMENT_INTEGRATIONS,
  PRICING_CATEGORIES,
  PRICING_SERVICES,
  WEBSITE_FEATURES,
  type PricingCategoryId,
} from '../data/pricingEngineData';

export const PRICING_RATE_STORAGE_KEY = 'novaweb_dzd_usdt_rate_v1';

export interface ExchangeRateConfig {
  rate: number;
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
    // ignore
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
    // ignore
  }
  return next;
}

interface PricingCalculatorProps {
  lang: Lang;
  selectedPackage?: string;
  onSelectEstimate: (summary: string, detailedBreakdown?: string) => void;
}

type Currency = 'DA' | 'USDT';

export function PricingCalculator({ lang, selectedPackage, onSelectEstimate }: PricingCalculatorProps) {
  const [enabled, setEnabled] = useState<boolean>(false);
  const [step, setStep] = useState<number>(1);
  const [currency, setCurrency] = useState<Currency>('DA');
  const [rateConfig, setRateConfig] = useState<ExchangeRateConfig>(() => getStoredExchangeRate());

  // Step 1: Category & Service
  const [category, setCategory] = useState<PricingCategoryId>('websites');
  const [serviceId, setServiceId] = useState<string>('pro-biz');

  // Step 2: Pages & Languages
  const [pageTierId, setPageTierId] = useState<string>('2-5');
  const [selectedLangs, setSelectedLangs] = useState<string[]>(['ar']);
  const [proTranslation, setProTranslation] = useState<boolean>(false);

  // Step 3: Design & Animations
  const [designId, setDesignId] = useState<string>('basic-tpl');
  const [selectedAnims, setSelectedAnims] = useState<string[]>([]);

  // Step 4: Features & Integrations
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(['contact-form', 'whatsapp']);
  const [selectedDelivery, setSelectedDelivery] = useState<string[]>([]);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);

  // Step 5: Complexity, Priority & Recurring
  const [complexityId, setComplexityId] = useState<string>('basic');
  const [priorityId, setPriorityId] = useState<string>('standard');
  const [domainCom, setDomainCom] = useState<boolean>(false);
  const [hostingId, setHostingId] = useState<string>('none');
  const [maintenanceId, setMaintenanceId] = useState<string>('none');
  const [copied, setCopied] = useState(false);

  const [quoteRef] = useState(() => `NW-2026-${Math.floor(1000 + Math.random() * 9000)}`);

  useEffect(() => {
    const syncRate = () => setRateConfig(getStoredExchangeRate());
    window.addEventListener('novaweb-rate-updated', syncRate);
    window.addEventListener('storage', syncRate);
    return () => {
      window.removeEventListener('novaweb-rate-updated', syncRate);
      window.removeEventListener('storage', syncRate);
    };
  }, []);

  useEffect(() => {
    if (!selectedPackage) return;
    const match = PRICING_SERVICES.find(
      (s) =>
        selectedPackage.includes(s.label.ar) ||
        selectedPackage.includes(s.label.en) ||
        selectedPackage.includes(s.label.fr),
    );
    if (match) {
      setCategory(match.category);
      setServiceId(match.id);
    }
  }, [selectedPackage]);

  const categoryServices = useMemo(
    () => PRICING_SERVICES.filter((s) => s.category === category),
    [category],
  );

  const service = useMemo(
    () => PRICING_SERVICES.find((s) => s.id === serviceId) ?? categoryServices[0],
    [serviceId, categoryServices],
  );

  const calc = useMemo(() => {
    const base = service?.basePriceDzd ?? 0;
    const pageTier = PAGE_TIERS.find((p) => p.id === pageTierId) ?? PAGE_TIERS[1];
    const pagesCost = service?.isSinglePage ? 0 : pageTier.extraPages * 5000;

    const extraLangCount = Math.max(0, selectedLangs.length - 1);
    const langsCost = extraLangCount * 12000;
    const translationPerLang = pageTier.extraPages === 0 ? 8000 : 15000;
    const translationCost = proTranslation ? selectedLangs.length * translationPerLang : 0;

    const designCost = DESIGN_LEVELS.find((d) => d.id === designId)?.priceDzd ?? 0;
    const animCost = selectedAnims.reduce(
      (sum, id) => sum + (ANIMATION_OPTIONS.find((a) => a.id === id)?.priceDzd ?? 0),
      0,
    );
    const featuresCost = selectedFeatures.reduce(
      (sum, id) => sum + (WEBSITE_FEATURES.find((f) => f.id === id)?.priceDzd ?? 0),
      0,
    );
    const deliveryCost = selectedDelivery.reduce(
      (sum, id) => sum + (DELIVERY_INTEGRATIONS.find((d) => d.id === id)?.priceDzd ?? 0),
      0,
    );
    const paymentCost = selectedPayments.reduce(
      (sum, id) => sum + (PAYMENT_INTEGRATIONS.find((p) => p.id === id)?.priceDzd ?? 0),
      0,
    );

    const devSubtotal =
      base +
      pagesCost +
      langsCost +
      translationCost +
      designCost +
      animCost +
      featuresCost +
      deliveryCost +
      paymentCost;

    const complexityMult = COMPLEXITY_LEVELS.find((c) => c.id === complexityId)?.multiplier ?? 1;
    const afterComplexity = Math.round(devSubtotal * complexityMult);

    const priorityPct = DELIVERY_PRIORITIES.find((p) => p.id === priorityId)?.pct ?? 0;
    const finalOneTimeDzd = Math.round(afterComplexity * (1 + priorityPct));

    const hostingAnnual = HOSTING_OPTIONS.find((h) => h.id === hostingId)?.priceDzd ?? 0;
    const annualRecurringDzd = (domainCom ? 3000 : 0) + hostingAnnual;
    const monthlyRecurringDzd =
      MAINTENANCE_OPTIONS.find((m) => m.id === maintenanceId)?.priceDzd ?? 0;

    const baseDays = service?.estimatedDays ?? 10;
    const estDays = Math.max(
      1,
      Math.round(baseDays * (priorityPct === 0.3 ? 0.7 : priorityPct === 0.15 ? 0.85 : 1)),
    );

    return {
      devSubtotal,
      finalOneTimeDzd,
      annualRecurringDzd,
      monthlyRecurringDzd,
      estDays,
    };
  }, [
    service,
    pageTierId,
    selectedLangs,
    proTranslation,
    designId,
    selectedAnims,
    selectedFeatures,
    selectedDelivery,
    selectedPayments,
    complexityId,
    priorityId,
    domainCom,
    hostingId,
    maintenanceId,
  ]);

  const fmt = (dzd: number) => {
    if (currency === 'DA') {
      return `${dzd.toLocaleString('en-US')} ${lang === 'ar' ? 'دج' : 'DA'}`;
    }
    const usdt = Math.round(dzd / rateConfig.rate);
    return `${usdt.toLocaleString('en-US')} USDT`;
  };

  const toggleItem = (list: string[], setList: (v: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const resetAll = () => {
    setStep(1);
    setCategory('websites');
    setServiceId('pro-biz');
    setPageTierId('2-5');
    setSelectedLangs(['ar']);
    setProTranslation(false);
    setDesignId('basic-tpl');
    setSelectedAnims([]);
    setSelectedFeatures(['contact-form', 'whatsapp']);
    setSelectedDelivery([]);
    setSelectedPayments([]);
    setComplexityId('basic');
    setPriorityId('standard');
    setDomainCom(false);
    setHostingId('none');
    setMaintenanceId('none');
  };

  const buildSummaryText = () =>
    `${quoteRef} | ${service?.label[lang]} | ${selectedLangs.length} ${
      lang === 'ar' ? 'لغات' : 'Langs'
    } | ${fmt(calc.finalOneTimeDzd)}`;

  const buildDetailedBreakdown = () => {
    const lines: string[] = [
      `[${quoteRef}] ${service?.label[lang]} (${fmt(calc.finalOneTimeDzd)})`,
      `- الصفحات: ${PAGE_TIERS.find((p) => p.id === pageTierId)?.label[lang]}`,
      `- اللغات (${selectedLangs.length}): ${selectedLangs.join(', ')}${proTranslation ? ' + ترجمة احترافية' : ''}`,
      `- التصميم: ${DESIGN_LEVELS.find((d) => d.id === designId)?.label[lang]}`,
    ];
    if (selectedAnims.length) lines.push(`- الأنيميشن: ${selectedAnims.join(', ')}`);
    if (selectedFeatures.length) lines.push(`- الميزات: ${selectedFeatures.join(', ')}`);
    if (selectedDelivery.length) lines.push(`- التوصيل: ${selectedDelivery.join(', ')}`);
    if (selectedPayments.length) lines.push(`- الدفع: ${selectedPayments.join(', ')}`);
    if (calc.annualRecurringDzd > 0) lines.push(`- سنوياً (نطاق/استضافة): ${fmt(calc.annualRecurringDzd)}`);
    if (calc.monthlyRecurringDzd > 0) lines.push(`- شهرياً (صيانة): ${fmt(calc.monthlyRecurringDzd)}`);
    return lines.join('\n');
  };

  useEffect(() => {
    if (!enabled) return;
    onSelectEstimate(buildSummaryText(), buildDetailedBreakdown());
  }, [
    enabled,
    service,
    pageTierId,
    selectedLangs,
    proTranslation,
    designId,
    selectedAnims,
    selectedFeatures,
    selectedDelivery,
    selectedPayments,
    complexityId,
    priorityId,
    domainCom,
    hostingId,
    maintenanceId,
    currency,
    lang,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const steps = [
    { id: 1, label: { ar: '1. الخدمة', en: '1. Service', fr: '1. Service' } },
    { id: 2, label: { ar: '2. الصفحات واللغات', en: '2. Pages & Langs', fr: '2. Pages & Langues' } },
    { id: 3, label: { ar: '3. التصميم والحركة', en: '3. Design & Motion', fr: '3. Design & Anim' } },
    { id: 4, label: { ar: '4. الميزات والربط', en: '4. Features & APIs', fr: '4. Fonctions & API' } },
    { id: 5, label: { ar: '5. التعقيد والاستضافة', en: '5. Scope & Hosting', fr: '5. Portée & Héberg.' } },
  ];

  return (
    <div className="rounded-2xl border border-foreground/10 bg-card/95 p-4 sm:p-6 shadow-sm">
      {/* Top Bar: Toggle + Title + Currency Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setEnabled((prev) => !prev)}
            className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              enabled ? 'bg-accent' : 'bg-foreground/20'
            }`}
            aria-pressed={enabled}
            aria-label={lang === 'ar' ? 'تفعيل حاسبة التسعير' : 'Toggle pricing calculator'}
          >
            <span
              className={`size-5 rounded-full bg-white shadow transition-transform ${
                enabled
                  ? lang === 'ar'
                    ? '-translate-x-5'
                    : 'translate-x-5'
                  : 'translate-x-0'
              }`}
            />
          </button>
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-foreground">
              {lang === 'ar'
                ? 'حاسبة التسعير التقديرية (اختياري)'
                : lang === 'fr'
                  ? 'Calculateur de prix (Optionnel)'
                  : 'Price Calculator (Optional)'}
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {lang === 'ar'
                ? 'يمكنك تفعيلها لتقدير التكلفة أو إرسال طلبك مباشرة بدونها.'
                : lang === 'fr'
                  ? 'Activez-le pour estimer le coût ou envoyez directement.'
                  : 'Enable to estimate cost or submit your request directly.'}
            </p>
          </div>
        </div>

        {enabled && (
          <div className="inline-flex self-start items-center gap-1 rounded-xl border border-border bg-background p-1">
            <Coins className="ms-1.5 size-3.5 text-muted-foreground" />
            {(['DA', 'USDT'] as Currency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  currency === c ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {enabled && (
        <>

      {/* Stepper */}
      <div className="mt-4 flex flex-wrap gap-1.5 border-b border-border pb-4">
        {steps.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStep(s.id)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
              step === s.id
                ? 'bg-foreground text-background'
                : 'bg-muted/70 text-muted-foreground hover:text-foreground'
            }`}
          >
            {s.label[lang]}
          </button>
        ))}
      </div>

      {/* Step Content */}
      <div className="mt-5">
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {PRICING_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    const first = PRICING_SERVICES.find((s) => s.category === cat.id);
                    if (first) setServiceId(first.id);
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

            <div className="grid gap-2 sm:grid-cols-2">
              {categoryServices.map((srv) => {
                const active = srv.id === service?.id;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => setServiceId(srv.id)}
                    className={`flex flex-col justify-between gap-1 rounded-xl border p-3 text-start transition-colors ${
                      active
                        ? 'border-accent bg-accent-soft text-foreground'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">{srv.label[lang]}</span>
                      <span className="shrink-0 font-mono text-[11px] font-bold text-accent">
                        {srv.isCustomQuote ? (lang === 'ar' ? 'حسب العرض' : 'Quote') : fmt(srv.basePriceDzd)}
                      </span>
                    </div>
                    <span className="text-[11px] opacity-80">{srv.description[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            {!service?.isSinglePage && (
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  {lang === 'ar' ? 'عدد الصفحات (أول 5 صفحات مشمولة)' : 'Number of Pages (First 5 included)'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PAGE_TIERS.map((pt) => (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setPageTierId(pt.id)}
                      className={`rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                        pageTierId === pt.id
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      {pt.label[lang]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                {lang === 'ar'
                  ? 'اختر اللغات (اللغة الأولى مشمولة، كل لغة إضافية +12,000 دج)'
                  : 'Select Languages (1st included, each extra +12,000 DA)'}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {AVAILABLE_LANGUAGES.map((l) => {
                  const checked = selectedLangs.includes(l.id);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        if (checked && selectedLangs.length === 1) return;
                        toggleItem(selectedLangs, setSelectedLangs, l.id);
                      }}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${
                        checked
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      <span
                        className={`inline-flex size-4 items-center justify-center rounded border ${
                          checked ? 'border-accent bg-accent text-accent-foreground' : 'border-foreground/25'
                        }`}
                      >
                        {checked && <Check className="size-3" />}
                      </span>
                      <span>{l.label[lang]}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setProTranslation((p) => !p)}
                className={`mt-3 flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                  proTranslation
                    ? 'border-accent bg-accent-soft text-foreground font-medium'
                    : 'border-border bg-background text-muted-foreground'
                }`}
              >
                <span>
                  {lang === 'ar'
                    ? 'ترجمة احترافية للمحتوى (بدل توفيرها من العميل)'
                    : 'Professional Content Translation'}
                </span>
                <span className="font-mono text-[11px]">
                  {proTranslation ? (lang === 'ar' ? 'مفعّل' : 'Enabled') : lang === 'ar' ? 'اختياري' : 'Optional'}
                </span>
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                {lang === 'ar' ? 'مستوى التصميم (اختيار واحد)' : 'Design Complexity (Single choice)'}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {DESIGN_LEVELS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDesignId(d.id)}
                    className={`rounded-xl border px-3 py-2.5 text-start text-xs transition-colors ${
                      designId === d.id
                        ? 'border-accent bg-accent-soft text-foreground font-medium'
                        : 'border-border bg-background text-muted-foreground'
                    }`}
                  >
                    {d.label[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                {lang === 'ar' ? 'الأنيميشن والتأثيرات البصرية' : 'Animations & Visual Effects'}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {ANIMATION_OPTIONS.map((a) => {
                  const checked = selectedAnims.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleItem(selectedAnims, setSelectedAnims, a.id)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition-colors ${
                        checked
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      <span>{a.label[lang]}</span>
                      <span className="font-mono text-[11px]">+{fmt(a.priceDzd)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                {lang === 'ar' ? 'ميزات الموقع والنظام' : 'Website & System Features'}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {WEBSITE_FEATURES.map((f) => {
                  const checked = selectedFeatures.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => toggleItem(selectedFeatures, setSelectedFeatures, f.id)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition-colors ${
                        checked
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      <span>{f.label[lang]}</span>
                      <span className="font-mono text-[11px]">+{fmt(f.priceDzd)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                {lang === 'ar' ? 'ربط شركات التوصيل الجزائرية' : 'Algerian Delivery Integrations'}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {DELIVERY_INTEGRATIONS.map((d) => {
                  const checked = selectedDelivery.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => toggleItem(selectedDelivery, setSelectedDelivery, d.id)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition-colors ${
                        checked
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      <span>{d.label[lang]}</span>
                      <span className="font-mono text-[11px]">+{fmt(d.priceDzd)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                {lang === 'ar' ? 'بوابات الدفع الإلكتروني (الدفع عند الاستلام مشمول)' : 'Payment Gateways (COD Included)'}
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {PAYMENT_INTEGRATIONS.map((p) => {
                  const checked = selectedPayments.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleItem(selectedPayments, setSelectedPayments, p.id)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition-colors ${
                        checked
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      <span>{p.label[lang]}</span>
                      <span className="font-mono text-[11px]">+{fmt(p.priceDzd)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  {lang === 'ar' ? 'مستوى التعقيد' : 'Complexity Multiplier'}
                </p>
                <div className="grid gap-1.5">
                  {COMPLEXITY_LEVELS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setComplexityId(c.id)}
                      className={`rounded-xl border px-3 py-2 text-start text-xs transition-colors ${
                        complexityId === c.id
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      {c.label[lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  {lang === 'ar' ? 'أولوية التسليم' : 'Delivery Priority'}
                </p>
                <div className="grid gap-1.5">
                  {DELIVERY_PRIORITIES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPriorityId(p.id)}
                      className={`rounded-xl border px-3 py-2 text-start text-xs transition-colors ${
                        priorityId === p.id
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      {p.label[lang]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 border-t border-border pt-4">
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  {lang === 'ar' ? 'الاستضافة والنطاق (تكلفة سنوية)' : 'Hosting & Domain (Annual)'}
                </p>
                <button
                  type="button"
                  onClick={() => setDomainCom((d) => !d)}
                  className={`mb-2 flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                    domainCom ? 'border-accent bg-accent-soft text-foreground font-medium' : 'border-border bg-background text-muted-foreground'
                  }`}
                >
                  <span>{lang === 'ar' ? 'نطاق .com سنوي' : '.com Domain / year'}</span>
                  <span className="font-mono text-[11px]">+{fmt(3000)}</span>
                </button>
                <div className="grid gap-1.5">
                  {HOSTING_OPTIONS.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setHostingId(h.id)}
                      className={`rounded-xl border px-3 py-2 text-start text-xs ${
                        hostingId === h.id
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      {h.label[lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  {lang === 'ar' ? 'الصيانة والدعم (تكلفة شهرية)' : 'Maintenance (Monthly)'}
                </p>
                <div className="grid gap-1.5">
                  {MAINTENANCE_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMaintenanceId(m.id)}
                      className={`rounded-xl border px-3 py-2 text-start text-xs ${
                        maintenanceId === m.id
                          ? 'border-accent bg-accent-soft text-foreground font-medium'
                          : 'border-border bg-background text-muted-foreground'
                      }`}
                    >
                      {m.label[lang]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Quotation Summary Footer */}
      <div className="mt-6 rounded-2xl border border-accent/25 bg-accent-soft/40 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-muted-foreground">
              {lang === 'ar'
                ? `التقدير النهائي للتطوير (المدة: ~${calc.estDays} يوم)`
                : `Final Development Estimate (~${calc.estDays} days)`}
            </p>
            <p className="text-2xl font-bold text-accent tabular-nums">
              {service?.isCustomQuote ? (lang === 'ar' ? 'حسب العرض' : 'By Quote') : fmt(calc.finalOneTimeDzd)}
            </p>
            {(calc.annualRecurringDzd > 0 || calc.monthlyRecurringDzd > 0) && (
              <p className="mt-1 text-[11px] text-muted-foreground">
                {calc.annualRecurringDzd > 0 && `${lang === 'ar' ? 'سنوياً:' : 'Annual:'} ${fmt(calc.annualRecurringDzd)} `}
                {calc.monthlyRecurringDzd > 0 && `• ${lang === 'ar' ? 'شهرياً:' : 'Monthly:'} ${fmt(calc.monthlyRecurringDzd)}`}
              </p>
            )}
            {currency === 'USDT' && (
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {lang === 'ar'
                  ? 'المبلغ بـ USDT تقديري وليس سعر صرف مضمون.'
                  : 'USDT amount is an indicative equivalent only.'}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={resetAll}
              title={lang === 'ar' ? 'إعادة تعيين' : 'Reset'}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-4" />
            </button>
            <button
              type="button"
              onClick={handleCopy}
              title={lang === 'ar' ? 'نسخ العرض' : 'Copy Quote'}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground hover:text-foreground"
            >
              {copied ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                const items: QuoteLineItem[] = [
                  {
                    title: service?.label[lang] ?? 'Project',
                    details: service?.description[lang] ?? '',
                    priceLabel: fmt(service?.basePriceDzd ?? 0),
                  },
                ];
                const pt = PAGE_TIERS.find((p) => p.id === pageTierId);
                if (pt && pt.extraPages > 0 && !service?.isSinglePage) {
                  items.push({
                    title: 'صفحات إضافية',
                    details: pt.label[lang],
                    priceLabel: fmt(pt.extraPages * 5000),
                  });
                }
                if (selectedLangs.length > 1) {
                  items.push({
                    title: 'دعم تعدد اللغات',
                    details: selectedLangs.join(', '),
                    priceLabel: fmt((selectedLangs.length - 1) * 12000),
                  });
                }
                const dl = DESIGN_LEVELS.find((d) => d.id === designId);
                if (dl && dl.priceDzd > 0) {
                  items.push({
                    title: 'ترقية التصميم',
                    details: dl.label[lang],
                    priceLabel: fmt(dl.priceDzd),
                  });
                }
                const half = Math.round(calc.finalOneTimeDzd / 2);
                openPrintableQuotePdf({
                  reference: quoteRef,
                  date: new Date().toLocaleDateString('fr-FR'),
                  clientName: 'عميل Novaweb',
                  projectName: service?.label[lang] ?? 'مشروع رقمي',
                  projectType: service?.label[lang] ?? '',
                  items,
                  totalLabel: fmt(calc.finalOneTimeDzd),
                  depositLabel: fmt(half),
                  balanceLabel: fmt(calc.finalOneTimeDzd - half),
                });
              }}
              title={lang === 'ar' ? 'تحميل فاتورة PDF' : 'Download Quote PDF'}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground hover:text-foreground"
            >
              <Printer className="size-4" />
            </button>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
