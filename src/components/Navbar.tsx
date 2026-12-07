import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, Menu01Icon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons';
import { useEffect, useRef, useState } from 'react';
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressBarRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const navLinkClass =
    'relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-center after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 hover:after:scale-x-100';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        inFullscreenScreen
          ? isDark
            ? 'translate-y-0 opacity-100 border-white/10 bg-[#070a09]/92'
            : 'translate-y-0 opacity-100 border-foreground/[0.08] bg-white/92'
          : '-translate-y-full opacity-0 pointer-events-none border-foreground/[0.08] bg-background/95'
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex shrink-0 items-center gap-2.5 text-[17px] font-semibold tracking-[-0.03em] text-foreground whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <NovawebLogo className="size-6 shrink-0" />
          <span>{content.brand}</span>
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground"
        >
          <a href="#projects" className={navLinkClass}>
            {content.nav.projects}
          </a>
          <a href="#process" className={navLinkClass}>
            {content.nav.services}
          </a>
          <a href="#pricing" className={navLinkClass}>
            {content.nav.pricing}
          </a>
          <a href="#faq" className={navLinkClass}>
            {content.nav.faq}
          </a>
        </nav>

        {/* Zone 3: Theme Toggle + 1 Primary Action + Mobile menu button */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? content.dock.dayLabel : content.dock.nightLabel}
            title={isDark ? content.dock.dayLabel : content.dock.nightLabel}
            className="hidden sm:inline-flex size-9 items-center justify-center rounded-full border border-border bg-card/80 text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {isDark ? (
              <HugeiconsIcon icon={Sun03Icon} className="size-4" aria-hidden="true" />
            ) : (
              <HugeiconsIcon icon={Moon02Icon} className="size-4" aria-hidden="true" />
            )}
          </button>

          <a
            href="#contact"
            className="hidden sm:inline-flex h-10 items-center justify-center rounded-full bg-foreground px-5 text-[13px] font-medium text-background whitespace-nowrap shrink-0 transition-transform duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {content.nav.cta}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {mobileOpen ? (
              <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
            ) : (
              <HugeiconsIcon icon={Menu01Icon} className="size-4" />
            )}
          </button>
        </div>
      </div>

      {/* GPU Scroll Progress Hairline */}
      <span
        ref={progressBarRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-accent transition-opacity duration-200 ${
          lang === 'ar' ? 'origin-right' : 'origin-left'
        }`}
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Mobile Navigation Sheet */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-5 py-6">
          <nav className="flex flex-col gap-3 text-base font-medium text-foreground">
            <a href="#projects" onClick={() => setMobileOpen(false)} className="py-2">
              {content.nav.projects}
            </a>
            <a href="#process" onClick={() => setMobileOpen(false)} className="py-2">
              {content.nav.services}
            </a>
            <a href="#pricing" onClick={() => setMobileOpen(false)} className="py-2">
              {content.nav.pricing}
            </a>
            <a href="#faq" onClick={() => setMobileOpen(false)} className="py-2">
              {content.nav.faq}
            </a>
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background"
            >
              {content.nav.cta}
            </a>
          </nav>

          <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-4">
            <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
              {(['ar', 'en', 'fr'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md uppercase transition-colors ${
                    lang === code ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleDark}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
            >
              {isDark ? content.dock.dayLabel : content.dock.nightLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
