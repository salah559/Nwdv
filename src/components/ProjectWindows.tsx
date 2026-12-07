import { ExternalLink, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Lang, ProjectCaseStudy, StudioContent } from '../data/novawebData';
import { CLIENT_MARKS, NOVAWEB_CONTACT } from '../data/novawebData';
import { ScrollReveal } from './ScrollReveal';

function ProjectCardShell({ children }: { children: ReactNode }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0, mx: 50, my: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      x: -(py - 0.5) * 5.5,
      y: (px - 0.5) * 5.5,
      mx: px * 100,
      my: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt((prev) => ({ ...prev, x: 0, y: 0, active: false }));
  };

  return (
    <div
      className="[perspective:1200px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="group/card relative flex flex-col overflow-hidden rounded-[24px] border border-foreground/[0.08] bg-card/95 shadow-[0_24px_60px_-36px_rgb(0_0_0/0.18)] dark:shadow-[0_36px_80px_-40px_rgb(0_0_0/0.55)] transition-[border-color,transform,box-shadow] duration-300 ease-out will-change-transform hover:border-accent/50 hover:shadow-[0_32px_80px_-32px_color-mix(in_srgb,var(--accent)_28%,transparent)]"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(${tilt.active ? '-4px' : '0px'})`,
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${tilt.mx}% ${tilt.my}%, color-mix(in srgb, var(--accent) 12%, transparent), transparent 60%)`,
          }}
        />
        {children}
      </div>
    </div>
  );
}

interface ProjectWindowsProps {
  content: StudioContent;
  lang: Lang;
  onSelectProjectForBrief: (projectTitle: string) => void;
}

type ProjectFilter = 'all' | 'commerce' | 'corporate';

export function ProjectWindows({ content, lang, onSelectProjectForBrief }: ProjectWindowsProps) {
  const [activeCaseStudy, setActiveCaseStudy] = useState<ProjectCaseStudy | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<ProjectFilter>('all');
  const projectsGridRef = useRef<HTMLUListElement>(null);
  const [parallaxOffset, setParallaxOffset] = useState(0);

  const isRtl = lang === 'ar';
  const marqueeAnim = isRtl ? 'animate-marquee-rtl' : 'animate-marquee-ltr';

  const filterLabels = useMemo(
    () =>
      lang === 'ar'
        ? { all: 'جميع المشاريع', commerce: 'متاجر إلكترونية', corporate: 'مواقع شركات وثقافة' }
        : lang === 'fr'
          ? { all: 'Tous les projets', commerce: 'E-Commerce', corporate: 'Entreprise & Culture' }
          : { all: 'All Projects', commerce: 'E-Commerce', corporate: 'Corporate & Culture' },
    [lang],
  );

  const visibleProjects = useMemo(() => {
    if (filter === 'all') return content.projectsSection.items;
    if (filter === 'commerce') {
      return content.projectsSection.items.filter(
        (p) => p.id === 'bilalquincaillerie' || p.id === 'prodeals',
      );
    }
    return content.projectsSection.items.filter((p) => p.id === 'nilvia' || p.id === 'lakasbarts');
  }, [content.projectsSection.items, filter]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const el = projectsGridRef.current;
      if (!el || window.innerWidth < 640 || visibleProjects.length < 2) {
        setParallaxOffset(0);
        return;
      }
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const vh = window.innerHeight;
      const normalized = Math.max(-1, Math.min(1, (center - vh / 2) / vh));
      const next = Math.round(normalized * 22);
      setParallaxOffset((prev) => (Math.abs(prev - next) < 1 ? prev : next));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [visibleProjects.length]);

  return (
    <>
      {/* Trusted / Projects Marquee Strip */}
      <ScrollReveal variant="fade">
        <section aria-label={content.trustedLabel} className="pt-16 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10">
            <p className="text-center text-xs font-medium tracking-wide text-muted-foreground">
              {content.trustedLabel}
            </p>
          </div>
          <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
            <div className={`flex w-max items-center ${marqueeAnim}`}>
              {[...CLIENT_MARKS, ...CLIENT_MARKS].map((brand, i) => (
                <div key={`${brand}-${i}`} className="flex items-center px-8 sm:px-12">
                  <span className="text-lg font-semibold tracking-tight text-foreground/45 whitespace-nowrap">
                    {brand}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Real Novaweb Projects 2x2 Window Cards */}
      <section id="projects" aria-labelledby="projects-title" className="scroll-mt-24 pb-24 sm:pb-36">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10">
          <ScrollReveal>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <h2
                  id="projects-title"
                  className="text-[clamp(2rem,4vw,3.5rem)] font-normal leading-[1.12] tracking-[-0.035em] text-balance text-foreground"
                >
                  {content.projectsSection.heading}
                </h2>
                <p className="mt-4 text-[16px] leading-relaxed text-pretty text-muted-foreground">
                  {content.projectsSection.subheading}
                </p>
              </div>

              {/* Clean Segmented Filter Tabs */}
              <div
                className="inline-flex self-start rounded-xl bg-muted/95 p-1 lg:self-auto"
                role="group"
                aria-label="Filter projects"
              >
                {(['all', 'commerce', 'corporate'] as ProjectFilter[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`h-9 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      filter === key
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {filterLabels[key]}
                  </button>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ul ref={projectsGridRef} className="mt-12 grid gap-x-8 gap-y-14 sm:mt-16 sm:grid-cols-2">
            {visibleProjects.map((project, idx) => {
              const isOddCol = idx % 2 === 1;
              return (
                <li
                  key={project.id}
                  className="flex flex-col will-change-transform"
                  style={
                    isOddCol && parallaxOffset !== 0
                      ? { transform: `translate3d(0, ${parallaxOffset}px, 0)` }
                      : undefined
                  }
                >
                  <ScrollReveal delay={(idx % 2) * 100}>
                    <ProjectCardShell>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-accent/65 to-transparent opacity-60 transition-opacity duration-300 group-hover/card:opacity-100"
                      />

                      {/* Browser Window Header */}
                      <div className="flex h-11 shrink-0 items-center justify-between border-b border-foreground/[0.06] px-4">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="size-2.5 shrink-0 rounded-full bg-rose-400/75 transition-transform duration-300 group-hover/card:scale-110" />
                          <span className="size-2.5 shrink-0 rounded-full bg-amber-400/75 transition-transform duration-300 delay-75 group-hover/card:scale-110" />
                          <span className="size-2.5 shrink-0 rounded-full bg-emerald-400/75 transition-transform duration-300 delay-150 group-hover/card:scale-110" />
                          <span dir="ltr" className="ms-3 text-[12px] font-mono text-muted-foreground truncate">
                            {project.domainLabel}
                          </span>
                        </div>
                        <span className="text-[12px] font-mono text-muted-foreground tabular-nums shrink-0">
                          {project.year}
                        </span>
                      </div>

                      {/* Real Project Screenshot */}
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative block aspect-[16/9] w-full overflow-hidden bg-muted"
                      >
                        {failedImages[project.id] ? (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-muted to-accent-soft p-6 text-center">
                            <p className="text-lg font-semibold text-foreground">{project.title}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{project.domainLabel}</p>
                          </div>
                        ) : (
                          <>
                            <img
                              src={project.image}
                              alt={project.title}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [project.id]: true,
                                }))
                              }
                              className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.03]"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-end bg-gradient-to-t from-black/65 via-black/15 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
                            >
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md translate-y-1 transition-transform duration-300 group-hover/card:translate-y-0">
                                <span>{content.projectsSection.visitLabel}</span>
                                <ExternalLink className="size-3.5" />
                              </span>
                            </span>
                          </>
                        )}
                      </a>
                    </ProjectCardShell>

                    {/* Project Info + Direct Visit Button */}
                    <div className="mt-5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{project.year}</span>
                        </div>
                        <h3 className="mt-1.5 text-xl font-medium tracking-[-0.02em] text-foreground">
                          {project.title}
                        </h3>
                        <p className="mt-2 max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground">
                          {project.description}
                        </p>
                      </div>

                      <div className="mt-1 flex shrink-0 flex-col items-end gap-2">
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-medium text-background whitespace-nowrap shrink-0 transition-transform duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <span>{content.projectsSection.visitLabel}</span>
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setActiveCaseStudy(project)}
                          className="text-xs font-medium text-muted-foreground hover:text-foreground underline underline-offset-4"
                        >
                          {content.projectsSection.detailsLabel}
                        </button>
                      </div>
                    </div>
                  </ScrollReveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Case Study Detail Modal */}
      {activeCaseStudy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          onClick={() => setActiveCaseStudy(null)}
        >
          <div
            className="w-full max-w-xl rounded-[28px] border border-border bg-card p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-accent-ink">
                  {activeCaseStudy.category} · {activeCaseStudy.year}
                </p>
                <h3 id="modal-project-title" className="mt-1.5 text-2xl font-medium tracking-tight text-foreground">
                  {activeCaseStudy.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCaseStudy(null)}
                aria-label={content.projectsSection.closeModal}
                className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-border aspect-[16/9] bg-muted">
              <img
                src={activeCaseStudy.image}
                alt={activeCaseStudy.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{activeCaseStudy.description}</p>

            <div className="mt-5">
              <p className="text-xs font-medium text-muted-foreground">
                {content.projectsSection.deliverablesLabel}
              </p>
              <ul className="mt-2.5 space-y-1.5 text-sm text-foreground">
                {activeCaseStudy.deliverables.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <a
                href={activeCaseStudy.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                <span>{content.projectsSection.visitLabel}</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
              <a
                href={`${NOVAWEB_CONTACT.whatsappBase}?text=${encodeURIComponent(
                  `مرحباً Novaweb، أرغب في موقع مشابه لمشروع: ${activeCaseStudy.title}`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSelectProjectForBrief(activeCaseStudy.title)}
                className="inline-flex h-11 items-center rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground hover:bg-muted"
              >
                {content.projectsSection.requestSimilar}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
