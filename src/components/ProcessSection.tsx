import {
  AnalyticsUpIcon,
  ArrowUpRight01Icon,
  CodeIcon,
  PaintBrush02Icon,
  SmartPhone01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { StudioContent } from '../data/novawebData';
import { scrollToSection } from '../utils/scrollToSection';
import { NovawebLogo } from './NovawebLogo';

interface ProcessSectionProps {
  content: StudioContent;
  processProgressRef: React.RefObject<number>;
}

interface ProcessWire {
  d: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

const PROCESS_ICONS = [PaintBrush02Icon, CodeIcon, SmartPhone01Icon, AnalyticsUpIcon] as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 0.0001));
  return t * t * (3 - 2 * t);
};

export function ProcessSection({ content, processProgressRef }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const hubBoxRef = useRef<HTMLDivElement>(null);
  const stackBoxRef = useRef<HTMLDivElement>(null);
  const stepBadgeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stepRowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [wireLayout, setWireLayout] = useState<{
    w: number;
    h: number;
    leftWires: ProcessWire[];
    rightWires: ProcessWire[];
  }>({ w: 0, h: 0, leftWires: [], rightWires: [] });
  const [progress, setProgress] = useState(0);
  const [manualStep, setManualStep] = useState<number | null>(null);

  useEffect(() => {
    const updateScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);

      const raw = clamp01(-rect.top / totalScrollable);
      processProgressRef.current = raw;
      setProgress((prev) => (Math.abs(prev - raw) < 0.002 ? prev : raw));
      if (raw < 0.04 || raw > 0.96) {
        setManualStep((prev) => (prev === null ? prev : null));
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [processProgressRef]);

  const steps = content.processSection.steps;

  const measureWires = useCallback(() => {
    if (!stickyRef.current || !hubBoxRef.current || !stackBoxRef.current) return;
    const stageRect = stickyRef.current.getBoundingClientRect();
    const hubRect = hubBoxRef.current.getBoundingClientRect();
    const stackRect = stackBoxRef.current.getBoundingClientRect();
    if (stageRect.width < 768 || hubRect.width < 10 || stackRect.width < 10) return;

    const hubLeftX = hubRect.left - stageRect.left;
    const hubRightX = hubRect.right - stageRect.left;
    const hubCenterY = hubRect.top + hubRect.height / 2 - stageRect.top;

    // Left conduits: Hub left edge -> exact isometric stack layers
    const stackEndX = stackRect.right - stageRect.left - 24;
    const stackCenterY = stackRect.top + stackRect.height / 2 - stageRect.top;
    const leftOffsets = [-92, 0, 92];
    const leftWires: ProcessWire[] = leftOffsets.map((dy, idx) => {
      const startY = hubCenterY + (idx - 1) * 10;
      const endY = stackCenterY + dy;
      const ctrlX = hubLeftX - (hubLeftX - stackEndX) * 0.52;
      return {
        d: `M ${hubLeftX.toFixed(1)} ${startY.toFixed(1)} C ${ctrlX.toFixed(1)} ${startY.toFixed(1)}, ${ctrlX.toFixed(1)} ${endY.toFixed(1)}, ${stackEndX.toFixed(1)} ${endY.toFixed(1)}`,
        startX: hubLeftX,
        startY,
        endX: stackEndX,
        endY,
      };
    });

    // Right conduits: Hub right edge -> exact outer edge of step badge or row without text overlap
    const rightWires: ProcessWire[] = steps.map((_, idx) => {
      const row = stepRowRefs.current[idx];
      const badge = stepBadgeRefs.current[idx];
      const startY = hubCenterY + (idx - (steps.length - 1) / 2) * 8;
      if (!row) {
        return { d: '', startX: hubRightX, startY, endX: hubRightX, endY: startY };
      }
      const rowRect = row.getBoundingClientRect();
      const targetAnchorX =
        content.dir === 'ltr' && badge
          ? badge.getBoundingClientRect().left - stageRect.left - 12
          : rowRect.left - stageRect.left - 10;
      const endX = Math.max(hubRightX + 18, targetAnchorX);
      const endY =
        badge && content.dir === 'ltr'
          ? badge.getBoundingClientRect().top + badge.getBoundingClientRect().height / 2 - stageRect.top
          : rowRect.top + rowRect.height / 2 - stageRect.top;
      const ctrlX = hubRightX + (endX - hubRightX) * 0.52;
      return {
        d: `M ${hubRightX.toFixed(1)} ${startY.toFixed(1)} C ${ctrlX.toFixed(1)} ${startY.toFixed(1)}, ${ctrlX.toFixed(1)} ${endY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
        startX: hubRightX,
        startY,
        endX,
        endY,
      };
    });

    setWireLayout({ w: stageRect.width, h: stageRect.height, leftWires, rightWires });
  }, [content.dir, steps]);

  useLayoutEffect(() => {
    measureWires();
  }, [measureWires]);

  useEffect(() => {
    const ro = new ResizeObserver(() => measureWires());
    if (stickyRef.current) ro.observe(stickyRef.current);
    window.addEventListener('resize', measureWires, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureWires);
    };
  }, [measureWires]);

  const exitStack = 1 - smoothstep(0.84, 0.96, progress);
  const exitCopy = 1 - smoothstep(0.83, 0.95, progress);
  const hubFrameT = smoothstep(0.02, 0.2, progress) * (1 - smoothstep(0.88, 0.99, progress));
  const conduitT = smoothstep(0.12, 0.36, progress) * (1 - smoothstep(0.84, 0.97, progress));
  const materializeT = smoothstep(0.1, 0.28, progress) * exitStack;
  const copyRevealT = smoothstep(0.14, 0.3, progress) * exitCopy;
  const expandT = smoothstep(0.26, 0.8, progress) * (1 - smoothstep(0.85, 0.96, progress));

  const scrollActiveStep = Math.min(
    steps.length - 1,
    Math.max(0, Math.floor(clamp01((progress - 0.16) / 0.68) * steps.length)),
  );
  const activeStep = manualStep !== null ? manualStep : scrollActiveStep;
  const activeIsometricLayer = activeStep >= 2 ? (activeStep === 3 ? 2 : 1) : activeStep;

  const stackScale = 0.72 + 0.28 * materializeT;
  const layerSpreadDesktop = 12 + 88 * expandT;

  const getShortStepLabel = (title: string) =>
    title
      .split('(')[0]
      .trim()
      .replace(/^Web\s+/i, '')
      .trim();

  const scrollToStep = (idx: number) => {
    setManualStep(idx);
    if (window.innerWidth >= 768) {
      const el = sectionRef.current;
      if (!el) return;
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const targetP = 0.25 + (idx / Math.max(steps.length - 1, 1)) * 0.52;
      const docTop = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: docTop + totalScrollable * targetP, behavior: 'smooth' });
    }
  };

  const renderIsometricStack = () => {
    const spread = layerSpreadDesktop;
    const cardW = 'w-[290px] h-[182px] lg:w-[336px] lg:h-[210px]';

    const layers = [
      {
        idx: 0,
        z: 'z-30',
        y: -spread,
        title: steps[0]?.title ?? 'Web Design',
        Icon: PROCESS_ICONS[0],
      },
      {
        idx: 1,
        z: 'z-20',
        y: 0,
        title: steps[1]?.title ?? 'Web Development',
        Icon: PROCESS_ICONS[1],
      },
      {
        idx: 2,
        z: 'z-10',
        y: spread,
        title: steps[3]?.title ?? 'SEO & Performance',
        Icon: PROCESS_ICONS[3],
      },
    ];

    return (
      <div
        dir="ltr"
        style={{
          opacity: materializeT,
          transform: `scale(${stackScale.toFixed(3)})`,
        }}
        className="relative flex h-[400px] w-full items-center justify-center lg:h-[440px]"
      >
        {layers.map((layer) => {
          const isActive = activeIsometricLayer === layer.idx;
          const LayerIcon = layer.Icon;

          return (
            <div
              key={layer.idx}
              style={{
                transform: `translate3d(0, ${layer.y.toFixed(1)}px, 0) perspective(1150px) rotateX(55deg) rotateZ(-26deg)`,
              }}
              className={`absolute ${layer.z} ${cardW} rounded-[20px] border p-5 transition-[border-color,box-shadow,background-color] duration-300 ${
                isActive
                  ? 'border-accent/70 bg-card/90 shadow-[0_0_46px_-6px_color-mix(in_srgb,var(--accent)_45%,transparent),0_26px_44px_-22px_rgb(0_0_0/0.45)]'
                  : 'border-foreground/[0.12] bg-card/72 shadow-[0_22px_40px_-24px_rgb(0_0_0/0.35)]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[20px] bg-[radial-gradient(circle_at_35%_25%,color-mix(in_srgb,var(--accent)_16%,transparent),transparent_70%)]"
                />
              )}

              {layer.idx === 0 && (
                <div className="relative flex h-full flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className={`h-2 w-20 rounded-full transition-colors ${
                          isActive ? 'bg-accent' : 'bg-accent/55'
                        }`}
                      />
                      <NovawebLogo className="size-5 opacity-80" />
                    </div>
                    <div className="h-1.5 w-4/5 rounded-full bg-foreground/12" />
                    <div className="h-1.5 w-3/4 rounded-full bg-foreground/10" />
                    <div className="h-1.5 w-2/3 rounded-full bg-foreground/8" />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[12px] font-medium text-foreground/90">
                      01 · {layer.title.split('(')[0].trim()}
                    </span>
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent-soft text-accent-ink">
                      <HugeiconsIcon icon={LayerIcon} size={13} strokeWidth={2} />
                    </span>
                  </div>
                </div>
              )}

              {layer.idx === 1 && (
                <div className="relative flex h-full flex-col justify-between">
                  <div className="relative grid flex-1 grid-cols-6 place-items-center gap-1 py-1.5">
                    {Array.from({ length: 18 }).map((_, dotIdx) => {
                      const lit = dotIdx === 2 || dotIdx === 7 || dotIdx === 10 || dotIdx === 13 || dotIdx === 16;
                      return (
                        <span
                          key={dotIdx}
                          className={`rounded-full transition-all duration-300 ${
                            lit
                              ? `size-2 bg-accent ${isActive ? 'shadow-[0_0_12px_var(--accent)]' : 'opacity-65'}`
                              : 'size-1 bg-foreground/18'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[12px] font-medium text-foreground/90">
                      02 · {layer.title.split('(')[0].trim()}
                    </span>
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent-soft text-accent-ink">
                      <HugeiconsIcon icon={LayerIcon} size={13} strokeWidth={2} />
                    </span>
                  </div>
                </div>
              )}

              {layer.idx === 2 && (
                <div className="relative flex h-full flex-col justify-between">
                  <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                    {Array.from({ length: 8 }).map((_, cellIdx) => {
                      const highlightedTile = cellIdx === 5;
                      return (
                        <div
                          key={cellIdx}
                          className={`h-7 rounded-lg border transition-colors ${
                            highlightedTile
                              ? 'border-accent/55 bg-accent/25'
                              : 'border-foreground/[0.07] bg-foreground/[0.05]'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[12px] font-medium text-foreground/90">
                      04 · {layer.title.split('(')[0].trim()}
                    </span>
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent-soft text-accent-ink">
                      <HugeiconsIcon icon={LayerIcon} size={13} strokeWidth={2} />
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="process-title"
      className="pointer-events-none relative z-10 -mt-[100svh] h-[250svh] bg-transparent text-foreground"
    >
      <div
        id="process"
        aria-hidden="true"
        className="pointer-events-none absolute top-[78svh] h-px w-px scroll-mt-0"
      />

      <div
        ref={stickyRef}
        className="pointer-events-none sticky top-0 flex h-svh min-h-[540px] items-center overflow-hidden bg-transparent"
      >
        {/* Desktop 1:1 Pixel SVG Conduits */}
        {wireLayout.w > 0 && wireLayout.h > 0 && (
          <svg
            viewBox={`0 0 ${wireLayout.w} ${wireLayout.h}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible md:block"
          >
            {wireLayout.leftWires.map((wire, idx) => {
              const active = activeIsometricLayer === idx;
              return (
                <g key={`proc-l-${idx}`}>
                  {active && (
                    <path
                      d={wire.d}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      opacity={0.18 * conduitT}
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - conduitT}
                    />
                  )}
                  <path
                    d={wire.d}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={active ? '2.2' : '1.3'}
                    strokeLinecap="round"
                    opacity={active ? 0.92 : 0.25}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - conduitT}
                  />
                  <circle
                    cx={wire.startX}
                    cy={wire.startY}
                    r={active ? '2.6' : '2'}
                    fill="var(--accent)"
                    opacity={hubFrameT * (active ? 0.95 : 0.45)}
                  />
                  <circle
                    cx={wire.endX}
                    cy={wire.endY}
                    r={active ? '3.5' : '2.2'}
                    fill="var(--accent)"
                    opacity={conduitT > 0.85 ? (active ? 1 : 0.35) : 0}
                  />
                </g>
              );
            })}

            {wireLayout.rightWires.map((wire, idx) => {
              if (!wire.d) return null;
              const active = activeStep === idx;
              return (
                <g key={`proc-r-${idx}`}>
                  {active && (
                    <path
                      d={wire.d}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      opacity={0.16 * conduitT}
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - conduitT}
                    />
                  )}
                  <path
                    d={wire.d}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={active ? '2.2' : '1.25'}
                    strokeLinecap="round"
                    opacity={active ? 0.92 : 0.22}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - conduitT}
                  />
                  <circle
                    cx={wire.startX}
                    cy={wire.startY}
                    r={active ? '2.6' : '2'}
                    fill="var(--accent)"
                    opacity={hubFrameT * (active ? 0.95 : 0.45)}
                  />
                  <circle
                    cx={wire.endX}
                    cy={wire.endY}
                    r={active ? '3.4' : '2.1'}
                    fill="var(--accent)"
                    opacity={conduitT > 0.85 ? (active ? 1 : 0.3) : 0}
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* Desktop Center Hub Core Frame */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 md:block"
          style={{ opacity: hubFrameT }}
        >
          {[1, 2].map((ringIdx) => (
            <span
              key={`proc-ring-${ringIdx}`}
              aria-hidden="true"
              style={{
                width: `${86 + ringIdx * 20}px`,
                height: `${86 + ringIdx * 20}px`,
                opacity: hubFrameT * (0.36 - ringIdx * 0.1),
                transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * hubFrameT})`,
              }}
              className="absolute left-1/2 top-1/2 rounded-[22px] border border-accent/65"
            />
          ))}
          <div
            ref={hubBoxRef}
            className="relative size-[86px] rounded-[19px] border border-accent/60 bg-transparent shadow-[0_0_40px_-6px_color-mix(in_srgb,var(--accent)_45%,transparent)]"
          />
        </div>

        {/* Desktop 3-Column Layout */}
        <div dir="ltr" className="pointer-events-none relative z-20 mx-auto hidden w-full max-w-[1220px] px-6 md:block lg:px-10">
          <div className="relative grid grid-cols-[minmax(0,1fr)_156px_minmax(0,1fr)] items-center gap-6">
            <div ref={stackBoxRef}>{renderIsometricStack()}</div>

            <div className="h-[220px]" aria-hidden="true" />

            <div
              dir={content.dir}
              style={{
                opacity: copyRevealT,
                pointerEvents: copyRevealT > 0.35 ? 'auto' : 'none',
              }}
            >
              <h2
                id="process-title"
                className="max-w-[18ch] text-[clamp(1.55rem,2.7vw,2.45rem)] font-medium leading-[1.1] tracking-[-0.035em] text-balance text-foreground"
              >
                {content.processSection.heading}
              </h2>

              <ol className="mt-5 space-y-3.5">
                {steps.map((step, idx) => {
                  const isActive = activeStep === idx;
                  const StepIcon = PROCESS_ICONS[idx % PROCESS_ICONS.length];

                  return (
                    <li
                      key={step.num}
                      ref={(el) => {
                        stepRowRefs.current[idx] = el;
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => scrollToStep(idx)}
                        className={`group flex w-full items-start gap-3 text-start transition-opacity duration-300 ${
                          isActive ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                        }`}
                      >
                        <span
                          ref={(el) => {
                            stepBadgeRefs.current[idx] = el;
                          }}
                          className={`mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold tabular-nums transition-all duration-300 ${
                            isActive
                              ? 'bg-accent text-accent-foreground shadow-[0_0_20px_-2px_color-mix(in_srgb,var(--accent)_75%,transparent)]'
                              : 'border border-foreground/15 bg-muted text-muted-foreground'
                          }`}
                        >
                          {idx + 1}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <HugeiconsIcon
                              icon={StepIcon}
                              size={15}
                              strokeWidth={2}
                              className={isActive ? 'text-accent-ink shrink-0' : 'text-muted-foreground shrink-0'}
                            />
                            <h3 className="text-[14.5px] font-medium tracking-[-0.015em] text-foreground lg:text-[15.5px]">
                              {step.title}
                            </h3>
                          </div>
                          <p className="mt-0.5 max-w-[44ch] text-[12.5px] leading-relaxed text-muted-foreground">
                            {step.desc}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] font-medium text-accent-ink/90">
                            {step.tags.map((tag, tIdx) => (
                              <span key={tag} className="inline-flex items-center gap-2">
                                {tIdx > 0 && <span className="text-muted-foreground/50" aria-hidden="true">·</span>}
                                <span>{tag}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <button
                type="button"
                onClick={() => scrollToSection('#services')}
                className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full border border-accent/45 bg-accent-soft px-4 text-xs font-medium text-accent-ink transition-opacity hover:opacity-90"
              >
                <span>{content.processSection.exploreCta}</span>
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>

        {/* DEDICATED MOBILE (< md): Unified 19% Hub Crown + Interactive Stacked Service Layers */}
        <div className="pointer-events-none absolute inset-0 z-20 md:hidden">
          <div
            className="pointer-events-none absolute left-1/2 top-[19%] z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ opacity: hubFrameT }}
          >
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 h-px w-[220px] -translate-x-1/2 -translate-y-1/2 bg-linear-to-r from-transparent via-accent/45 to-transparent"
            />
            <span
              aria-hidden="true"
              style={{ width: '70px', height: '70px', opacity: hubFrameT * 0.28 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[18px] border border-accent/65"
            />
            <div className="relative size-[56px] rounded-[15px] border border-accent/55 bg-transparent shadow-[0_0_28px_-6px_color-mix(in_srgb,var(--accent)_44%,transparent)]" />
          </div>

          <div className="absolute inset-x-0 top-[calc(19%+28px)] bottom-12 mx-auto flex w-full max-w-[410px] flex-col items-center px-4">
            <svg viewBox="0 0 120 22" aria-hidden="true" className="h-[18px] w-24 shrink-0 overflow-visible">
              <path
                d="M 60 0 L 60 20"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - conduitT}
              />
              <circle cx="60" cy="20" r="2.6" fill="var(--accent)" opacity={conduitT > 0.75 ? 1 : 0} />
            </svg>

            <h2
              className="text-center text-[17px] font-semibold tracking-tight text-foreground"
              style={{ opacity: copyRevealT }}
            >
              {content.processSection.heading}
            </h2>

            {/* Mobile Step Switcher Pills (4 pillars) */}
            <div
              className="mt-2 grid w-full shrink-0 grid-cols-4 gap-1 rounded-xl bg-muted/95 p-1"
              style={{ opacity: copyRevealT, pointerEvents: copyRevealT > 0.35 ? 'auto' : 'none' }}
            >
              {steps.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => scrollToStep(idx)}
                  className={`h-8 truncate rounded-lg px-1 text-[10.5px] font-medium transition-colors ${
                    activeStep === idx
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {getShortStepLabel(s.title)}
                </button>
              ))}
            </div>

            {/* Mobile Clean Interactive Service Stack */}
            <div
              className="mt-2 flex min-h-0 w-full flex-1 flex-col justify-center gap-1.5 overflow-y-auto py-0.5"
              style={{
                opacity: materializeT,
                pointerEvents: copyRevealT > 0.35 ? 'auto' : 'none',
              }}
            >
              {steps.map((step, idx) => {
                const isActive = activeStep === idx;
                const StepIcon = PROCESS_ICONS[idx % PROCESS_ICONS.length];
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    aria-expanded={isActive}
                    className={`relative w-full shrink-0 overflow-hidden rounded-[16px] border text-start transition-all duration-300 ${
                      isActive
                        ? 'border-accent/65 bg-card p-3 shadow-[0_0_28px_-8px_color-mix(in_srgb,var(--accent)_42%,transparent),0_12px_28px_-18px_rgb(0_0_0/0.35)]'
                        : 'border-foreground/[0.08] bg-card/85 px-3 py-2 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold tabular-nums ${
                            isActive
                              ? 'bg-accent text-accent-foreground'
                              : 'border border-foreground/15 bg-muted text-muted-foreground'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <h3 className="truncate text-[12.5px] font-semibold tracking-tight text-foreground">
                          {step.title}
                        </h3>
                      </div>

                      <span
                        className={`inline-flex size-6 shrink-0 items-center justify-center rounded-lg border ${
                          isActive
                            ? 'border-accent/45 bg-accent-soft text-accent-ink'
                            : 'border-border bg-muted text-muted-foreground'
                        }`}
                      >
                        <HugeiconsIcon icon={StepIcon} size={13} strokeWidth={2} />
                      </span>
                    </div>

                    {isActive && (
                      <div className="mt-2 space-y-1.5">
                        <p className="text-[11.5px] leading-relaxed text-muted-foreground">
                          {step.desc}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-1.5 text-[10.5px] font-medium text-accent-ink">
                          {step.tags.map((tag, tIdx) => (
                            <span key={tag} className="inline-flex items-center gap-1.5">
                              {tIdx > 0 && <span className="text-muted-foreground/50" aria-hidden="true">·</span>}
                              <span>{tag}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => scrollToSection('#services')}
                className="mt-1 inline-flex h-8 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-foreground px-3 text-[11px] font-medium text-background"
              >
                <span>{content.processSection.exploreCta}</span>
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
