import { MessageCircle, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AccentTheme, Lang, StudioContent } from '../data/novawebData';
import { NOVAWEB_CONTACT } from '../data/novawebData';
import { scrollToSection } from '../utils/scrollToSection';
import { NovawebLogo } from './NovawebLogo';
import { ScrollReveal } from './ScrollReveal';

interface ClosingStageAndFooterProps {
  content: StudioContent;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  isDark: boolean;
  onToggleDark: () => void;
  accent: AccentTheme;
  closingProgressRef: React.RefObject<number>;
  onOpenAdmin?: () => void;
  onOpenRequestPage?: () => void;
  onOpenAllProjects?: () => void;
}

export function ClosingStageAndFooter({
  content,
  lang,
  onChangeLang,
  isDark,
  onToggleDark,
  closingProgressRef,
  onOpenAdmin,
  onOpenRequestPage,
  onOpenAllProjects,
}: ClosingStageAndFooterProps) {
  const stageRef = useRef<HTMLElement>(null);
  const [copyOpacity, setCopyOpacity] = useState(0);

  useEffect(() => {
    const updateScroll = () => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), totalScrollable);
      const raw = scrolled / totalScrollable;
      closingProgressRef.current = raw;
      // Only reveal closing headline & CTAs after the 3D camera zooms out and laptop finishes closing
      setCopyOpacity(Math.min(1, Math.max(0, (raw - 0.76) / 0.16)));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [closingProgressRef]);

  return (
    <div className="relative z-10 text-foreground">
      {/* Closing Scroll-Driven Stage floating transparently over the single fixed 3D canvas */}
      <section
        id="get-started"
        ref={stageRef}
        aria-labelledby="closing-cta-title"
        className="pointer-events-none relative -mt-[100svh] h-[200svh] bg-transparent text-foreground"
      >
        <div className="pointer-events-none sticky top-0 h-svh min-h-[560px] overflow-hidden">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-svh min-h-[560px] flex-col items-center justify-start px-5 pt-20 text-center transition-transform duration-300 sm:pt-28"
            style={{
              opacity: copyOpacity,
              visibility: copyOpacity < 0.02 ? 'hidden' : 'visible',
              transform: `translate3d(0, ${(1 - copyOpacity) * 18}px, 0)`,
            }}
          >
            <h2
              id="closing-cta-title"
              className="max-w-[18ch] text-[clamp(1.9rem,4.2vw,4.5rem)] font-normal leading-[1.08] tracking-[-0.035em] text-balance text-foreground"
            >
              {content.closingStage.heading}
            </h2>
            <p className="mt-3 max-w-[30rem] text-[14px] leading-relaxed text-pretty text-muted-foreground sm:mt-4 sm:text-base">
              {content.closingStage.subtitle}
            </p>

            <div
              className={`mt-5 flex flex-wrap justify-center gap-2.5 sm:mt-7 sm:gap-3 ${
                copyOpacity > 0.25 ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <a
                href={NOVAWEB_CONTACT.whatsappBase}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background whitespace-nowrap transition-opacity hover:opacity-90 sm:h-12 sm:px-6 sm:text-[15px]"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                <span>{content.closingStage.whatsappCta}</span>
              </a>
              <a
                href="#request"
                onClick={(e) => {
                  e.preventDefault();
                  if (onOpenRequestPage) {
                    onOpenRequestPage();
                  } else {
                    scrollToSection('#contact');
                  }
                }}
                className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card/95 px-5 text-sm font-medium text-foreground whitespace-nowrap transition-colors hover:bg-muted sm:h-12 sm:px-6 sm:text-[15px]"
              >
                {content.closingStage.briefCta}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Architectural Footer with Language & Theme Controls */}
      <footer className="relative z-20 overflow-hidden border-t border-border bg-white pt-20 pb-14 dark:bg-[#070a09] sm:pt-24 sm:pb-16">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10">
          <ScrollReveal>
            <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#top');
                }}
                className="inline-flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.03em] text-foreground"
              >
                <NovawebLogo className="size-6" />
                <span>{content.brand}</span>
              </a>
              <p className="mt-5 max-w-[270px] text-[15px] leading-relaxed text-muted-foreground">
                {content.footer.tagline}
              </p>
            </div>

            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
              <div>
                <p className="text-sm font-medium text-foreground">{content.footer.colAgency}</p>
                <ul className="mt-4 flex flex-col gap-3 text-[14px] text-muted-foreground">
                  <li>
                    <a
                      href="#all-projects"
                      onClick={(e) => {
                        e.preventDefault();
                        if (onOpenAllProjects) {
                          onOpenAllProjects();
                        } else {
                          scrollToSection('#projects');
                        }
                      }}
                      className="hover:text-foreground transition-colors"
                    >
                      {content.hero.seeInAction}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#services"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('#services');
                      }}
                      className="hover:text-foreground transition-colors"
                    >
                      {content.nav.services}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#pricing"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('#pricing');
                      }}
                      className="hover:text-foreground transition-colors"
                    >
                      {content.nav.pricing}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#faq"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('#faq');
                      }}
                      className="hover:text-foreground transition-colors"
                    >
                      {content.nav.faq}
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-sm font-medium text-foreground">{content.footer.colServices}</p>
                <ul className="mt-4 flex flex-col gap-3 text-[14px] text-muted-foreground">
                  {content.processSection.steps.map((s) => (
                    <li key={s.num}>
                      <a
                        href="#services"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection('#services');
                        }}
                        className="hover:text-foreground transition-colors"
                      >
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-sm font-medium text-foreground">{content.footer.colProjects}</p>
                <ul className="mt-4 flex flex-col gap-3 text-[14px] text-muted-foreground">
                  {content.projectsSection.items.map((p) => (
                    <li key={p.id}>
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-foreground transition-colors"
                      >
                        {p.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{content.footer.colContact}</p>
                <ul className="mt-4 flex flex-col gap-3 text-[13px] text-muted-foreground sm:text-[14px]">
                  <li>{NOVAWEB_CONTACT.location}</li>
                  <li dir="ltr" className="min-w-0">
                    <a
                      href={`mailto:${NOVAWEB_CONTACT.email}`}
                      className="break-all hover:text-foreground transition-colors sm:break-normal"
                    >
                      {NOVAWEB_CONTACT.email}
                    </a>
                  </li>
                  <li dir="ltr" className="font-mono tabular-nums">
                    <a href={`tel:${NOVAWEB_CONTACT.phoneRaw}`} className="hover:text-foreground transition-colors">
                      {NOVAWEB_CONTACT.phoneDisplay}
                    </a>
                  </li>
                </ul>
              </div>
            </nav>
          </div>
          </ScrollReveal>

          <div className="mt-16 flex flex-col-reverse gap-4 border-t border-border pt-8 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">{content.footer.rights}</p>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Language">
                {(['ar', 'en', 'fr'] as Lang[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    className={`h-7 rounded-md px-2.5 text-xs font-medium uppercase transition-colors ${
                      lang === code ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleDark}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted"
              >
                {isDark ? <Sun className="size-3.5" aria-hidden="true" /> : <Moon className="size-3.5" aria-hidden="true" />}
                <span>{isDark ? content.dock.dayLabel : content.dock.nightLabel}</span>
              </button>

              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-muted"
                >
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  <span>{lang === 'ar' ? 'الإدارة' : 'Admin'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
