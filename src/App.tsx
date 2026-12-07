import { useEffect, useRef, useState } from 'react';
import { ClosingStageAndFooter } from './components/ClosingStageAndFooter';
import { FaqAndContactSection } from './components/FaqAndContactSection';
import { HeroStage } from './components/HeroStage';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { ProjectWindows } from './components/ProjectWindows';
import { ScrollReveal } from './components/ScrollReveal';
import type { AccentTheme, Lang } from './data/novawebData';
import { STUDIO_TRANSLATIONS } from './data/novawebData';

export default function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [isDark, setIsDark] = useState(false);
  const [accent] = useState<AccentTheme>('jade');
  const [selectedPackage, setSelectedPackage] = useState('');
  const [inFullscreenScreen, setInFullscreenScreen] = useState(false);
  const [activeProcessStep, setActiveProcessStep] = useState(0);
  const closingProgressRef = useRef(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  const content = STUDIO_TRANSLATIONS[lang];

  useEffect(() => {
    const els = stepRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.stepIdx ?? 0);
            setActiveProcessStep(idx);
          }
        }
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0.05 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = content.dir;
    root.setAttribute('data-accent', accent);
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [lang, content.dir, accent, isDark]);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-accent-soft selection:text-accent-ink">
      <Navbar
        content={content}
        lang={lang}
        onChangeLang={setLang}
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
        inFullscreenScreen={inFullscreenScreen}
      />

      <main id="main-content">
        <HeroStage
          content={content}
          lang={lang}
          isDark={isDark}
          accent={accent}
          closingProgressRef={closingProgressRef}
          onFullscreenScreenChange={setInFullscreenScreen}
        />

        {/* Translucent Content Layer keeping White (Day) or Black (Night) Background + Novaweb Logo visible behind the site */}
        <div
          className={`relative z-10 text-foreground transition-colors duration-300 ${
            isDark ? 'bg-[#070a09]/60' : 'bg-white/64'
          }`}
        >
          <ProjectWindows
            content={content}
            lang={lang}
            onSelectProjectForBrief={(projectTitle) =>
              setSelectedPackage(`${content.pricingSection.tiers[1]?.name ?? 'Store Website'} — ${projectTitle}`)
            }
          />

          {/* Editorial Sticky-Split 3-Pillar Services Section */}
          <section id="process" aria-labelledby="process-title" className="scroll-mt-24 pb-24 sm:pb-36">
            <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:px-10">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <ScrollReveal>
                  <h2
                    id="process-title"
                    className="max-w-[16ch] text-[clamp(2rem,4vw,3.5rem)] font-normal leading-[1.12] tracking-[-0.035em] text-balance text-foreground"
                  >
                    {content.processSection.heading}
                  </h2>
                  <p className="mt-5 max-w-[38ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                    {content.hero.subtitle}
                  </p>

                  {/* Scroll-Synced Editorial Pillar Index */}
                  <ol className="mt-8 hidden space-y-2.5 border-t border-border pt-6 lg:block">
                    {content.processSection.steps.map((step, idx) => {
                      const active = activeProcessStep === idx;
                      return (
                        <li key={step.num}>
                          <button
                            type="button"
                            onClick={() =>
                              stepRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                            }
                            className={`flex w-full items-center gap-3 py-1 text-start text-sm transition-colors duration-200 ${
                              active ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'
                            }`}
                          >
                            <span
                              className={`font-mono text-xs tabular-nums transition-colors ${
                                active ? 'text-accent-ink' : 'text-muted-foreground/60'
                              }`}
                            >
                              {step.num}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`h-px transition-all duration-300 ${
                                active ? 'w-6 bg-accent' : 'w-3 bg-border'
                              }`}
                            />
                            <span className="truncate">{step.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </ScrollReveal>
              </div>

              <div className="flex flex-col gap-5">
                {content.processSection.steps.map((step, idx) => {
                  const active = activeProcessStep === idx;
                  return (
                    <ScrollReveal key={step.num} delay={idx * 90}>
                      <div
                        ref={(el) => {
                          stepRefs.current[idx] = el;
                        }}
                        data-step-idx={idx}
                        className={`group relative flex flex-col gap-4 overflow-hidden rounded-[24px] border p-7 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 sm:flex-row sm:items-start sm:gap-8 sm:p-8 ${
                          active
                            ? 'border-accent/55 bg-card/95 shadow-[0_24px_60px_-34px_color-mix(in_srgb,var(--accent)_35%,transparent)]'
                            : 'border-foreground/[0.08] bg-card/92 hover:border-foreground/20'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-accent/70 to-transparent transition-opacity duration-300 ${
                            active ? 'opacity-100' : 'opacity-40 group-hover:opacity-90'
                          }`}
                        />
                        <span className="font-mono text-2xl font-medium tracking-tight text-accent-ink tabular-nums sm:pt-0.5">
                          {step.num}
                        </span>
                        <div>
                          <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground">
                            {step.title}
                          </h3>
                          <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            </div>
          </section>

          <PricingSection
            content={content}
            onSelectTier={(tierName) => setSelectedPackage(tierName)}
          />

          <FaqAndContactSection
            content={content}
            lang={lang}
            selectedPackage={selectedPackage}
            onChangeSelectedPackage={setSelectedPackage}
          />
        </div>

        <ClosingStageAndFooter
          content={content}
          lang={lang}
          onChangeLang={setLang}
          isDark={isDark}
          onToggleDark={() => setIsDark((prev) => !prev)}
          accent={accent}
          closingProgressRef={closingProgressRef}
        />
      </main>
    </div>
  );
}
