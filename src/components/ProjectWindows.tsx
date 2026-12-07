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
}

function ProjectNodeCard({
  project,
  revealT,
  highlighted = false,
  visitLabel,
  compact = false,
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
          compact ? 'h-16' : 'aspect-[16/10]'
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
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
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
  const pBilal = projects[1];
  const pProdeals = projects[2];
  const pLakasbarts = projects[3];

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
  const retractNodes = 1 - smoothstep(0.84, 0.95, progress);
  const retractBranches = 1 - smoothstep(0.86, 0.98, progress);
  const retractShell = 1 - smoothstep(0.89, 1.0, progress);

  const hubShellT = smoothstep(0.08, 0.32, progress) * retractShell;
  const headerT = smoothstep(0.14, 0.36, progress) * retractNodes;
  const portT = smoothstep(0.18, 0.34, progress) * retractShell;

  const branchTopT = smoothstep(0.24, 0.56, progress) * retractBranches;
  const branchBottomT = smoothstep(0.32, 0.66, progress) * retractBranches;
  const traceCenterT = smoothstep(0.26, 0.62, progress) * retractBranches;

  const topNodesT = smoothstep(0.46, 0.74, progress) * retractNodes;
  const bottomNodesT = smoothstep(0.54, 0.84, progress) * retractNodes;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="projects-title"
      className="relative z-10 -mt-[100svh] h-[270svh] bg-transparent text-foreground"
    >
      {/* Anchor target positioned where the Hub, branches & all 4 project nodes are fully bloomed */}
      <div
        id="projects"
        aria-hidden="true"
        className="pointer-events-none absolute top-[132svh] h-px w-px scroll-mt-0"
      />

      {/* Transparent sticky viewport overlay aligned pixel-for-pixel over the fixed WebGL Logo */}
      <div className="sticky top-0 h-svh min-h-[600px] overflow-hidden bg-transparent">
        {/* Top Editorial Header floating independently so Center Hub remains locked at exact (50vw, 50vh) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-16 z-30 mx-auto w-full max-w-[1200px] px-5 sm:top-20 sm:px-8 lg:px-10"
          style={{
            opacity: headerT,
            transform: `translate3d(0, ${((1 - headerT) * -14).toFixed(1)}px, 0)`,
            visibility: headerT < 0.02 ? 'hidden' : 'visible',
          }}
        >
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-10">
            <h2
              id="projects-title"
              className="max-w-[18ch] text-[clamp(1.45rem,3vw,2.65rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
            >
              {content.projectsSection.heading}
            </h2>
            <p className="max-w-[34ch] text-[12.5px] leading-relaxed text-pretty text-muted-foreground sm:text-[14px]">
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

              {/* Center Horizontal Ambient Circuit Traces */}
              <path
                d="M 546 250 L 210 250"
                fill="none"
                stroke="url(#trace-fade-left)"
                strokeWidth="1.5"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - traceCenterT}
              />
              <path
                d="M 654 250 L 990 250"
                fill="none"
                stroke="url(#trace-fade-right)"
                strokeWidth="1.5"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - traceCenterT}
              />

              {/* Top-Left Branch -> Nilvia */}
              <path
                d="M 546 226 C 435 226, 395 108, 248 108"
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
                d="M 546 226 C 435 226, 395 108, 248 108"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                strokeLinecap="round"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />

              {/* Bottom-Left Branch -> Bilal Quincaillerie */}
              <path
                d="M 546 274 C 455 274, 428 392, 326 392"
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
                d="M 546 274 C 455 274, 428 392, 326 392"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                strokeLinecap="round"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchBottomT}
              />

              {/* Top-Right Branch -> Prodeals */}
              <path
                d="M 654 226 C 765 226, 805 108, 952 108"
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
                d="M 654 226 C 765 226, 805 108, 952 108"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                strokeLinecap="round"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />

              {/* Bottom-Right Branch -> Lakasbarts */}
              <path
                d="M 654 274 C 745 274, 772 392, 874 392"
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
                d="M 654 274 C 745 274, 772 392, 874 392"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                strokeLinecap="round"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchBottomT}
              />

              {/* Hub Side Connector Ports */}
              {[226, 250, 274].map((py) => (
                <g key={`ports-${py}`} opacity={portT}>
                  <circle cx="546" cy={py} r="4.5" fill="var(--accent)" opacity="0.26" />
                  <circle cx="546" cy={py} r="2.4" fill="var(--accent)" />
                  <circle cx="654" cy={py} r="4.5" fill="var(--accent)" opacity="0.26" />
                  <circle cx="654" cy={py} r="2.4" fill="var(--accent)" />
                </g>
              ))}

              {/* Branch Endpoint Glow Dots */}
              {[
                { cx: 248, cy: 108, vis: branchTopT > 0.86 ? 1 : 0 },
                { cx: 326, cy: 392, vis: branchBottomT > 0.86 ? 1 : 0 },
                { cx: 952, cy: 108, vis: branchTopT > 0.86 ? 1 : 0 },
                { cx: 874, cy: 392, vis: branchBottomT > 0.86 ? 1 : 0 },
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

            {/* 4 Connected Interactive Project Nodes */}
            {pNilvia && (
              <div
                dir={content.dir}
                className="absolute left-[14%] top-[21.6%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pNilvia}
                  revealT={topNodesT}
                  visitLabel={content.projectsSection.visitLabel}
                />
              </div>
            )}

            {pBilal && (
              <div
                dir={content.dir}
                className="absolute left-[21%] top-[78.4%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pBilal}
                  revealT={bottomNodesT}
                  highlighted
                  visitLabel={content.projectsSection.visitLabel}
                />
              </div>
            )}

            {pProdeals && (
              <div
                dir={content.dir}
                className="absolute left-[86%] top-[21.6%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pProdeals}
                  revealT={topNodesT}
                  highlighted
                  visitLabel={content.projectsSection.visitLabel}
                />
              </div>
            )}

            {pLakasbarts && (
              <div
                dir={content.dir}
                className="absolute left-[79%] top-[78.4%] z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <ProjectNodeCard
                  project={pLakasbarts}
                  revealT={bottomNodesT}
                  visitLabel={content.projectsSection.visitLabel}
                />
              </div>
            )}
          </div>
        </div>

        {/* MOBILE (< md): Hub Frame Locked at Exact Center (50vw, 50vh) -> Forked SVG -> 2x2 Project Nodes */}
        <div className="pointer-events-none absolute inset-0 md:hidden">
          {/* Mobile Center Hub Frame around real WebGL Laptop Logo at exact 50% center */}
          <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
            {[1, 2, 3].map((ringIdx) => (
              <span
                key={`m-ring-${ringIdx}`}
                aria-hidden="true"
                style={{
                  width: `${82 + ringIdx * 18}px`,
                  height: `${82 + ringIdx * 18}px`,
                  opacity: hubShellT * (0.34 - ringIdx * 0.08),
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[20px] border border-accent/65"
              />
            ))}
            <div
              style={{ opacity: hubShellT, transform: `scale(${0.92 + 0.08 * hubShellT})` }}
              className="relative size-20 rounded-[18px] border border-accent/50 bg-transparent shadow-[0_0_32px_-6px_color-mix(in_srgb,var(--accent)_40%,transparent)]"
            />
          </div>

          {/* Fork SVG + Compact 2x2 Project Cards extending cleanly below Center Hub */}
          <div className="absolute inset-x-0 top-[calc(50%+40px)] flex flex-col items-center px-4">
            <svg
              viewBox="0 0 340 42"
              aria-hidden="true"
              className="h-8 w-full max-w-[340px] overflow-visible"
            >
              <circle cx="170" cy="2" r="3" fill="var(--accent)" opacity={portT} />
              <path
                d="M 170 2 C 170 22, 86 16, 86 40"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />
              <path
                d="M 170 2 C 170 22, 254 16, 254 40"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - branchTopT}
              />
              <circle cx="86" cy="40" r="2.8" fill="var(--accent)" opacity={branchTopT > 0.85 ? 1 : 0} />
              <circle cx="254" cy="40" r="2.8" fill="var(--accent)" opacity={branchTopT > 0.85 ? 1 : 0} />
            </svg>

            <div className="grid w-full max-w-[370px] grid-cols-2 gap-2.5">
              {projects.map((proj, idx) => (
                <ProjectNodeCard
                  key={proj.id}
                  project={proj}
                  revealT={idx < 2 ? topNodesT : bottomNodesT}
                  highlighted={idx === 1 || idx === 2}
                  visitLabel={content.projectsSection.visitLabel}
                  compact
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
