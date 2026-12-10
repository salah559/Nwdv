import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileDown,
  RotateCcw,
  Settings2,
  X
} from 'lucide-react';
import {
  ANIMATION_OPTIONS,
  COMPLEXITY_MULTIPLIERS,
  DEFAULT_DZD_PER_USDT,
  DELIVERY_API_OPTIONS,
  DELIVERY_PRIORITIES,
  DESIGN_LEVELS,
  DOMAIN_COM_ANNUAL_DZD,
  EXTRA_LANGUAGE_PRICE_DZD,
  EXTRA_PAGE_PRICE_DZD,
  FEATURE_OPTIONS,
  HOSTING_OPTIONS,
  INCLUDED_PAGES,
  LANGUAGES_LIST,
  MAINTENANCE_OPTIONS,
  PAYMENT_OPTIONS,
  QUOTE_SYNC_STORAGE_KEY,
  RATE_STORAGE_KEY,
  SERVICE_CATEGORIES,
  SERVICE_OPTIONS,
  TRANSLATION_RATE_6_PLUS_PAGES_DZD,
  TRANSLATION_RATE_UP_TO_5_PAGES_DZD,
  buildSyncedFormPayload,
  calculateQuote,
  formatAmount,
  getInitialPricingState,
  pickText
} from './catalog';
import { ENGINE_STRINGS, str } from './translations';
import { exportOnePagePdfQuote } from './pdfQuote';
import type { CategoryId, CurrencyCode, LangCode, PricingState } from './types';

export interface SmartPricingEngineProps {
  mode?: 'standalone' | 'embedded';
  lang: LangCode;
  initialTypeSlug?: string | null;
  clientDetails?: {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
  };
  onSyncForm?: (
    synced: ReturnType<typeof buildSyncedFormPayload>,
    state: PricingState
  ) => void;
}

function readStoredRate(): number {
  try {
    const raw = localStorage.getItem(RATE_STORAGE_KEY);
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 50 && num <= 2000) return num;
  } catch {
    // ignore storage failures
  }
  return DEFAULT_DZD_PER_USDT;
}

function readInitialDraft(initialTypeSlug?: string | null): PricingState {
  try {
    const raw = sessionStorage.getItem(QUOTE_SYNC_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && typeof parsed.serviceId === 'string') {
        return { ...getInitialPricingState(initialTypeSlug), ...parsed };
      }
    }
  } catch {
    // ignore invalid draft
  }
  return getInitialPricingState(initialTypeSlug);
}

export const SmartPricingEngine: React.FC<SmartPricingEngineProps> = ({
  mode = 'standalone',
  lang,
  initialTypeSlug,
  clientDetails,
  onSyncForm
}) => {
  const [step, setStep] = useState<number>(0);
  const [state, setState] = useState<PricingState>(() => readInitialDraft(initialTypeSlug));
  const [currency, setCurrency] = useState<CurrencyCode>('DZD');
  const [dzdPerUsdt, setDzdPerUsdt] = useState<number>(readStoredRate);
  const [rateModalOpen, setRateModalOpen] = useState<boolean>(() => {
    try {
      return new URLSearchParams(window.location.search).get('admin') === '1';
    } catch {
      return false;
    }
  });
  const [rateDraft, setRateDraft] = useState<string>(() => String(readStoredRate()));
  const [copied, setCopied] = useState<boolean>(false);
  const [pdfBusy, setPdfBusy] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<string>('');

  const isRtl = lang === 'ar';
  const quote = useMemo(() => calculateQuote(state), [state]);
  const syncedPayload = useMemo(
    () => buildSyncedFormPayload(state, quote, lang, currency, dzdPerUsdt),
    [state, quote, lang, currency, dzdPerUsdt]
  );

  // Persist non-PII scope draft and sync parent project form automatically
  useEffect(() => {
    try {
      sessionStorage.setItem(QUOTE_SYNC_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    if (onSyncForm) {
      onSyncForm(syncedPayload, state);
    }
  }, [state, syncedPayload, onSyncForm]);

  const categoryServices = useMemo(
    () => SERVICE_OPTIONS.filter((s) => s.categoryId === state.categoryId),
    [state.categoryId]
  );

  const fmt = (dzd: number | null) => formatAmount(dzd, currency, lang, dzdPerUsdt);

  const handleCategoryChange = (catId: CategoryId) => {
    const firstSvc = SERVICE_OPTIONS.find((s) => s.categoryId === catId);
    setState((prev) => ({
      ...prev,
      categoryId: catId,
      serviceId: firstSvc ? firstSvc.id : prev.serviceId
    }));
  };

  const toggleArrayItem = (
    field: 'languages' | 'animations' | 'features' | 'deliveryApis' | 'payments',
    id: string,
    minOne = false
  ) => {
    setState((prev) => {
      const list = prev[field];
      const exists = list.includes(id);
      if (exists && minOne && list.length <= 1) return prev;
      const next = exists ? list.filter((x) => x !== id) : [...list, id];
      return { ...prev, [field]: next };
    });
  };

  const handleReset = () => {
    const fresh = getInitialPricingState(initialTypeSlug);
    setState(fresh);
    setStep(0);
    setPdfError('');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(syncedPayload.messageBlock);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleExportPdf = async () => {
    setPdfError('');
    setPdfBusy(true);
    try {
      await exportOnePagePdfQuote({
        state,
        quote,
        lang,
        currency,
        dzdPerUsdt,
        clientName: clientDetails?.name,
        clientEmail: clientDetails?.email,
        clientPhone: clientDetails?.phone,
        companyName: clientDetails?.company
      });
    } catch {
      setPdfError(
        isRtl
          ? 'تعذر إنشاء ملف PDF حاليًا.'
          : lang === 'fr'
          ? 'Impossible de générer le PDF.'
          : 'Could not generate PDF file.'
      );
    } finally {
      setPdfBusy(false);
    }
  };

  const handleSaveRate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(rateDraft);
    if (!Number.isFinite(parsed) || parsed < 50 || parsed > 2000) return;
    const rounded = Math.round(parsed * 100) / 100;
    setDzdPerUsdt(rounded);
    try {
      localStorage.setItem(RATE_STORAGE_KEY, String(rounded));
    } catch {
      // ignore
    }
    setRateModalOpen(false);
  };

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="text-[#1A2A3A] dark:text-[#E8F1FA] antialiased"
      data-testid="smart-pricing-engine"
    >
      {/* Top Toolbar: Currency Switcher + Exchange Rate Config */}
      <div className="mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border border-[#D9EAF5] dark:border-[#243B52] bg-[#F5FAFE] dark:bg-[#112233] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC]">
            {str(ENGINE_STRINGS.currencyLabel, lang)}
          </span>
          <div
            role="group"
            aria-label={str(ENGINE_STRINGS.currencyLabel, lang)}
            className="inline-flex border border-[#B9D7EC] dark:border-[#2F4E6C] bg-white dark:bg-[#0D1A26] p-0.5"
          >
            <button
              type="button"
              onClick={() => setCurrency('DZD')}
              aria-pressed={currency === 'DZD'}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                currency === 'DZD'
                  ? 'bg-[#1D7AC9] text-white'
                  : 'text-[#1A2A3A] dark:text-[#C5D8EB] hover:bg-[#EBF6FD] dark:hover:bg-[#162C42]'
              }`}
            >
              DA (دج)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USDT')}
              aria-pressed={currency === 'USDT'}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                currency === 'USDT'
                  ? 'bg-[#1D7AC9] text-white'
                  : 'text-[#1A2A3A] dark:text-[#C5D8EB] hover:bg-[#EBF6FD] dark:hover:bg-[#162C42]'
              }`}
            >
              USDT
            </button>
          </div>
          {currency === 'USDT' && (
            <span className="text-xs text-[#5A6A7A] dark:text-[#9BB5CC]">
              {str(ENGINE_STRINGS.usdtDisclaimer, lang, { rate: dzdPerUsdt })}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setRateDraft(String(dzdPerUsdt));
            setRateModalOpen((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 border border-[#B9D7EC] dark:border-[#2F4E6C] bg-white dark:bg-[#0D1A26] px-3 py-1.5 text-xs font-semibold text-[#1A2A3A] dark:text-[#E8F1FA] hover:border-[#1D7AC9] transition-colors whitespace-nowrap shrink-0"
        >
          <Settings2 className="h-3.5 w-3.5 text-[#1D7AC9]" aria-hidden="true" />
          <span>
            {str(ENGINE_STRINGS.adminRateBtn, lang)}: 1 USDT = {dzdPerUsdt} DA
          </span>
        </button>
      </div>

      {/* Configurable Admin DZD / USDT Rate Panel */}
      {rateModalOpen && (
        <form
          onSubmit={handleSaveRate}
          className="mb-6 border border-[#1D7AC9] bg-white dark:bg-[#0F1F2E] p-4 flex flex-wrap items-end justify-between gap-4"
        >
          <div className="min-w-[240px] flex-1">
            <div className="text-sm font-semibold text-[#1A2A3A] dark:text-white">
              {str(ENGINE_STRINGS.adminRateTitle, lang)}
            </div>
            <p className="text-xs text-[#5A6A7A] dark:text-[#9BB5CC] mt-1">
              {str(ENGINE_STRINGS.adminRateHint, lang)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="nw-dzd-usdt-rate" className="sr-only">
              DZD per 1 USDT
            </label>
            <input
              id="nw-dzd-usdt-rate"
              type="number"
              min={50}
              max={2000}
              step="1"
              value={rateDraft}
              onChange={(e) => setRateDraft(e.target.value)}
              className="w-28 border border-[#B9D7EC] dark:border-[#2F4E6C] bg-[#F5FAFE] dark:bg-[#0B1722] px-3 py-1.5 text-sm font-semibold nw-tabular"
            />
            <span className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC]">DA</span>
            <button
              type="submit"
              className="bg-[#1D7AC9] hover:bg-[#155FA0] text-white px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {str(ENGINE_STRINGS.saveRate, lang)}
            </button>
            <button
              type="button"
              onClick={() => setRateModalOpen(false)}
              aria-label="Close"
              className="p-1.5 text-[#5A6A7A] hover:text-[#1A2A3A] dark:text-[#9BB5CC] dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {/* 5-Step Progress Stepper */}
      <nav aria-label="Pricing steps" className="mb-6">
        <ol className="grid grid-cols-2 sm:grid-cols-5 border border-[#D9EAF5] dark:border-[#243B52] bg-white dark:bg-[#0F1F2E]">
          {ENGINE_STRINGS.steps.map((st, idx) => {
            const active = step === idx;
            const done = idx < step;
            return (
              <li
                key={idx}
                className={`border-b sm:border-b-0 sm:border-e last:border-e-0 border-[#D9EAF5] dark:border-[#243B52] ${
                  idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-current={active ? 'step' : undefined}
                  className={`w-full px-3 py-3 text-start transition-colors flex items-center gap-2.5 ${
                    active
                      ? 'bg-[#1D7AC9] text-white'
                      : done
                      ? 'bg-[#EBF6FD] dark:bg-[#162C42] text-[#1A2A3A] dark:text-[#E8F1FA]'
                      : 'text-[#5A6A7A] dark:text-[#9BB5CC] hover:bg-[#F5FAFE] dark:hover:bg-[#132638]'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center text-xs font-bold border ${
                      active
                        ? 'border-white/50 bg-white/15 text-white'
                        : done
                        ? 'border-[#1D7AC9] text-[#1D7AC9] dark:text-[#82CAFA]'
                        : 'border-[#B9D7EC] dark:border-[#2F4E6C]'
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                  </span>
                  <span className="text-xs font-semibold truncate">{str(st, lang)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main Responsive 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] gap-6 items-start">
        {/* Left: Active Wizard Step Content */}
        <div className="border border-[#D9EAF5] dark:border-[#243B52] bg-white dark:bg-[#0F1F2E] p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4 border-b border-[#D9EAF5] dark:border-[#243B52] pb-4 mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#1A2A3A] dark:text-white">
              {str(ENGINE_STRINGS.stepTitles[step], lang)}
            </h2>
            <span className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] nw-tabular whitespace-nowrap shrink-0">
              {step + 1} / 5
            </span>
          </div>

          {/* STEP 1: Category & Base Service */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-3">
                  {isRtl ? 'اختر تصنيف المشروع' : lang === 'fr' ? 'Catégorie du projet' : 'Select project category'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SERVICE_CATEGORIES.map((cat) => {
                    const selected = cat.id === state.categoryId;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCategoryChange(cat.id)}
                        aria-pressed={selected}
                        className={`border px-3 py-2.5 text-start transition-colors ${
                          selected
                            ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A] text-[#1A2A3A] dark:text-white'
                            : 'border-[#D9EAF5] dark:border-[#243B52] hover:border-[#82CAFA] text-[#5A6A7A] dark:text-[#A9C0D6]'
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-semibold leading-snug">
                          {pickText(cat.label, lang)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-3">
                  {isRtl ? 'اختر نوع الخدمة' : lang === 'fr' ? 'Choisissez la formule de base' : 'Choose base service'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {categoryServices.map((svc) => {
                    const selected = svc.id === state.serviceId;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setState((prev) => ({ ...prev, serviceId: svc.id }))}
                        aria-pressed={selected}
                        className={`border p-4 text-start transition-colors flex flex-col justify-between gap-2 ${
                          selected
                            ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A]'
                            : 'border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722] hover:border-[#82CAFA]'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm font-bold text-[#1A2A3A] dark:text-white">
                              {pickText(svc.label, lang)}
                            </span>
                            <span className="text-xs font-bold text-[#1D7AC9] dark:text-[#82CAFA] nw-tabular whitespace-nowrap shrink-0">
                              {fmt(svc.basePriceDzd)}
                            </span>
                          </div>
                          <p className="text-xs text-[#5A6A7A] dark:text-[#9BB5CC] mt-1.5 leading-relaxed">
                            {pickText(svc.description, lang)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Pages & Multilingual System */}
          {step === 1 && (
            <div className="space-y-6">
              {quote.category.supportsPages ? (
                <div className="border border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div>
                      <div className="text-sm font-bold text-[#1A2A3A] dark:text-white">
                        {isRtl
                          ? 'عدد الصفحات أو الشاشات'
                          : lang === 'fr'
                          ? 'Nombre de pages ou écrans'
                          : 'Number of pages or screens'}
                      </div>
                      <p className="text-xs text-[#5A6A7A] dark:text-[#9BB5CC] mt-0.5">
                        {isRtl
                          ? `أول ${INCLUDED_PAGES} صفحات مشمولة مجانًا · كل صفحة إضافية +${EXTRA_PAGE_PRICE_DZD.toLocaleString('en-US')} دج`
                          : lang === 'fr'
                          ? `${INCLUDED_PAGES} premières pages incluses · +${EXTRA_PAGE_PRICE_DZD.toLocaleString('en-US')} DA par page supplémentaire`
                          : `First ${INCLUDED_PAGES} pages included · +${EXTRA_PAGE_PRICE_DZD.toLocaleString('en-US')} DA per extra page`}
                      </p>
                    </div>
                    <div className="inline-flex items-center border border-[#B9D7EC] dark:border-[#2F4E6C] bg-white dark:bg-[#0F1F2E]">
                      <button
                        type="button"
                        onClick={() =>
                          setState((p) => ({ ...p, pagesCount: Math.max(1, p.pagesCount - 1) }))
                        }
                        aria-label="Decrease pages"
                        className="px-3 py-1.5 text-sm font-bold hover:bg-[#EBF6FD] dark:hover:bg-[#17324A]"
                      >
                        -
                      </button>
                      <span className="px-4 py-1.5 text-sm font-bold nw-tabular">
                        {state.pagesCount}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setState((p) => ({ ...p, pagesCount: Math.min(50, p.pagesCount + 1) }))
                        }
                        aria-label="Increase pages"
                        className="px-3 py-1.5 text-sm font-bold hover:bg-[#EBF6FD] dark:hover:bg-[#17324A]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={40}
                    value={Math.min(40, state.pagesCount)}
                    onChange={(e) =>
                      setState((p) => ({ ...p, pagesCount: Number(e.target.value) }))
                    }
                    aria-label="Pages count"
                    className="w-full accent-[#1D7AC9]"
                  />
                  <div className="flex flex-wrap gap-2 mt-3">
                    {[5, 10, 15, 25].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setState((p) => ({ ...p, pagesCount: preset }))}
                        className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                          state.pagesCount === preset
                            ? 'border-[#1D7AC9] bg-[#1D7AC9] text-white'
                            : 'border-[#D9EAF5] dark:border-[#243B52] text-[#5A6A7A] dark:text-[#9BB5CC]'
                        }`}
                      >
                        {preset <= INCLUDED_PAGES
                          ? `1–${INCLUDED_PAGES} (${isRtl ? 'مشمول' : lang === 'fr' ? 'Inclus' : 'Included'})`
                          : `${preset} ${isRtl ? 'صفحة' : 'pages'}`}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="border border-[#D9EAF5] dark:border-[#243B52] bg-[#F5FAFE] dark:bg-[#112233] p-4 text-xs text-[#5A6A7A] dark:text-[#9BB5CC]">
                  {isRtl
                    ? 'هذا التصنيف يُسعّر وفق نطاق المخرجات ولا يعتمد على عدد الصفحات.'
                    : lang === 'fr'
                    ? 'Cette catégorie est forfaitaire et ne dépend pas du nombre de pages.'
                    : 'This category is deliverable-based rather than page-count based.'}
                </div>
              )}

              {/* Languages Selection */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <div className="text-sm font-bold text-[#1A2A3A] dark:text-white">
                      {isRtl ? 'لغات المنصة' : lang === 'fr' ? 'Langues du projet' : 'Project Languages'}
                    </div>
                    <p className="text-xs text-[#5A6A7A] dark:text-[#9BB5CC] mt-0.5">
                      {isRtl
                        ? `اللغة الأولى مشمولة · كل لغة إضافية +${EXTRA_LANGUAGE_PRICE_DZD.toLocaleString('en-US')} دج`
                        : lang === 'fr'
                        ? `1ère langue incluse · Chaque langue supplémentaire +${EXTRA_LANGUAGE_PRICE_DZD.toLocaleString('en-US')} DA`
                        : `1st language included · Each extra language +${EXTRA_LANGUAGE_PRICE_DZD.toLocaleString('en-US')} DA`}
                    </p>
                  </div>
                  {quote.autoRtl && (
                    <span className="text-xs font-semibold text-[#1D7AC9] dark:text-[#82CAFA]">
                      {isRtl ? 'توجيه RTL مفعّل تلقائيًا' : lang === 'fr' ? 'Support Auto-RTL inclus' : 'Auto-RTL support active'}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LANGUAGES_LIST.map((lItem) => {
                    const checked = state.languages.includes(lItem.id);
                    return (
                      <label
                        key={lItem.id}
                        className={`flex items-center justify-between gap-3 border p-3.5 cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A]'
                            : 'border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayItem('languages', lItem.id, true)}
                            className="h-4 w-4 accent-[#1D7AC9]"
                          />
                          {pickText(lItem.label, lang)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Optional Professional Translation */}
              <label
                className={`flex items-start justify-between gap-4 border p-4 cursor-pointer transition-colors ${
                  state.professionalTranslation
                    ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A]'
                    : 'border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722]'
                }`}
              >
                <span className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={state.professionalTranslation}
                    onChange={(e) =>
                      setState((p) => ({ ...p, professionalTranslation: e.target.checked }))
                    }
                    className="mt-1 h-4 w-4 accent-[#1D7AC9]"
                  />
                  <span>
                    <span className="block text-sm font-bold text-[#1A2A3A] dark:text-white">
                      {isRtl
                        ? 'ترجمة احترافية متخصصة للمحتوى'
                        : lang === 'fr'
                        ? 'Traduction professionnelle du contenu'
                        : 'Optional Professional Translation'}
                    </span>
                    <span className="block text-xs text-[#5A6A7A] dark:text-[#9BB5CC] mt-1">
                      {isRtl
                        ? `${TRANSLATION_RATE_UP_TO_5_PAGES_DZD.toLocaleString('en-US')} دج / لغة (1–5 صفحات) أو ${TRANSLATION_RATE_6_PLUS_PAGES_DZD.toLocaleString('en-US')} دج / لغة (6+ صفحات)`
                        : lang === 'fr'
                        ? `${TRANSLATION_RATE_UP_TO_5_PAGES_DZD.toLocaleString('en-US')} DA/lang (1–5 pages) ou ${TRANSLATION_RATE_6_PLUS_PAGES_DZD.toLocaleString('en-US')} DA/lang (6+ pages)`
                        : `${TRANSLATION_RATE_UP_TO_5_PAGES_DZD.toLocaleString('en-US')} DA/lang (1–5 pages) or ${TRANSLATION_RATE_6_PLUS_PAGES_DZD.toLocaleString('en-US')} DA/lang (6+ pages)`}
                    </span>
                  </span>
                </span>
                <span className="text-xs font-bold text-[#1D7AC9] dark:text-[#82CAFA] nw-tabular whitespace-nowrap shrink-0">
                  {fmt(quote.translationTierRateDzd * state.languages.length)}
                </span>
              </label>
            </div>
          )}

          {/* STEP 3: Design Complexity & Animations */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-3">
                  {isRtl
                    ? 'اختر مستوى التصميم (اختيار واحد)'
                    : lang === 'fr'
                    ? 'Niveau de design (choix unique)'
                    : 'Design complexity tier (choose one)'}
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  {DESIGN_LEVELS.map((lvl) => {
                    const selected = lvl.id === state.designLevelId;
                    return (
                      <label
                        key={lvl.id}
                        className={`flex items-start justify-between gap-4 border p-4 cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A]'
                            : 'border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722]'
                        }`}
                      >
                        <span className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="nw-design-level"
                            checked={selected}
                            onChange={() =>
                              setState((p) => ({ ...p, designLevelId: lvl.id }))
                            }
                            className="mt-1 h-4 w-4 accent-[#1D7AC9]"
                          />
                          <span>
                            <span className="block text-sm font-bold text-[#1A2A3A] dark:text-white">
                              {pickText(lvl.label, lang)}
                            </span>
                            <span className="block text-xs text-[#5A6A7A] dark:text-[#9BB5CC] mt-0.5">
                              {pickText(lvl.description, lang)}
                            </span>
                          </span>
                        </span>
                        <span className="text-xs font-bold text-[#1D7AC9] dark:text-[#82CAFA] nw-tabular whitespace-nowrap shrink-0">
                          {lvl.priceDzd === 0
                            ? isRtl
                              ? 'مشمول'
                              : lang === 'fr'
                              ? 'Inclus'
                              : 'Included'
                            : `+${fmt(lvl.priceDzd)}`}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-3">
                  {isRtl
                    ? 'الحركات والمؤثرات التفاعلية (اختيار متعدد)'
                    : lang === 'fr'
                    ? 'Animations & micro-interactions (multi-sélection)'
                    : 'Animations & motion effects (multi-select)'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ANIMATION_OPTIONS.map((anim) => {
                    const checked = state.animations.includes(anim.id);
                    return (
                      <label
                        key={anim.id}
                        className={`flex items-center justify-between gap-2 border p-3.5 cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A]'
                            : 'border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayItem('animations', anim.id)}
                            className="h-4 w-4 accent-[#1D7AC9]"
                          />
                          {pickText(anim.label, lang)}
                        </span>
                        <span className="text-xs font-bold text-[#1D7AC9] dark:text-[#82CAFA] nw-tabular whitespace-nowrap shrink-0">
                          +{fmt(anim.priceDzd)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Features, Algerian Delivery APIs & Payments */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-3">
                  {isRtl ? 'الميزات الوظيفية الأساسية' : lang === 'fr' ? 'Fonctionnalités métiers' : 'Core platform features'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {FEATURE_OPTIONS.map((feat) => {
                    const checked = state.features.includes(feat.id);
                    return (
                      <label
                        key={feat.id}
                        className={`flex items-center justify-between gap-2 border p-3.5 cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A]'
                            : 'border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayItem('features', feat.id)}
                            className="h-4 w-4 accent-[#1D7AC9]"
                          />
                          {pickText(feat.label, lang)}
                        </span>
                        <span className="text-xs font-bold text-[#1D7AC9] dark:text-[#82CAFA] nw-tabular whitespace-nowrap shrink-0">
                          +{fmt(feat.priceDzd)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-3">
                  {isRtl
                    ? 'شركات التوصيل الجزائرية (20,000 دج لكل ربط API)'
                    : lang === 'fr'
                    ? 'APIs de livraison Algérie (20 000 DA chacune)'
                    : 'Algerian Delivery APIs (20,000 DA each)'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {DELIVERY_API_OPTIONS.map((api) => {
                    const checked = state.deliveryApis.includes(api.id);
                    return (
                      <label
                        key={api.id}
                        className={`flex items-center justify-between gap-2 border p-3.5 cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A]'
                            : 'border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayItem('deliveryApis', api.id)}
                            className="h-4 w-4 accent-[#1D7AC9]"
                          />
                          {pickText(api.label, lang)}
                        </span>
                        <span className="text-xs font-bold text-[#1D7AC9] dark:text-[#82CAFA] nw-tabular whitespace-nowrap shrink-0">
                          +{fmt(api.priceDzd)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-3">
                  {isRtl
                    ? 'وسائل الدفع (COD مشمول مجانًا)'
                    : lang === 'fr'
                    ? 'Méthodes de paiement (COD inclus)'
                    : 'Payment integrations (COD included)'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PAYMENT_OPTIONS.map((pay) => {
                    const checked = pay.included || state.payments.includes(pay.id);
                    return (
                      <label
                        key={pay.id}
                        className={`flex items-center justify-between gap-2 border p-3.5 transition-colors ${
                          pay.included ? 'cursor-default' : 'cursor-pointer'
                        } ${
                          checked
                            ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A]'
                            : 'border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={Boolean(pay.included)}
                            onChange={() => !pay.included && toggleArrayItem('payments', pay.id)}
                            className="h-4 w-4 accent-[#1D7AC9]"
                          />
                          {pickText(pay.label, lang)}
                        </span>
                        <span className="text-xs font-bold text-[#1D7AC9] dark:text-[#82CAFA] nw-tabular whitespace-nowrap shrink-0">
                          {pay.included
                            ? isRtl
                              ? 'مشمول'
                              : lang === 'fr'
                              ? 'Inclus'
                              : 'Included'
                            : `+${fmt(pay.priceDzd)}`}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Complexity Multiplier, Priority, Domain, Hosting & Maintenance */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="nw-complexity-select"
                    className="block text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-2"
                  >
                    {isRtl ? 'معامل التعقيد التقني' : lang === 'fr' ? 'Coefficient de complexité' : 'Technical complexity'}
                  </label>
                  <select
                    id="nw-complexity-select"
                    value={state.complexityId}
                    onChange={(e) => setState((p) => ({ ...p, complexityId: e.target.value }))}
                    className="w-full border border-[#B9D7EC] dark:border-[#2F4E6C] bg-[#FAFDFE] dark:bg-[#0B1722] px-3 py-2.5 text-sm font-semibold"
                  >
                    {COMPLEXITY_MULTIPLIERS.map((cx) => (
                      <option key={cx.id} value={cx.id}>
                        {pickText(cx.label, lang)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="nw-priority-select"
                    className="block text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-2"
                  >
                    {isRtl ? 'أولوية التنفيذ والتسليم' : lang === 'fr' ? 'Priorité de livraison' : 'Delivery priority'}
                  </label>
                  <select
                    id="nw-priority-select"
                    value={state.priorityId}
                    onChange={(e) => setState((p) => ({ ...p, priorityId: e.target.value }))}
                    className="w-full border border-[#B9D7EC] dark:border-[#2F4E6C] bg-[#FAFDFE] dark:bg-[#0B1722] px-3 py-2.5 text-sm font-semibold"
                  >
                    {DELIVERY_PRIORITIES.map((pr) => (
                      <option key={pr.id} value={pr.id}>
                        {pickText(pr.label, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Recurring Costs Section (Separated Clearly) */}
              <div className="border-t border-[#D9EAF5] dark:border-[#243B52] pt-5 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-[#1A2A3A] dark:text-white">
                    {isRtl
                      ? 'التكاليف الدورية المستقلة (النطاق، الاستضافة والصيانة)'
                      : lang === 'fr'
                      ? 'Services récurrents (Domaine, Hébergement & Maintenance)'
                      : 'Recurring infrastructure & care (shown separately)'}
                  </h3>
                  <p className="text-xs text-[#5A6A7A] dark:text-[#9BB5CC] mt-0.5">
                    {isRtl
                      ? 'تُعرض بشكل منفصل عن تكلفة بناء المشروع.'
                      : lang === 'fr'
                      ? 'Affichés séparément du coût de développement initial.'
                      : 'Tracked separately from your one-time project build cost.'}
                  </p>
                </div>

                <label
                  className={`flex items-center justify-between gap-3 border p-3.5 cursor-pointer transition-colors ${
                    state.domainIncluded
                      ? 'border-[#1D7AC9] bg-[#EBF6FD] dark:bg-[#17324A]'
                      : 'border-[#D9EAF5] dark:border-[#243B52] bg-[#FAFDFE] dark:bg-[#0B1722]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={state.domainIncluded}
                      onChange={(e) =>
                        setState((p) => ({ ...p, domainIncluded: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#1D7AC9]"
                    />
                    {isRtl ? 'تسجيل اسم نطاق .com سنويًا' : lang === 'fr' ? 'Nom de domaine .com (annuel)' : '.com Domain Registration'}
                  </span>
                  <span className="text-xs font-bold text-[#1D7AC9] dark:text-[#82CAFA] nw-tabular whitespace-nowrap shrink-0">
                    {fmt(DOMAIN_COM_ANNUAL_DZD)} / {isRtl ? 'سنة' : lang === 'fr' ? 'an' : 'yr'}
                  </span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="nw-hosting-select"
                      className="block text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-2"
                    >
                      {isRtl ? 'الاستضافة السحابية (سنوي)' : lang === 'fr' ? 'Hébergement Cloud (annuel)' : 'Annual Hosting Plan'}
                    </label>
                    <select
                      id="nw-hosting-select"
                      value={state.hostingId}
                      onChange={(e) => setState((p) => ({ ...p, hostingId: e.target.value }))}
                      className="w-full border border-[#B9D7EC] dark:border-[#2F4E6C] bg-[#FAFDFE] dark:bg-[#0B1722] px-3 py-2.5 text-sm font-semibold"
                    >
                      {HOSTING_OPTIONS.map((h) => (
                        <option key={h.id} value={h.id}>
                          {pickText(h.label, lang)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="nw-maintenance-select"
                      className="block text-xs font-semibold text-[#5A6A7A] dark:text-[#9BB5CC] mb-2"
                    >
                      {isRtl ? 'خطة الصيانة الشهرية' : lang === 'fr' ? 'Maintenance mensuelle' : 'Monthly Maintenance'}
                    </label>
                    <select
                      id="nw-maintenance-select"
                      value={state.maintenanceId}
                      onChange={(e) => setState((p) => ({ ...p, maintenanceId: e.target.value }))}
                      className="w-full border border-[#B9D7EC] dark:border-[#2F4E6C] bg-[#FAFDFE] dark:bg-[#0B1722] px-3 py-2.5 text-sm font-semibold"
                    >
                      {MAINTENANCE_OPTIONS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {pickText(m.label, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step Footer Navigation */}
          <div className="mt-8 pt-5 border-t border-[#D9EAF5] dark:border-[#243B52] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 border border-[#B9D7EC] dark:border-[#2F4E6C] px-4 py-2 text-xs sm:text-sm font-semibold disabled:opacity-40 hover:border-[#1D7AC9] transition-colors whitespace-nowrap shrink-0"
            >
              <PrevIcon className="h-4 w-4" aria-hidden="true" />
              <span>{str(ENGINE_STRINGS.prev, lang)}</span>
            </button>

            <button
              type="button"
              disabled={step === 4}
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="inline-flex items-center gap-1.5 bg-[#1D7AC9] hover:bg-[#155FA0] text-white px-5 py-2 text-xs sm:text-sm font-semibold disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{str(ENGINE_STRINGS.next, lang)}</span>
              <NextIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right: Sticky Live Quotation Summary */}
        <aside className="lg:sticky lg:top-24 border border-[#D9EAF5] dark:border-[#243B52] bg-white dark:bg-[#0F1F2E] p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#1D7AC9] dark:text-[#82CAFA] mb-1">
              {str(ENGINE_STRINGS.summaryHeading, lang)}
            </p>
            <div
              className="text-3xl sm:text-4xl font-bold text-[#1A2A3A] dark:text-white nw-tabular"
              data-testid="quote-one-time-total"
            >
              {fmt(quote.oneTimeTotalDzd)}
            </div>
            {currency === 'USDT' && quote.oneTimeTotalDzd !== null && (
              <div className="text-xs text-[#5A6A7A] dark:text-[#9BB5CC] mt-1 nw-tabular">
                {formatAmount(quote.oneTimeTotalDzd, 'DZD', lang, dzdPerUsdt)}
              </div>
            )}
            <p className="text-xs text-[#5A6A7A] dark:text-[#9BB5CC] mt-1">
              {str(ENGINE_STRINGS.oneTimeTotal, lang)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 border-y border-[#D9EAF5] dark:border-[#243B52] py-3.5">
            <div>
              <div className="text-[11px] font-semibold text-[#5A6A7A] dark:text-[#9BB5CC]">
                {str(ENGINE_STRINGS.estDelivery, lang)}
              </div>
              <div className="text-sm font-bold text-[#1A2A3A] dark:text-white nw-tabular mt-0.5">
                {quote.estimatedDaysMin}–{quote.estimatedDaysMax} {str(ENGINE_STRINGS.daysUnit, lang)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#5A6A7A] dark:text-[#9BB5CC]">
                {isRtl ? 'اللغة والتوجيه' : lang === 'fr' ? 'Langues & RTL' : 'Languages & RTL'}
              </div>
              <div className="text-sm font-bold text-[#1A2A3A] dark:text-white mt-0.5 truncate">
                {state.languages.map((l) => l.toUpperCase()).join(' / ')}
                {quote.autoRtl ? ' · RTL' : ''}
              </div>
            </div>
          </div>

          {/* Itemized Breakdown */}
          <div className="space-y-2 text-xs">
            {quote.lineItems
              .filter((item) => item.kind === 'one_time')
              .map((item) => (
                <div
                  key={item.key}
                  className="flex items-start justify-between gap-3 border-b border-dashed border-[#E3EEF7] dark:border-[#1E3348] pb-2"
                >
                  <span className="text-[#5A6A7A] dark:text-[#A9C0D6]">
                    {pickText(item.label, lang)}
                  </span>
                  <strong className="font-semibold text-[#1A2A3A] dark:text-white nw-tabular whitespace-nowrap shrink-0">
                    {fmt(item.amountDzd)}
                  </strong>
                </div>
              ))}
            <div className="flex items-center justify-between gap-3 text-[#5A6A7A] dark:text-[#9BB5CC] pt-1">
              <span>
                {pickText(quote.complexityMultiplier.label, lang)} ·{' '}
                {pickText(quote.priorityMultiplier.label, lang)}
              </span>
              <strong className="nw-tabular">
                ×{(quote.complexityMultiplier.multiplier * quote.priorityMultiplier.multiplier).toFixed(2)}
              </strong>
            </div>
          </div>

          {/* Separate Recurring Totals Box */}
          <div className="border border-[#D9EAF5] dark:border-[#243B52] bg-[#F5FAFE] dark:bg-[#0B1722] p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#5A6A7A] dark:text-[#9BB5CC]">
                {str(ENGINE_STRINGS.annualTotal, lang)}
              </span>
              <strong
                className="font-bold text-[#1A2A3A] dark:text-white nw-tabular whitespace-nowrap shrink-0"
                data-testid="quote-annual-total"
              >
                {fmt(quote.annualTotalDzd)} / {isRtl ? 'سنة' : lang === 'fr' ? 'an' : 'yr'}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#5A6A7A] dark:text-[#9BB5CC]">
                {str(ENGINE_STRINGS.monthlyTotal, lang)}
              </span>
              <strong
                className="font-bold text-[#1A2A3A] dark:text-white nw-tabular whitespace-nowrap shrink-0"
                data-testid="quote-monthly-total"
              >
                {fmt(quote.monthlyMaintenanceDzd)} / {isRtl ? 'شهر' : lang === 'fr' ? 'mois' : 'mo'}
              </strong>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={pdfBusy}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#1D7AC9] hover:bg-[#155FA0] text-white px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>{pdfBusy ? str(ENGINE_STRINGS.generatingPdf, lang) : str(ENGINE_STRINGS.exportPdf, lang)}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 border border-[#B9D7EC] dark:border-[#2F4E6C] px-3 py-2 text-xs font-semibold hover:border-[#1D7AC9] transition-colors"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copied ? str(ENGINE_STRINGS.copied, lang) : str(ENGINE_STRINGS.copy, lang)}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 border border-[#B9D7EC] dark:border-[#2F4E6C] px-3 py-2 text-xs font-semibold hover:border-[#1D7AC9] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{str(ENGINE_STRINGS.reset, lang)}</span>
              </button>
            </div>

            {mode === 'standalone' && (
              <a
                href={`start-project.html?smart=1`}
                className="w-full inline-flex items-center justify-center gap-2 border border-[#1A2A3A] dark:border-[#82CAFA] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1A2A3A] dark:text-[#82CAFA] hover:bg-[#1A2A3A] hover:text-white dark:hover:bg-[#82CAFA] dark:hover:text-[#0D1A26] transition-colors"
              >
                <span>{str(ENGINE_STRINGS.useInRequest, lang)}</span>
                <NextIcon className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            {pdfError && (
              <p className="text-xs text-[#D9534F] font-semibold" role="alert">
                {pdfError}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
