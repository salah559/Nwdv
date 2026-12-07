import { useEffect, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons';
import CardNav, { type CardNavItem } from './CardNav';
import type { Lang, StudioContent } from '../data/novawebData';
import { NovawebLogo } from './NovawebLogo';

interface NavbarProps {
  content: StudioContent;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  isDark: boolean;
  onToggleDark: () => void;
  inFullscreenScreen?: boolean;
}

export function Navbar({
  content,
  lang,
  onChangeLang,
  isDark,
  onToggleDark,
  inFullscreenScreen = false,
}: NavbarProps) {
  const [showLogoMark, setShowLogoMark] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setShowLogoMark((prev) => !prev);
    }, 2600);
    return () => window.clearInterval(id);
  }, []);
  const items: CardNavItem[] = [
    {
      label: content.nav.projects,
      description: content.brand,
      links: [
        { label: content.nav.projects, href: '#projects' },
        { label: content.nav.services, href: '#process' },
      ],
    },
    {
      label: content.nav.pricing,
      links: [
        { label: content.nav.pricing, href: '#pricing' },
        { label: content.nav.faq, href: '#faq' },
      ],
    },
    {
      label: content.nav.cta,
      links: [
        { label: content.nav.cta, href: '#contact' },
      ],
    },
  ];

  return (
    <div
      className={`fixed inset-x-0 top-3 z-50 px-4 sm:px-6 transition-all duration-300 ${
        inFullscreenScreen
          ? 'translate-y-0 opacity-100'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <CardNav
        logo={
          <span
            dir="ltr"
            className="relative inline-grid place-items-center h-7 min-w-[96px] select-none"
          >
            <span
              className={`col-start-1 row-start-1 inline-flex items-center justify-center font-bold tracking-tight transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                showLogoMark ? 'opacity-0 scale-90' : 'opacity-100 scale-100'
              }`}
            >
              <span
                className={`inline-block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  showLogoMark ? 'translate-x-[5px]' : 'translate-x-0'
                }`}
              >
                N
              </span>
              <span
                className={`inline-block overflow-hidden whitespace-nowrap transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  showLogoMark ? 'max-w-0 opacity-0 scale-x-0' : 'max-w-[36px] opacity-100 scale-x-100'
                }`}
              >
                OVA
              </span>
              <span
                className={`inline-block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  showLogoMark ? '-translate-x-[5px]' : 'translate-x-0'
                }`}
              >
                W
              </span>
              <span
                className={`inline-block overflow-hidden whitespace-nowrap transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  showLogoMark ? 'max-w-0 opacity-0 scale-x-0' : 'max-w-[26px] opacity-100 scale-x-100'
                }`}
              >
                EB
              </span>
            </span>

            <span
              className={`col-start-1 row-start-1 inline-flex items-center justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                showLogoMark ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
              }`}
            >
              <NovawebLogo className="size-7 shrink-0" />
            </span>
          </span>
        }
        logoAlt={content.brand}
        logoHref="#top"
        items={items}
        cta={{ label: content.nav.cta, href: '#contact' }}
        controls={
          <div className="inline-flex items-center gap-1.5">
            <div className="inline-flex items-center rounded-lg border border-foreground/10 bg-foreground/5 p-0.5">
              {(['ar', 'en', 'fr'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-2 py-1 text-[11px] font-semibold uppercase rounded-md transition-colors ${
                    lang === code
                      ? 'bg-foreground text-background'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={isDark ? content.dock.dayLabel : content.dock.nightLabel}
              title={isDark ? content.dock.dayLabel : content.dock.nightLabel}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-foreground/10 bg-foreground/5 transition-colors hover:bg-foreground/10"
            >
              {isDark ? (
                <HugeiconsIcon icon={Sun03Icon} size={16} />
              ) : (
                <HugeiconsIcon icon={Moon02Icon} size={16} />
              )}
            </button>
          </div>
        }
        theme={isDark ? 'dark' : 'light'}
        surface="glass"
        intro={false}
      />
    </div>
  );
}
