import { useEffect, useRef, useState } from 'react';
import type { Lang, StudioContent } from '../data/novawebData';
import { NovawebLogo } from './NovawebLogo';

interface CenterFlowProjectsProps {
  content: StudioContent;
  lang: Lang;
}

const NODE_POSITIONS = [
  { x: 18, y: 22, curveX: 34, curveY: 22 },
  { x: 82, y: 22, curveX: 66, curveY: 22 },
  { x: 18, y: 78, curveX: 34, curveY: 78 },
  { x: 82, y: 78, curveX: 66, curveY: 78 },
];

export function CenterFlowProjects({ content }: CenterFlowProjectsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(el.offsetHeight - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const next = Math.min(1, Math.max(0, scrolled / total));
      setProgress((prev) => (Math.abs(prev - next) < 0.005 ? prev : next));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const projects = content.projectsSection.items.slice(0, 4);
  const hubScale = 1.45 - Math.min(1, progress * 2) * 0.45;
  const lineProgress = Math.min(1, Math.max(0, (progress - 0.1) / 0.55));
  const cardsProgress = Math.min(1, Math.max(0, (progress - 0.25) / 0.55));

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-title"
      className="relative min-h-[175vh] scroll-mt-24 py-16 sm:py-24"
    >
      <div className="sticky top-20 mx-auto flex min-h-[calc(100vh-6rem)] w-full max-w-[1200px] flex-col justify-center px-5 sm:px-8 lg:px-10">
        <div className="mb-8 text-center">
          <h2
            id="projects-title"
            className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl"
          >
            {content.projectsSection.heading}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
            {content.projectsSection.subheading}
          </p>
        </div>

        {/* Desktop Center-Flow Network */}
        <div className="relative hidden md:block h-[540px] w-full rounded-3xl border border-border/60 bg-card/40 backdrop-blur-md overflow-hidden shadow-sm">
          {/* SVG Flow Lines */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="centerFlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.15" />
                <stop offset="50%" stopColor="var(--accent, #10b981)" stopOpacity="0.85" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            {projects.map((project, idx) => {
              const pos = NODE_POSITIONS[idx];
              if (!pos) return null;
              const d = `M 50 50 Q ${pos.curveX} 50 ${pos.x} ${pos.y}`;
              return (
                <g key={project.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.1"
                    strokeWidth="0.35"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="url(#centerFlowGrad)"
                    strokeWidth="0.55"
                    strokeDasharray="100"
                    strokeDashoffset={100 - lineProgress * 100}
                    style={{ transition: 'stroke-dashoffset 80ms linear' }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Center Logo Hub */}
          <div
            className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
            style={{
              transform: `translate(-50%, -50%) scale(${hubScale})`,
              transition: 'transform 80ms linear',
            }}
          >
            <div className="relative flex size-24 items-center justify-center rounded-3xl border border-accent/50 bg-background/95 shadow-[0_0_50px_-10px_var(--accent,#10b981)] backdrop-blur-xl">
              <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-accent/15 blur-xl" />
              <NovawebLogo className="relative size-12" />
            </div>
          </div>

          {/* Connected Project Nodes */}
          {projects.map((project, idx) => {
            const pos = NODE_POSITIONS[idx];
            if (!pos) return null;
            const stagger = Math.min(1, Math.max(0, (cardsProgress - idx * 0.1) / 0.6));
            return (
              <a
                key={project.id}
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group absolute z-10 w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border/80 bg-background/85 p-2.5 shadow-md backdrop-blur-md transition-all duration-300 hover:-translate-y-[54%] hover:border-accent/60 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-ring"
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  opacity: stagger,
                  transform: `translate(-50%, -50%) scale(${0.88 + stagger * 0.12})`,
                }}
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-muted">
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {project.title}
                  </span>
                  <span className="text-[11px] font-medium text-accent opacity-80 group-hover:opacity-100">
                    ↗
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {/* Mobile Center-Flow Grid */}
        <div className="flex flex-col items-center gap-6 md:hidden">
          <div className="flex size-16 items-center justify-center rounded-2xl border border-border bg-background/90 shadow-md ring-1 ring-accent/30">
            <NovawebLogo className="size-9" />
          </div>
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
            {projects.map((project) => (
              <a
                key={project.id}
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-border/80 bg-background/85 p-3 shadow-sm transition-all hover:border-accent/60"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-muted">
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between px-1">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {project.title}
                  </span>
                  <span className="text-xs text-accent">↗</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
