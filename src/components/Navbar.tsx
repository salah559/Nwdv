import { useEffect, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Globe02Icon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons';
import CardNav, { type CardNavItem } from './CardNav';
import type { Lang, StudioContent } from '../data/novawebData';
import { scrollToSection } from '../utils/scrollToSection';

interface NavbarProps {
  content: StudioContent;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  isDark: boolean;
  onToggleDark: () => void;
  inFullscreenScreen?: boolean;
  onOpenAllProjects?: () => void;
  onOpenRequestPage?: () => void;
}

const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
];

/**
 * Exact 60fps SVG reproduction of the 3D laptop screen morph:
 * O-V-A and E-B dissolve downward cleanly while the real 5-facet ribbon N and W
 * glide horizontally together and scale into the unified Novaweb NW monogram.
 */
function HeaderRibbonMorphLogo({ isDark }: { isDark: boolean }) {
  const othersRef = useRef<SVGGElement>(null);
  const nBridgeRef = useRef<SVGPathElement>(null);
  const wBridgesRef = useRef<SVGGElement>(null);
  const nPillarsRef = useRef<SVGGElement>(null);
  const wPillarsRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const applyPose = (morphT: number) => {
      const othersAlpha = Math.max(0, 1 - Math.max(0, (morphT - 0.14) / 0.28));
      const driftY = (1 - othersAlpha) * 4.5;
      const mergeT = Math.min(1, Math.max(0, (morphT - 0.42) / 0.44));
      const easeMerge = mergeT * mergeT * (3 - 2 * mergeT);

      const scaleWord = 0.88;
      const scaleLogo = 1.32;
      const curScale = scaleWord + (scaleLogo - scaleWord) * easeMerge;

      const cx = 60;
      const cy = 14;

      const nStartX = 15.5;
      const wStartX = 76.7;
      const nTargetX = cx + (11.0 - 16) * curScale;
      const wTargetX = cx + (17.6 - 16) * curScale;

      const nCenterX = nStartX + (nTargetX - nStartX) * easeMerge;
      const wCenterX = wStartX + (wTargetX - wStartX) * easeMerge;

      const nTransform = `translate(${(nCenterX - 11.0 * curScale).toFixed(2)} ${(cy - 16.0 * curScale).toFixed(2)}) scale(${curScale.toFixed(4)})`;
      const wTransform = `translate(${(wCenterX - 17.6 * curScale).toFixed(2)} ${(cy - 16.0 * curScale).toFixed(2)}) scale(${curScale.toFixed(4)})`;

      if (othersRef.current) {
        othersRef.current.setAttribute('opacity', othersAlpha.toFixed(3));
        othersRef.current.setAttribute('transform', `translate(0 ${driftY.toFixed(2)})`);
      }
      nBridgeRef.current?.setAttribute('transform', nTransform);
      nPillarsRef.current?.setAttribute('transform', nTransform);
      wBridgesRef.current?.setAttribute('transform', wTransform);
      wPillarsRef.current?.setAttribute('transform', wTransform);
    };

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      applyPose(1);
      return undefined;
    }

    let raf = 0;
    const start = performance.now();
    const cycleMs = 6400;

    const frame = (now: number) => {
      const p = ((now - start) % cycleMs) / cycleMs;
      let morphT = 0;
      if (p < 0.2) {
        morphT = 0;
      } else if (p < 0.5) {
        morphT = (p - 0.2) / 0.3;
      } else if (p < 0.72) {
        morphT = 1;
      } else {
        morphT = 1 - (p - 0.72) / 0.28;
      }
      applyPose(morphT);
      raf = requestAnimationFrame(frame);
    };

    applyPose(0);
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const inkColor = isDark ? '#ffffff' : '#0b0c0c';
  const accentColor = isDark ? '#52e5ab' : '#0e9f72';

  return (
    <span dir="ltr" className="inline-flex items-center">
      <svg
        viewBox="0 0 120 28"
        className="h-7 w-[100px] overflow-visible select-none sm:w-[122px]"
        aria-hidden="true"
      >
        {/* O V A and E B dissolving cleanly just like on the laptop screen */}
        <g
          ref={othersRef}
          fill={inkColor}
          fontFamily='"Plus Jakarta Sans", sans-serif'
          fontWeight="700"
          fontSize="14.5"
          textAnchor="middle"
        >
          <text x="31.4" y="19.3">O</text>
          <text x="45.0" y="19.3">V</text>
          <text x="58.2" y="19.3">A</text>
          <text x="94.5" y="19.3">E</text>
          <text x="107.0" y="19.3">B</text>
        </g>

        {/* Layer 1: Emerald diagonal bridges beneath all foreground pillars (exact 3D canvas order) */}
        <path ref={nBridgeRef} d="M6 7.5H9.2L16 24.5H12.8Z" fill={accentColor} />
        <g ref={wBridgesRef}>
          <path d="M6 7.5H9.2L16 24.5H12.8Z" fill={accentColor} />
          <path d="M16 7.5H19.2L26 24.5H22.8Z" fill={accentColor} />
        </g>

        {/* Layer 2: Crisp foreground upward pillars gliding cleanly over bridges */}
        <g ref={nPillarsRef}>
          <path d="M2.8 24.5L6 7.5H9.2L6 24.5Z" fill={inkColor} />
          <path d="M12.8 24.5L16 7.5H19.2L16 24.5Z" fill={inkColor} />
        </g>
        <g ref={wPillarsRef}>
          <path d="M12.8 24.5L16 7.5H19.2L16 24.5Z" fill={inkColor} />
          <path d="M22.8 24.5L26 7.5H29.2L26 24.5Z" fill={inkColor} />
        </g>
      </svg>
    </span>
  );
}

export function Navbar({
  content,
  lang,
  onChangeLang,
  isDark,
  onToggleDark,
  inFullscreenScreen = false,
  onOpenAllProjects,
  onOpenRequestPage,
}: NavbarProps) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const navWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!langMenuOpen) return undefined;
    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Node && navWrapRef.current?.contains(e.target)) return;
      setLangMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [langMenuOpen]);

  const items: CardNavItem[] = [
    {
      label: content.nav.projects,
      description: content.brand,
      links: [
        { label: content.nav.projects, href: '#projects' },
        { label: content.hero.seeInAction, href: '#all-projects' },
      ],
    },
    {
      label: content.nav.services,
      links: [
        { label: content.nav.process, href: '#process' },
        { label: content.nav.services, href: '#services' },
        { label: content.nav.pricing, href: '#pricing' },
      ],
    },
    {
      label: content.nav.cta,
      links: [
        { label: content.nav.faq, href: '#faq' },
        { label: content.nav.cta, href: '#request' },
      ],
    },
  ];

  return (
    <div ref={navWrapRef}>
      {/* Compact Language & Day/Night controls available BEFORE scrolling to open the laptop */}
      <div
        className={`fixed top-3.5 end-3.5 z-50 transition-all duration-300 sm:top-5 sm:end-6 ${
          inFullscreenScreen
            ? 'pointer-events-none -translate-y-2 opacity-0'
            : 'pointer-events-auto translate-y-0 opacity-100'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 rounded-2xl border border-foreground/12 bg-card/80 p-1 shadow-[0_12px_30px_-14px_rgb(0_0_0/0.28)] backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setLangMenuOpen((prev) => !prev)}
            aria-expanded={langMenuOpen && !inFullscreenScreen}
            aria-haspopup="menu"
            aria-label="Language"
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-semibold uppercase transition-colors ${
              langMenuOpen
                ? 'bg-foreground text-background'
                : 'text-foreground hover:bg-foreground/10'
            }`}
          >
            <HugeiconsIcon icon={Globe02Icon} size={14} strokeWidth={1.8} />
            <span>{lang}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? content.dock.dayLabel : content.dock.nightLabel}
            title={isDark ? content.dock.dayLabel : content.dock.nightLabel}
            className="inline-flex size-8 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-foreground/10"
          >
            {isDark ? (
              <HugeiconsIcon icon={Sun03Icon} size={16} />
            ) : (
              <HugeiconsIcon icon={Moon02Icon} size={16} />
            )}
          </button>
        </div>

        {langMenuOpen && !inFullscreenScreen && (
          <div
            role="menu"
            aria-label="Select language"
            className="absolute top-[48px] end-0 z-50 w-36 overflow-hidden rounded-2xl border border-foreground/10 bg-card p-1.5 shadow-[0_20px_44px_-16px_rgb(0_0_0/0.35)]"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = opt.code === lang;
              return (
                <button
                  key={`pre-${opt.code}`}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    onChangeLang(opt.code);
                    setLangMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-foreground text-background'
                      : 'text-foreground hover:bg-muted'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className="font-mono text-[10px] uppercase opacity-75">{opt.code}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Full CardNav sliding down cleanly once inside the fullscreen screen */}
      <div
        className={`fixed inset-x-0 top-3 z-50 px-3 sm:px-6 transition-all duration-300 ${
          inFullscreenScreen
            ? 'translate-y-0 opacity-100'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="relative mx-auto w-full max-w-[800px]">
          <CardNav
            logo={<HeaderRibbonMorphLogo isDark={isDark} />}
            logoAlt={content.brand}
            logoHref="#top"
            onLogoClick={(event) => {
              event.preventDefault();
              scrollToSection('#top');
            }}
            items={items}
            cta={{
              label: content.nav.cta,
              href: '#request',
              onClick: (event) => {
                event.preventDefault();
                if (onOpenRequestPage) {
                  onOpenRequestPage();
                } else {
                  scrollToSection('#contact');
                }
              },
            }}
            onLinkClick={(link, _item, event) => {
              if (link.href === '#all-projects' && onOpenAllProjects) {
                event.preventDefault();
                onOpenAllProjects();
                return;
              }
              if (link.href === '#request' && onOpenRequestPage) {
                event.preventDefault();
                onOpenRequestPage();
                return;
              }
              if (link.href?.startsWith('#')) {
                event.preventDefault();
                scrollToSection(link.href);
              }
            }}
            controls={
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((prev) => !prev)}
                  aria-expanded={langMenuOpen && inFullscreenScreen}
                  aria-haspopup="menu"
                  aria-label="Language"
                  className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2 text-[11px] font-semibold uppercase transition-colors ${
                    langMenuOpen
                      ? 'border-accent/60 bg-foreground text-background'
                      : 'border-foreground/10 bg-foreground/5 hover:bg-foreground/10'
                  }`}
                >
                  <HugeiconsIcon icon={Globe02Icon} size={14} strokeWidth={1.8} />
                  <span>{lang}</span>
                </button>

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

          {/* Floating compact Language Popover outside CardNav overflow clip */}
          {langMenuOpen && inFullscreenScreen && (
            <div
              role="menu"
              aria-label="Select language"
              className="absolute top-[66px] end-2 z-50 w-36 overflow-hidden rounded-2xl border border-foreground/10 bg-card p-1.5 shadow-[0_20px_44px_-16px_rgb(0_0_0/0.35)]"
            >
              {LANG_OPTIONS.map((opt) => {
                const active = opt.code === lang;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => {
                      onChangeLang(opt.code);
                      setLangMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-foreground text-background'
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-mono text-[10px] uppercase opacity-75">{opt.code}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
