import { ArrowDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AccentTheme, Lang, StudioContent } from '../data/novawebData';
import { scrollToSection } from '../utils/scrollToSection';
import { type LogoJourneyPose, StudioMonolithStage } from './three/StudioMonolithStage';

interface HeroStageProps {
  content: StudioContent;
  lang: Lang;
  isDark: boolean;
  accent: AccentTheme;
  hubProgressRef?: React.RefObject<number>;
  journeyPoseRef?: React.RefObject<LogoJourneyPose>;
  closingProgressRef?: React.RefObject<number>;
  isStageActive?: boolean;
  isClosingActive?: boolean;
  onFullscreenScreenChange?: (active: boolean) => void;
}

export function HeroStage({
  content,
  lang,
  isDark,
  accent,
  hubProgressRef,
  journeyPoseRef,
  closingProgressRef,
  isStageActive = true,
  isClosingActive = false,
  onFullscreenScreenChange,
}: HeroStageProps) {
  const stageRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const lastFullscreenRef = useRef(false);
  const onFullscreenChangeRef = useRef(onFullscreenScreenChange);
  onFullscreenChangeRef.current = onFullscreenScreenChange;

  const [scrollState, setScrollState] = useState({
    copyOpacity: 1,
    hintOpacity: 1,
    zoomActionOpacity: 0,
  });

  useEffect(() => {
    const updateScroll = () => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), totalScrollable);
      const raw = scrolled / totalScrollable;

      // Exact 0.0 at top so laptop starts completely CLOSED and zooms fullscreen into logo
      progressRef.current = raw;

      const isFullscreen = raw >= 0.78;
      if (isFullscreen !== lastFullscreenRef.current) {
        lastFullscreenRef.current = isFullscreen;
        onFullscreenChangeRef.current?.(isFullscreen);
      }

      const copyOpacity = Math.max(0, 1 - raw * 4.5);
      const hintOpacity = Math.max(0, 1 - raw * 6.0);
      const hubRaw = hubProgressRef?.current ?? 0;
      const hubFade = Math.max(0, 1 - hubRaw * 16);
      const zoomActionOpacity = Math.min(1, Math.max(0, (raw - 0.8) * 5.0)) * hubFade;

      setScrollState((prev) => {
        if (
          Math.abs(prev.copyOpacity - copyOpacity) < 0.01 &&
          Math.abs(prev.hintOpacity - hintOpacity) < 0.01 &&
          Math.abs(prev.zoomActionOpacity - zoomActionOpacity) < 0.01
        ) {
          return prev;
        }
        return {
          copyOpacity,
          hintOpacity,
          zoomActionOpacity,
        };
      });
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [hubProgressRef]);

  return (
    <>
      {/* Fixed full-viewport 3D stage active only during Hero (#top) and Closing (#get-started) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-stage-base transition-opacity duration-200 ${
          isStageActive ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
      >
        <div className="relative h-svh w-full">
          <StudioMonolithStage
            variant="hero"
            progressRef={progressRef}
            hubProgressRef={hubProgressRef}
            journeyPoseRef={journeyPoseRef}
            closingProgressRef={closingProgressRef}
            isDark={isDark}
            accent={accent}
            lang={lang}
            isStageActive={isStageActive}
            isClosingActive={isClosingActive}
          />
        </div>
      </div>

      {/* Scroll-driven Hero Zone (opens laptop, forms NW logo, then hands off seamlessly to #projects Logo Hub) */}
      <section
        id="top"
        ref={stageRef}
        aria-labelledby="hero-title"
        className="pointer-events-none relative z-10 h-[230svh] text-stage-ink"
      >
        <div className="pointer-events-none sticky top-0 h-svh min-h-[580px] overflow-hidden">
          {/* Initial Hero Headline positioned above the closed laptop */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-svh min-h-[580px] flex-col items-center justify-start px-5 pt-22 text-center will-change-[opacity,transform] sm:pt-32"
            style={{
              opacity: scrollState.copyOpacity,
              transform: `translate3d(0, ${(1 - scrollState.copyOpacity) * -28}px, 0)`,
              visibility: scrollState.copyOpacity < 0.03 ? 'hidden' : 'visible',
            }}
          >
            <h1
              id="hero-title"
              className="max-w-[20ch] bg-linear-to-r from-stage-ink from-40% to-stage-tint bg-clip-text text-[clamp(1.95rem,4vw,4.35rem)] font-medium leading-[1.15] tracking-[-0.03em] text-balance text-transparent"
            >
              {content.hero.title}
            </h1>

            <p className="mt-3 max-w-[34rem] text-[14px] leading-relaxed text-pretty text-stage-ink/80 sm:mt-4 sm:text-base">
              {content.hero.subtitle}
            </p>

            <div className="mt-3 hidden flex-wrap items-center justify-center gap-2 text-xs text-stage-ink/65 sm:flex">
              {content.hero.highlights.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{item}</span>
                </span>
              ))}
            </div>

            <p
              className="mt-auto mb-8 flex items-center gap-2 text-[13px] font-medium text-stage-ink/70 sm:mb-10"
              style={{ opacity: scrollState.hintOpacity }}
            >
              <span>{content.hero.scrollPrefix}</span>
              <ArrowDown className="size-3.5 animate-float-subtle" aria-hidden="true" />
              <span>{content.hero.scrollAction}</span>
            </p>
          </div>

          {/* Clean CTA revealed once the screen + Novaweb logo fill the viewport */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-14 z-10 flex justify-center transition-all duration-300 sm:bottom-12"
            style={{
              opacity: scrollState.zoomActionOpacity,
              transform: `translate3d(0, ${(1 - scrollState.zoomActionOpacity) * 14}px, 0)`,
              visibility: scrollState.zoomActionOpacity < 0.08 ? 'hidden' : 'visible',
            }}
          >
            <a
              href="#projects"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection('#projects');
              }}
              style={{ pointerEvents: scrollState.zoomActionOpacity > 0.2 ? 'auto' : 'none' }}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-[14px] font-medium text-background whitespace-nowrap shrink-0 shadow-lg transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>{content.hero.seeInAction}</span>
              <ArrowDown className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
