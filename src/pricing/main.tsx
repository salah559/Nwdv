import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './pricing.css';
import { SmartPricingEngine } from './SmartPricingEngine';
import { ENGINE_STRINGS, str } from './translations';
import { buildSyncedFormPayload } from './catalog';
import type { LangCode, PricingState } from './types';

function readCurrentLang(): LangCode {
  const htmlLang = (document.documentElement.lang || 'en').toLowerCase();
  if (htmlLang.startsWith('ar')) return 'ar';
  if (htmlLang.startsWith('fr')) return 'fr';
  return 'en';
}

interface HostWrapperProps {
  mode: 'standalone' | 'embedded';
  initialTypeSlug?: string | null;
  defaultOpen?: boolean;
}

const PricingHostApp: React.FC<HostWrapperProps> = ({ mode, initialTypeSlug, defaultOpen }) => {
  const [lang, setLang] = useState<LangCode>(readCurrentLang);
  const [enabled, setEnabled] = useState<boolean>(mode === 'standalone' || Boolean(defaultOpen));
  const [clientDetails, setClientDetails] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
  }>({});

  // Sync with NovaWeb global language toggle
  useEffect(() => {
    const onLangChange = (ev: Event) => {
      const custom = ev as CustomEvent<{ lang?: LangCode }>;
      if (custom.detail?.lang) {
        setLang(custom.detail.lang);
      } else {
        setLang(readCurrentLang());
      }
    };
    window.addEventListener('novaweb:langchange', onLangChange);
    const mo = new MutationObserver(() => {
      setLang(readCurrentLang());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    return () => {
      window.removeEventListener('novaweb:langchange', onLangChange);
      mo.disconnect();
    };
  }, []);

  // Read live client fields from #project-form when embedded or from #calc-quote-form
  useEffect(() => {
    const readFields = () => {
      const nameEl =
        (document.getElementById('p-name') as HTMLInputElement | null) ||
        (document.getElementById('calc-name') as HTMLInputElement | null);
      const emailEl =
        (document.getElementById('p-email') as HTMLInputElement | null) ||
        (document.getElementById('calc-email') as HTMLInputElement | null);
      const companyEl = document.getElementById('p-company') as HTMLInputElement | null;
      const phoneEl = document.getElementById('calc-phone') as HTMLInputElement | null;
      setClientDetails({
        name: nameEl?.value || '',
        email: emailEl?.value || '',
        company: companyEl?.value || '',
        phone: phoneEl?.value || ''
      });
    };
    readFields();
    document.addEventListener('input', readFields, true);
    return () => document.removeEventListener('input', readFields, true);
  }, []);

  const handleSyncForm = useCallback(
    (synced: ReturnType<typeof buildSyncedFormPayload>, _state: PricingState) => {
      if (mode !== 'embedded' || !enabled) return;

      const pkgField = document.getElementById('p-package') as HTMLInputElement | null;
      const typeEl = document.getElementById('p-type') as HTMLSelectElement | null;
      const budgetEl = document.getElementById('p-budget') as HTMLSelectElement | null;
      const descEl = document.getElementById('p-desc') as HTMLTextAreaElement | null;

      if (pkgField) {
        pkgField.value = synced.packageName;
      }
      if (typeEl && synced.projectTypeValue) {
        typeEl.value = synced.projectTypeValue;
      }
      if (budgetEl && synced.budgetRange) {
        budgetEl.value = synced.budgetRange;
      }
      if (descEl) {
        const marker = '--- ';
        const existing = descEl.value || '';
        const userPrefix = existing.includes(marker)
          ? existing.slice(0, existing.indexOf(marker)).trim()
          : existing.trim();

        const isPrefilledBoilerplate = Boolean(descEl.dataset.prefilledPkg);
        const cleanPrefix = isPrefilledBoilerplate ? '' : userPrefix;
        descEl.value = cleanPrefix
          ? `${cleanPrefix}\n\n${synced.messageBlock}`
          : synced.messageBlock;

        const fieldWrap = descEl.closest('.field');
        if (fieldWrap) fieldWrap.classList.remove('has-error');
      }
    },
    [mode, enabled]
  );

  // Clear synced packageName when embedded calculator is disabled
  useEffect(() => {
    if (mode === 'embedded' && !enabled) {
      const pkgField = document.getElementById('p-package') as HTMLInputElement | null;
      if (pkgField) pkgField.value = '';
    }
  }, [mode, enabled]);

  if (mode === 'embedded') {
    return (
      <div className="mb-10" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="border border-[#B9D7EC] dark:border-[#2F4E6C] bg-[#F5FAFE] dark:bg-[#112233] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-base sm:text-lg font-bold text-[#1A2A3A] dark:text-white">
              {str(ENGINE_STRINGS.toggleTitle, lang)}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A6A7A] dark:text-[#9BB5CC] mt-1">
              {str(ENGINE_STRINGS.toggleSubtitle, lang)}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => setEnabled((v) => !v)}
            data-testid="toggle-smart-calculator"
            className={`px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              enabled
                ? 'bg-[#1D7AC9] border-[#1D7AC9] text-white'
                : 'bg-white dark:bg-[#0D1A26] border-[#1D7AC9] text-[#1D7AC9] dark:text-[#82CAFA]'
            }`}
          >
            {enabled ? str(ENGINE_STRINGS.toggleOn, lang) : str(ENGINE_STRINGS.toggleOff, lang)}
          </button>
        </div>

        {enabled && (
          <div className="mt-5">
            <div className="mb-4 border border-[#1D7AC9]/40 bg-[#EBF6FD] dark:bg-[#152B3F] px-4 py-2.5 text-xs font-semibold text-[#155FA0] dark:text-[#82CAFA]">
              {str(ENGINE_STRINGS.syncBanner, lang)}
            </div>
            <SmartPricingEngine
              mode="embedded"
              lang={lang}
              initialTypeSlug={initialTypeSlug}
              clientDetails={clientDetails}
              onSyncForm={handleSyncForm}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <SmartPricingEngine
      mode="standalone"
      lang={lang}
      initialTypeSlug={initialTypeSlug}
      clientDetails={clientDetails}
    />
  );
};

function mount() {
  const rootEl = document.getElementById('novaweb-pricing-engine');
  if (!rootEl) return;

  const modeAttr = rootEl.getAttribute('data-mode');
  const mode: 'standalone' | 'embedded' = modeAttr === 'embedded' ? 'embedded' : 'standalone';

  const sp = new URLSearchParams(window.location.search);
  const typeParam = sp.get('type') || sp.get('package') || sp.get('service');
  const defaultOpen = sp.get('smart') === '1' || sp.get('calc') === '1';

  const root = createRoot(rootEl);
  root.render(
    <React.StrictMode>
      <PricingHostApp mode={mode} initialTypeSlug={typeParam} defaultOpen={defaultOpen} />
    </React.StrictMode>
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}
