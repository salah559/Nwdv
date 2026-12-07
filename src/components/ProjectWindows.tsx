import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { useEffect, useRef, useState } from 'react';
import type { ProjectCaseStudy, StudioContent } from '../data/novawebData';

interface ProjectWindowsProps {
  content: StudioContent;
  hubProgressRef: React.RefObject<number>;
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
  compact?: boolean;
  widePreview?: boolean;
}

function ProjectNodeCard({
  project,
  revealT,
  highlighted = false,
  visitLabel,
  compact = false,
  widePreview = false,
}: ProjectNodeCardProps) {
  const [imgError, setImgError] = useState(false);
  const scale = 0.86 + 0.14 * revealT;
  const translateY = (1 - revealT) * 14;

  return (
    <a
      href={project.liveUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${project.title} — ${visitLabel}`}
      style={{
        opacity: revealT,
        transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
        pointerEvents: revealT > 0.45 ? 'auto' : 'none',
      }}
      className={`group relative block overflow-hidden rounded-[18px] border bg-card text-start transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 ${
        compact ? 'w-full p-2' : 'w-[196px] lg:w-[228px] p-2.5 lg:p-3'
      } ${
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
      <div
        className={`relative w-full overflow-hidden rounded-[11px] border border-foreground/[0.06] bg-muted ${
          compact ? (widePreview ? 'h-[70px]' : 'h-14') : 'aspect-[16/10]'
        }`}
      >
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
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
              widePreview || project.id === 'ambadhesifs' ? 'object-center' : 'object-top'
            }`}
          />
        )}
      </div>

      {/* Project Name + Domain + Direct External Action */}
      <div className={`${compact ? 'mt-1.5 px-0.5' : 'mt-2.5 px-1 pb-0.5'} flex items-center justify-between gap-2`}>
        <div className="min-w-0">
          <h3 className={`truncate font-semibold tracking-[-0.015em] text-foreground ${compact ? 'text-[12.5px]' : 'text-[14px]'}`}>
            {project.title}
          </h3>
          <p
            dir="ltr"
            className={`truncate font-mono text-muted-foreground ${compact ? 'text-[10px]' : 'text-[11px]'}`}
          >
            {project.domainLabel}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center justify-center rounded-full border border-foreground/10 bg-muted/70 text-foreground/75 transition-all duration-300 group-hover:border-accent/50 group-hover:bg-accent-soft group-hover:text-accent-ink ${
            compact ? 'size-6' : 'size-7'
          }`}
        >
          <HugeiconsIcon icon={ArrowUpRight01Icon} size={compact ? 12 : 14} strokeWidth={2} />
        </span>
      </div>
    </a>
  );
}

export function ProjectWindows({ content, hubProgressRef }: ProjectWindowsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  const projects = content.projectsSection.items;
  const pNilvia = projects[0];
  const pAmbAdhesifs = projects[1];
  const pLakasbarts = projects[2];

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

  // Continuous scroll-driven timeline anchored around the REAL 3D screen Logo (zero logo swap!):
  // 0.00 -> 0.28 : The laptop screen's NW Logo shrinks in place into the central glowing Hub frame
  // 0.08 -> 0.34 : Hub emerald rim, concentric squircle rings, ports & top header bloom around that Logo
  // 0.22 -> 0.62 : Curved emerald Bezier branches grow symmetrically outward from Hub edges
  // 0.44 -> 0.82 : Connected clickable Project Cards unfurl at branch tips
  const retractNodes = 1 - smoothstep(0.86, 0.96, progress);
  const retractBranches = 1 - smoothstep(0.88, 0.98, progress);
  const retractShell = 1 - smoothstep(0.9, 1.0, progress);

  const hubShellT = smoothstep(0.08, 0.3, progress) * retractShell;
  const headerT = smoothstep(0.12, 0.34, progress) * retractNodes;
  const portT = smoothstep(0.16, 0.32, progress) * retractShell;

  const branchTopT = smoothstep(0.22, 0.5, progress) * retractBranches;
  const branchBottomT = smoothstep(0.28, 0.58, progress) * retractBranches;
  const traceCenterT = smoothstep(0.24, 0.54, progress) * retractBranches;

  const topNodesT = smoothstep(0.38, 0.64, progress) * retractNodes;
  const bottomNodesT = smoothstep(0.46, 0.72, progress) * retractNodes;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="projects-title"
      className="pointer-events-none relative z-10 -mt-[100svh] h-[270svh] bg-transparent text-foreground"
    >
      {/* Anchor target positioned dead-center in the 100% bloomed plateau (progress = 0.776) */}
      <div
        id="projects"
        aria-hidden="true"
        className="pointer-events-none absolute top-[132svh] h-px w-px scroll-mt-0"
      />

      {/* Transparent sticky viewport overlay aligned pixel-for-pixel over the fixed WebGL Logo */}
      <div className="pointer-events-none sticky top-0 h-svh min-h-[540px] overflow-hidden bg-transparent">
        {/* Top Editorial Header floating independently so Center Hub remains unobstructed */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[82px] z-30 mx-auto w-full max-w-[1200px] px-5 sm:top-20 sm:px-8 lg:px-10"
          style={{
            opacity: headerT,
            transform: `translate3d(0, ${((1 - headerT) * -14).toFixed(1)}px, 0)`,
            visibility: headerT < 0.02 ? 'hidden' : 'visible',
          }}
        >
          <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between md:gap-10">
            <h2
              id="projects-title"
              className="max-w-[18ch] text-[clamp(1.28rem,3vw,2.65rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
            >
              {content.projectsSection.heading}
            </h2>
            <p className="line-clamp-1 max-w-[34ch] text-[12px] leading-relaxed text-pretty text-muted-foreground sm:line-clamp-none sm:text-[14px]">
              {content.projectsSection.subheading}
            </p>
          </div>
        </div>

        {/* DESKTOP & TABLET (md+): Symmetrical Hub Frame & Curved Emerald Branches around WebGL Logo */}
        <div
          dir="ltr"
          className="pointer-events-none absolute inset-0 hidden items-center justify-center px-4 md:flex"
        >
          <div className="relative h-[450px] w-full max-w-[1140px] lg:h-[500px]">
            {/* Scroll-Drawn SVG Circuit Branches & Connector Ports */}
            <svg
              viewBox="0 0 1200 500"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="trace-fade-left" x1="100%" y1="0%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="trace-fade-right" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Center Horizontal Ambient Left Circuit Trace */}
              <path
                d="M 546 250 L 230 250"
                fill="none"
                stroke="url(#trace-fade-left)"
                strokeWidth="1.5"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - traceCenterT}
              />

              {/* Top-Left Branch -> Nilvia */}
              <path
                d="M 546 226 C 445 226, 405 120, 302 120"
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
                d="M 546 226 C 445 226, 405 120, 302 120"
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
                d="M 546 274 C 445 274, 405 380, 302 380"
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
                d="M 546 274 C 445 274, 405 380, 302 380"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                strokeLinecap="round"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchBottomT}
              />

              {/* Center-Right Flagship Branch -> AMB Adhésifs (Gluesta) */}
              <path
                d="M 654 250 L 882 250"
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
                d="M 654 250 L 882 250"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2"
                strokeLinecap="round"
                opacity={0.92}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />

              {/* Hub Side Connector Ports */}
              {[
                { x: 546, y: 226 },
                { x: 546, y: 274 },
                { x: 654, y: 250 },
              ].map((port, idx) => (
                <g key={`port-${idx}`} opacity={portT}>
                  <circle cx={port.x} cy={port.y} r="4.5" fill="var(--accent)" opacity="0.26" />
                  <circle cx={port.x} cy={port.y} r="2.4" fill="var(--accent)" />
                </g>
              ))}

              {/* Branch Endpoint Glow Dots */}
              {[
                { cx: 302, cy: 120, vis: branchTopT > 0.86 ? 1 : 0 },
                { cx: 302, cy: 380, vis: branchBottomT > 0.86 ? 1 : 0 },
                { cx: 882, cy: 250, vis: branchTopT > 0.86 ? 1 : 0 },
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

              {/* Center Hub Glass Frame — transparent inside so the WebGL laptop Logo shines through */}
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

            {/* 3 Connected Interactive Project Nodes */}
            {pNilvia && (
              <div
                dir={content.dir}
                className="absolute left-[16%] top-[24%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pNilvia}
                  revealT={topNodesT}
                  visitLabel={content.projectsSection.visitLabel}
                />
              </div>
            )}

            {pLakasbarts && (
              <div
                dir={content.dir}
                className="absolute left-[16%] top-[76%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pLakasbarts}
                  revealT={bottomNodesT}
                  visitLabel={content.projectsSection.visitLabel}
                />
              </div>
            )}

            {pAmbAdhesifs && (
              <div
                dir={content.dir}
                className="absolute left-[83%] top-[50%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pAmbAdhesifs}
                  revealT={topNodesT}
                  highlighted
                  visitLabel={content.projectsSection.visitLabel}
                />
              </div>
            )}
          </div>
        </div>

        {/* MOBILE (< md): Hub Frame Locked at (50vw, 34%) -> Forked SVG -> 2+1 Project Nodes */}
        <div className="pointer-events-none absolute inset-0 md:hidden">
          {/* Mobile Center Hub Frame around real WebGL Laptop Logo at exact 34% */}
          <div className="absolute left-1/2 top-[34%] z-10 -translate-x-1/2 -translate-y-1/2">
            {[1, 2].map((ringIdx) => (
              <span
                key={`m-ring-${ringIdx}`}
                aria-hidden="true"
                style={{
                  width: `${72 + ringIdx * 16}px`,
                  height: `${72 + ringIdx * 16}px`,
                  opacity: hubShellT * (0.34 - ringIdx * 0.1),
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[19px] border border-accent/65"
              />
            ))}
            <div
              style={{ opacity: hubShellT, transform: `scale(${0.92 + 0.08 * hubShellT})` }}
              className="relative size-[72px] rounded-[17px] border border-accent/55 bg-transparent shadow-[0_0_32px_-6px_color-mix(in_srgb,var(--accent)_40%,transparent)]"
            />
          </div>

          {/* Fork SVG + Balanced 2+1 Project Cards anchored directly to Hub bottom port */}
          <div className="absolute inset-x-0 top-[calc(34%+36px)] bottom-3 flex flex-col items-center px-4">
            <svg
              viewBox="0 0 340 30"
              aria-hidden="true"
              className="h-5 w-full max-w-[340px] shrink-0 overflow-visible"
            >
              <circle cx="170" cy="2" r="2.8" fill="var(--accent)" opacity={portT} />
              <path
                d="M 170 2 C 170 16, 86 12, 86 28"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />
              <path
                d="M 170 2 L 170 28"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchBottomT}
              />
              <path
                d="M 170 2 C 170 16, 254 12, 254 28"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />
              <circle cx="86" cy="28" r="2.6" fill="var(--accent)" opacity={branchTopT > 0.85 ? 1 : 0} />
              <circle cx="170" cy="28" r="2.6" fill="var(--accent)" opacity={branchBottomT > 0.85 ? 1 : 0} />
              <circle cx="254" cy="28" r="2.6" fill="var(--accent)" opacity={branchTopT > 0.85 ? 1 : 0} />
            </svg>

            <div className="grid w-full max-w-[370px] grid-cols-2 gap-2">
              {pNilvia && (
                <ProjectNodeCard
                  project={pNilvia}
                  revealT={topNodesT}
                  visitLabel={content.projectsSection.visitLabel}
                  compact
                />
              )}
              {pLakasbarts && (
                <ProjectNodeCard
                  project={pLakasbarts}
                  revealT={topNodesT}
                  visitLabel={content.projectsSection.visitLabel}
                  compact
                />
              )}
              {pAmbAdhesifs && (
                <div className="col-span-2">
                  <ProjectNodeCard
                    project={pAmbAdhesifs}
                    revealT={bottomNodesT}
                    highlighted
                    visitLabel={content.projectsSection.visitLabel}
                    compact
                    widePreview
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
