import { ArrowDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AccentTheme, Lang, StudioContent } from '../data/novawebData';
import { StudioMonolithStage } from './three/StudioMonolithStage';

interface HeroStageProps {
  content: StudioContent;
  lang: Lang;
  isDark: boolean;
  accent: AccentTheme;
  closingProgressRef?: React.RefObject<number>;
  onFullscreenScreenChange?: (active: boolean) => void;
}

export function HeroStage({
  content,
  lang,
  isDark,
  accent,
  closingProgressRef,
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
      const zoomActionOpacity = Math.min(1, Math.max(0, (raw - 0.8) * 5.0));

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
  }, []);

  return (
    <>
      {/* Fixed full-viewport 3D stage that locks into screen + Novaweb logo behind the rest of the site */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-stage-base">
        <StudioMonolithStage
          variant="hero"
          progressRef={progressRef}
          closingProgressRef={closingProgressRef}
          isDark={isDark}
          accent={accent}
          lang={lang}
        />
      </div>

      {/* Scroll-driven Hero Zone (headline & CTA stay local to #top while 3D logo stays fixed behind site) */}
      <section
        id="top"
        ref={stageRef}
        aria-labelledby="hero-title"
        className="relative z-10 h-[250svh] text-stage-ink"
      >
        <div className="sticky top-0 h-svh min-h-[580px] overflow-hidden">
          {/* Initial Hero Headline positioned above the closed laptop */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-svh min-h-[580px] flex-col items-center justify-start px-5 pt-28 text-center will-change-[opacity,transform] sm:pt-32"
            style={{
              opacity: scrollState.copyOpacity,
              transform: `translate3d(0, ${(1 - scrollState.copyOpacity) * -28}px, 0)`,
              visibility: scrollState.copyOpacity < 0.03 ? 'hidden' : 'visible',
            }}
          >
            <h1
              id="hero-title"
              className="max-w-[20ch] bg-linear-to-r from-stage-ink from-40% to-stage-tint bg-clip-text text-[clamp(2.2rem,4vw,4.35rem)] font-medium leading-[1.15] tracking-[-0.03em] text-balance text-transparent"
            >
              {content.hero.title}
            </h1>

            <p className="mt-4 max-w-[32rem] text-[15px] leading-relaxed text-pretty text-stage-ink/80 sm:text-base">
              {content.hero.subtitle}
            </p>

            <p
              className="mt-auto mb-10 flex items-center gap-2 text-[13px] font-medium text-stage-ink/70"
              style={{ opacity: scrollState.hintOpacity }}
            >
              <span>{content.hero.scrollPrefix}</span>
              <ArrowDown className="size-3.5 animate-float-subtle" aria-hidden="true" />
              <span>{content.hero.scrollAction}</span>
            </p>
          </div>

          {/* Clean CTA revealed once the screen + Novaweb logo fill the viewport */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-12 z-10 flex justify-center transition-all duration-300"
            style={{
              opacity: scrollState.zoomActionOpacity,
              transform: `translate3d(0, ${(1 - scrollState.zoomActionOpacity) * 14}px, 0)`,
              visibility: scrollState.zoomActionOpacity < 0.08 ? 'hidden' : 'visible',
            }}
          >
            <a
              href="#projects"
              className="pointer-events-auto inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-[14px] font-medium text-background whitespace-nowrap shrink-0 shadow-lg transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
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
