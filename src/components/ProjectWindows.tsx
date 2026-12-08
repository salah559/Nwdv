import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon, CheckmarkCircle02Icon, ViewIcon } from '@hugeicons/core-free-icons';
import { useEffect, useRef, useState } from 'react';
import type { ProjectCaseStudy, StudioContent } from '../data/novawebData';
import { scrollToSection } from '../utils/scrollToSection';

interface ProjectWindowsProps {
  content: StudioContent;
  hubProgressRef: React.RefObject<number>;
  featuredProjects?: ProjectCaseStudy[] | null;
  onOpenProject: (project: ProjectCaseStudy) => void;
  onOpenAllProjects?: () => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 0.0001));
  return t * t * (3 - 2 * t);
};

interface ProjectNodeCardProps {
  project: ProjectCaseStudy;
  revealT: number;
  highlighted?: boolean;
  visitLabel: string;
  detailsLabel: string;
  onOpenProject: (project: ProjectCaseStudy) => void;
}

function ProjectNodeCard({
  project,
  revealT,
  highlighted = false,
  visitLabel,
  detailsLabel,
  onOpenProject,
}: ProjectNodeCardProps) {
  const [imgError, setImgError] = useState(false);
  const scale = 0.88 + 0.12 * revealT;
  const translateY = (1 - revealT) * 14;

  return (
    <div
      role="button"
      tabIndex={revealT > 0.45 ? 0 : -1}
      onClick={() => onOpenProject(project)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenProject(project);
        }
      }}
      aria-label={`${project.title} — ${detailsLabel}`}
      style={{
        opacity: revealT,
        transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
        pointerEvents: revealT > 0.45 ? 'auto' : 'none',
      }}
      className={`group relative block w-[240px] cursor-pointer overflow-hidden rounded-[18px] border bg-card p-3 text-start transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 lg:w-[276px] lg:p-3.5 ${
        highlighted
          ? 'border-accent/55 shadow-[0_0_32px_-8px_color-mix(in_srgb,var(--accent)_42%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.35)]'
          : 'border-foreground/[0.10] shadow-[0_18px_40px_-26px_rgb(0_0_0/0.3)] hover:border-accent/60 hover:shadow-[0_0_34px_-8px_color-mix(in_srgb,var(--accent)_44%,transparent),0_20px_42px_-24px_rgb(0_0_0/0.35)]'
      }`}
    >
      {/* Subtle top emerald sheen */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-4 top-0 h-px bg-linear-to-r from-transparent via-accent/70 to-transparent transition-opacity duration-300 ${
          highlighted ? 'opacity-90' : 'opacity-25 group-hover:opacity-100'
        }`}
      />

      {/* Project Screenshot Thumbnail */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[11px] border border-foreground/[0.06] bg-muted">
        {imgError ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-linear-to-br from-muted to-accent-soft p-2 text-center">
            <span className="text-xs font-semibold text-foreground">{project.title}</span>
            <span className="mt-0.5 text-[10px] font-mono text-muted-foreground">
              {project.domainLabel}
            </span>
          </div>
        ) : (
          <img
            src={project.image}
            alt={project.title}
            loading="eager"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
              project.id === 'ambadhesifs' ? 'object-center' : 'object-top'
            }`}
          />
        )}

        <span className="pointer-events-none absolute bottom-1.5 start-1.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-medium text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
          <HugeiconsIcon icon={ViewIcon} size={11} strokeWidth={2} />
          <span>{detailsLabel}</span>
        </span>
      </div>

      {/* Category & Stack Metadata (Unboxed with separators) */}
      <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5 text-[10.5px] text-muted-foreground">
        <span className="truncate font-medium text-accent-ink">
          {project.category.split('(')[0].trim()}
        </span>
        <span dir="ltr" className="shrink-0 font-mono">
          {project.year}
        </span>
      </div>

      {/* Project Name + Summary + External Action */}
      <div className="mt-1 flex items-center justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h3 className="truncate text-[14.5px] font-semibold tracking-[-0.015em] text-foreground">
            {project.title}
          </h3>
          <p dir="ltr" className="truncate font-mono text-[10.5px] text-muted-foreground">
            {project.domainLabel}
          </p>
        </div>
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} — ${visitLabel}`}
          title={visitLabel}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-foreground/10 bg-muted/70 text-foreground/75 transition-all duration-300 hover:border-accent/50 hover:bg-accent-soft hover:text-accent-ink"
        >
          <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={2} />
        </a>
      </div>

      <p className="mt-1.5 line-clamp-1 px-0.5 text-[11.5px] text-muted-foreground">
        {project.deliverables[0]}
      </p>
    </div>
  );
}

export function ProjectWindows({
  content,
  hubProgressRef,
  featuredProjects = null,
  onOpenProject,
  onOpenAllProjects,
}: ProjectWindowsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [manualMobileIdx, setManualMobileIdx] = useState<number | null>(null);

  const projects = (featuredProjects !== null ? featuredProjects : content.projectsSection.items).slice(0, 3);
  const pNilvia = projects[0];
  const pAmbAdhesifs = projects[1];
  const pLakasbarts = projects[2];
  const studioCard = content.projectsSection.studioCard;

  useEffect(() => {
    const updateScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);

      const raw = clamp01(-rect.top / totalScrollable);
      hubProgressRef.current = raw;
      setProgress((prev) => (Math.abs(prev - raw) < 0.002 ? prev : raw));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [hubProgressRef]);

  const retractNodes = 1 - smoothstep(0.86, 0.96, progress);
  const retractBranches = 1 - smoothstep(0.88, 0.98, progress);
  const retractShell = 1 - smoothstep(0.9, 1.0, progress);

  const hubShellT = smoothstep(0.08, 0.3, progress) * retractShell;
  const headerT = smoothstep(0.12, 0.34, progress) * retractNodes;
  const portT = smoothstep(0.16, 0.32, progress) * retractShell;

  const branchTopT = smoothstep(0.22, 0.5, progress) * retractBranches;
  const branchBottomT = smoothstep(0.28, 0.58, progress) * retractBranches;

  const topNodesT = smoothstep(0.38, 0.64, progress) * retractNodes;
  const bottomNodesT = smoothstep(0.46, 0.72, progress) * retractNodes;

  // Mobile showcase advances through featured projects on scroll unless manually tapped
  const safeCount = Math.max(projects.length, 1);
  const scrollMobileIdx = Math.min(
    safeCount - 1,
    Math.max(0, Math.floor(clamp01((progress - 0.32) / 0.48) * safeCount)),
  );
  const activeMobileIdx = Math.min(manualMobileIdx !== null ? manualMobileIdx : scrollMobileIdx, safeCount - 1);
  const activeMobileProject = projects[activeMobileIdx];
  const mobileCardT = smoothstep(0.22, 0.44, progress) * retractNodes;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="projects-title"
      className="pointer-events-none relative z-10 -mt-[100svh] h-[270svh] bg-transparent text-foreground"
    >
      {/* Anchor target positioned dead-center in the 100% bloomed plateau */}
      <div
        id="projects"
        aria-hidden="true"
        className="pointer-events-none absolute top-[132svh] h-px w-px scroll-mt-0"
      />

      {/* Transparent sticky viewport overlay aligned pixel-for-pixel over the fixed WebGL Logo */}
      <div className="pointer-events-none sticky top-0 h-svh min-h-[540px] overflow-hidden bg-transparent">
        {/* DESKTOP & TABLET (md+): Symmetrical 4-Quadrant Hub around WebGL Logo */}
        <div
          className="pointer-events-none absolute inset-x-0 top-18 z-30 mx-auto hidden w-full max-w-[1200px] px-8 md:block lg:px-10"
          style={{
            opacity: headerT,
            transform: `translate3d(0, ${((1 - headerT) * -14).toFixed(1)}px, 0)`,
            visibility: headerT < 0.02 ? 'hidden' : 'visible',
          }}
        >
          <div className="flex flex-row items-end justify-between gap-10">
            <h2
              id="projects-title"
              className="max-w-[20ch] text-[clamp(1.55rem,2.8vw,2.5rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
            >
              {content.projectsSection.heading}
            </h2>
            <p className="max-w-[38ch] text-[13.5px] leading-relaxed text-pretty text-muted-foreground">
              {content.projectsSection.subheading}
            </p>
          </div>
        </div>

        <div
          dir="ltr"
          className="pointer-events-none absolute inset-0 hidden items-center justify-center px-4 md:flex"
        >
          <div className="relative h-[470px] w-full max-w-[1160px] lg:h-[520px]">
            {/* Scroll-Drawn 4-Quadrant SVG Circuit Branches & Connector Ports */}
            <svg
              viewBox="0 0 1200 500"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              {/* Top-Left Branch -> Nilvia */}
              <path
                d="M 546 226 C 460 226, 430 124, 358 124"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="5.5"
                strokeLinecap="round"
                opacity={0.14 * branchTopT}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />
              <path
                d="M 546 226 C 460 226, 430 124, 358 124"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                strokeLinecap="round"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />

              {/* Bottom-Left Branch -> Lakasbarts */}
              <path
                d="M 546 274 C 460 274, 430 376, 358 376"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="5.5"
                strokeLinecap="round"
                opacity={0.14 * branchBottomT}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchBottomT}
              />
              <path
                d="M 546 274 C 460 274, 430 376, 358 376"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                strokeLinecap="round"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchBottomT}
              />

              {/* Top-Right Flagship Branch -> AMB Adhésifs (Gluesta) */}
              <path
                d="M 654 226 C 740 226, 770 124, 842 124"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeLinecap="round"
                opacity={0.18 * branchTopT}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />
              <path
                d="M 654 226 C 740 226, 770 124, 842 124"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2"
                strokeLinecap="round"
                opacity={0.92}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />

              {/* Bottom-Right Branch -> Studio Capabilities & Services Bridge */}
              <path
                d="M 654 274 C 740 274, 770 376, 842 376"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="5.5"
                strokeLinecap="round"
                opacity={0.14 * branchBottomT}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchBottomT}
              />
              <path
                d="M 654 274 C 740 274, 770 376, 842 376"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                strokeLinecap="round"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchBottomT}
              />

              {[
                { x: 546, y: 226 },
                { x: 546, y: 274 },
                { x: 654, y: 226 },
                { x: 654, y: 274 },
              ].map((port, idx) => (
                <g key={`port-${idx}`} opacity={portT}>
                  <circle cx={port.x} cy={port.y} r="4.5" fill="var(--accent)" opacity="0.26" />
                  <circle cx={port.x} cy={port.y} r="2.4" fill="var(--accent)" />
                </g>
              ))}

              {[
                { cx: 358, cy: 124, vis: branchTopT > 0.86 ? 1 : 0 },
                { cx: 358, cy: 376, vis: branchBottomT > 0.86 ? 1 : 0 },
                { cx: 842, cy: 124, vis: branchTopT > 0.86 ? 1 : 0 },
                { cx: 842, cy: 376, vis: branchBottomT > 0.86 ? 1 : 0 },
              ].map((tip, i) => (
                <g key={`tip-${i}`} style={{ opacity: tip.vis, transition: 'opacity 220ms ease' }}>
                  <circle cx={tip.cx} cy={tip.cy} r="5.5" fill="var(--accent)" opacity="0.28" />
                  <circle cx={tip.cx} cy={tip.cy} r="2.8" fill="var(--accent)" />
                </g>
              ))}
            </svg>

            {/* Transparent Hub Frame + Concentric Stepped Rings framing the REAL WebGL Screen Logo */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
              {[1, 2, 3, 4].map((ringIdx) => {
                const pad = ringIdx * 24;
                const ringOpacity = hubShellT * (0.36 - ringIdx * 0.068);
                return (
                  <span
                    key={ringIdx}
                    aria-hidden="true"
                    style={{
                      width: `${104 + pad}px`,
                      height: `${104 + pad}px`,
                      opacity: ringOpacity,
                      transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * hubShellT})`,
                    }}
                    className="absolute left-1/2 top-1/2 rounded-[26px] border border-accent/65"
                  />
                );
              })}

              <div
                style={{
                  opacity: hubShellT,
                  transform: `scale(${0.92 + 0.08 * hubShellT})`,
                }}
                className="relative size-[104px] rounded-[22px] border border-accent/50 bg-transparent shadow-[0_0_42px_-6px_color-mix(in_srgb,var(--accent)_42%,transparent),0_18px_46px_-22px_rgb(0_0_0/0.35)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[22px] bg-[radial-gradient(circle_at_50%_50%,transparent_48%,color-mix(in_srgb,var(--accent)_14%,transparent)_100%)]"
                />
              </div>
            </div>

            {pNilvia && (
              <div
                dir={content.dir}
                className="absolute left-[18.5%] top-[24%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pNilvia}
                  revealT={topNodesT}
                  visitLabel={content.projectsSection.visitLabel}
                  detailsLabel={content.projectsSection.detailsLabel}
                  onOpenProject={onOpenProject}
                />
              </div>
            )}

            {pLakasbarts && (
              <div
                dir={content.dir}
                className="absolute left-[18.5%] top-[76%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pLakasbarts}
                  revealT={bottomNodesT}
                  visitLabel={content.projectsSection.visitLabel}
                  detailsLabel={content.projectsSection.detailsLabel}
                  onOpenProject={onOpenProject}
                />
              </div>
            )}

            {pAmbAdhesifs && (
              <div
                dir={content.dir}
                className="absolute left-[81.5%] top-[24%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pAmbAdhesifs}
                  revealT={topNodesT}
                  highlighted
                  visitLabel={content.projectsSection.visitLabel}
                  detailsLabel={content.projectsSection.detailsLabel}
                  onOpenProject={onOpenProject}
                />
              </div>
            )}

            {/* Bottom-Right Quadrant: Studio Impact & Direct Services Bridge */}
            <div
              dir={content.dir}
              style={{
                opacity: bottomNodesT,
                transform: `translate(-50%, -50%) translate3d(0, ${((1 - bottomNodesT) * 14).toFixed(1)}px, 0) scale(${(0.88 + 0.12 * bottomNodesT).toFixed(3)})`,
                pointerEvents: bottomNodesT > 0.45 ? 'auto' : 'none',
              }}
              className="absolute left-[81.5%] top-[76%] z-20 w-[240px] overflow-hidden rounded-[18px] border border-foreground/[0.10] bg-card p-4 text-start shadow-[0_18px_40px_-26px_rgb(0_0_0/0.3)] lg:w-[276px]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-accent/65 to-transparent"
              />
              <p className="text-[11px] font-medium text-accent-ink">{studioCard.kicker}</p>
              <h3 className="mt-1 text-[14.5px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
                {studioCard.title}
              </h3>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                {studioCard.summary}
              </p>

              <ul className="mt-2.5 space-y-1 border-t border-border pt-2.5">
                {studioCard.metrics.map((m) => (
                  <li key={m} className="flex items-center gap-1.5 text-[11.5px] font-medium text-foreground">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} size={13} strokeWidth={2} className="shrink-0 text-accent" />
                    <span className="truncate">{m}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-col gap-1.5">
                {onOpenAllProjects && (
                  <button
                    type="button"
                    onClick={onOpenAllProjects}
                    className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-foreground px-3 text-[11.5px] font-medium text-background transition-opacity hover:opacity-90"
                  >
                    <span>{content.hero.seeInAction}</span>
                    <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} strokeWidth={2} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => scrollToSection('#services')}
                  className={`inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full px-3 text-[11.5px] font-medium transition-opacity hover:opacity-90 ${
                    onOpenAllProjects
                      ? 'border border-border bg-background text-foreground'
                      : 'bg-foreground text-background'
                  }`}
                >
                  <span>{studioCard.ctaLabel}</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* DEDICATED MOBILE (< md): Unified 19% Hub Crown + Interactive Showcase Deck */}
        <div className="pointer-events-none absolute inset-0 md:hidden">
          <div
            className="pointer-events-none absolute left-1/2 top-[19%] z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ opacity: hubShellT }}
          >
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 h-px w-[220px] -translate-x-1/2 -translate-y-1/2 bg-linear-to-r from-transparent via-accent/45 to-transparent"
            />
            <span
              aria-hidden="true"
              style={{ width: '70px', height: '70px', opacity: hubShellT * 0.28 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[18px] border border-accent/65"
            />
            <div className="relative size-[56px] rounded-[15px] border border-accent/55 bg-transparent shadow-[0_0_28px_-6px_color-mix(in_srgb,var(--accent)_44%,transparent)]" />
          </div>

          <div className="absolute inset-x-0 top-[calc(19%+28px)] bottom-12 z-20 mx-auto flex w-full max-w-[410px] flex-col items-center px-4">
            <svg viewBox="0 0 120 22" aria-hidden="true" className="h-[18px] w-24 shrink-0 overflow-visible">
              <path
                d="M 60 0 L 60 20"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />
              <circle cx="60" cy="20" r="2.6" fill="var(--accent)" opacity={branchTopT > 0.75 ? 1 : 0} />
            </svg>

            <h2
              className="text-center text-[17px] font-semibold tracking-tight text-foreground"
              style={{ opacity: headerT }}
            >
              {content.projectsSection.heading}
            </h2>

            {/* Mobile Dynamic Featured Project Tab Switcher + All Projects Shortcut */}
            <div
              className="mt-2.5 flex w-full items-center gap-1.5"
              style={{ opacity: mobileCardT, pointerEvents: mobileCardT > 0.35 ? 'auto' : 'none' }}
            >
              {projects.length > 0 && (
                <div
                  className={`grid flex-1 gap-1 rounded-xl bg-muted/95 p-1 ${
                    projects.length === 1 ? 'grid-cols-1' : projects.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {projects.map((p, idx) => {
                    const isActive = idx === activeMobileIdx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setManualMobileIdx(idx)}
                        className={`h-8 truncate rounded-lg px-2 text-[11.5px] font-medium transition-colors ${
                          isActive
                            ? 'bg-card text-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {p.title.split('(')[0].trim()}
                      </button>
                    );
                  })}
                </div>
              )}
              {onOpenAllProjects && (
                <button
                  type="button"
                  onClick={onOpenAllProjects}
                  aria-label={content.hero.seeInAction}
                  title={content.hero.seeInAction}
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-xs"
                >
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={15} strokeWidth={2} />
                </button>
              )}
            </div>

            {/* Spacious Flagship Project Showcase Card */}
            {activeMobileProject && (
              <div
                style={{
                  opacity: mobileCardT,
                  transform: `translate3d(0, ${((1 - mobileCardT) * 12).toFixed(1)}px, 0)`,
                  pointerEvents: mobileCardT > 0.35 ? 'auto' : 'none',
                }}
                className="mt-2.5 flex min-h-0 w-full flex-1 flex-col justify-between overflow-y-auto rounded-[22px] border border-accent/45 bg-card p-3 shadow-[0_18px_46px_-24px_rgb(0_0_0/0.4)]"
              >
                <div>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onOpenProject(activeMobileProject)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenProject(activeMobileProject);
                      }
                    }}
                    className="relative aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-2xl border border-foreground/[0.07] bg-muted"
                  >
                    <img
                      src={activeMobileProject.image}
                      alt={activeMobileProject.title}
                      loading="eager"
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${
                        activeMobileProject.id === 'ambadhesifs' ? 'object-center' : 'object-top'
                      }`}
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span className="truncate font-medium text-accent-ink">
                      {activeMobileProject.category}
                    </span>
                    <span dir="ltr" className="shrink-0 font-mono">
                      {activeMobileProject.domainLabel}
                    </span>
                  </div>

                  <h3 className="mt-1 text-base font-semibold tracking-tight text-foreground">
                    {activeMobileProject.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {activeMobileProject.description}
                  </p>

                  <ul className="mt-2 space-y-1 border-t border-border pt-2">
                    {activeMobileProject.deliverables.slice(0, 2).map((deliv) => (
                      <li key={deliv} className="flex items-start gap-1.5 text-[11px] text-foreground/85">
                        <HugeiconsIcon icon={CheckmarkCircle02Icon} size={13} strokeWidth={2} className="mt-0.5 shrink-0 text-accent" />
                        <span className="line-clamp-1">{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenProject(activeMobileProject)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-muted/70 px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <HugeiconsIcon icon={ViewIcon} size={14} strokeWidth={2} />
                    <span>{content.projectsSection.detailsLabel}</span>
                  </button>
                  <a
                    href={activeMobileProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
                  >
                    <span className="truncate">{content.projectsSection.visitLabel}</span>
                    <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={2} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
