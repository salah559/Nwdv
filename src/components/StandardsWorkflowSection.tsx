import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { StudioContent } from '../data/novawebData';

interface StandardsWorkflowSectionProps {
  content: StudioContent;
  workflowProgressRef: React.RefObject<number>;
}

interface WorkflowWire {
  d: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / Math.max(e1 - e0, 0.0001));
  return t * t * (3 - 2 * t);
};

export function StandardsWorkflowSection({
  content,
  workflowProgressRef,
}: StandardsWorkflowSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const hubBoxRef = useRef<HTMLDivElement>(null);
  const stepSlotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [wireLayout, setWireLayout] = useState<{ w: number; h: number; wires: WorkflowWire[] }>({
    w: 0,
    h: 0,
    wires: [],
  });
  const [progress, setProgress] = useState(0);
  const [mobileTab, setMobileTab] = useState<'workflow' | 'metrics'>('workflow');

  const catalog = content.servicesCatalog;
  const steps = catalog.workflowSteps;

  const measureWires = useCallback(() => {
    if (!stickyRef.current || !hubBoxRef.current) return;
    const stageRect = stickyRef.current.getBoundingClientRect();
    const hubRect = hubBoxRef.current.getBoundingClientRect();
    if (stageRect.width < 768 || hubRect.width < 10) return;

    const hubBotY = hubRect.bottom - stageRect.top;
    const portOffsets = [0.2, 0.4, 0.6, 0.8];

    const wires: WorkflowWire[] = steps.map((_, idx) => {
      const slot = stepSlotRefs.current[idx];
      const startX = hubRect.left + hubRect.width * (portOffsets[idx] ?? 0.5) - stageRect.left;
      const startY = hubBotY;
      if (!slot) {
        return { d: '', startX, startY, endX: startX, endY: startY };
      }
      const r = slot.getBoundingClientRect();
      const endX = r.left + r.width / 2 - stageRect.left;
      const endY = r.top - stageRect.top;
      const ctrlY = startY + (endY - startY) * 0.54;
      const d = `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${startX.toFixed(1)} ${ctrlY.toFixed(1)}, ${endX.toFixed(1)} ${(startY + (endY - startY) * 0.28).toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;
      return { d, startX, startY, endX, endY };
    });

    setWireLayout({ w: stageRect.width, h: stageRect.height, wires });
  }, [steps]);

  useLayoutEffect(() => {
    measureWires();
  }, [measureWires, content.dir]);

  useEffect(() => {
    const ro = new ResizeObserver(() => measureWires());
    if (stickyRef.current) ro.observe(stickyRef.current);
    window.addEventListener('resize', measureWires, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureWires);
    };
  }, [measureWires]);

  useEffect(() => {
    const updateScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = Math.max(el.offsetHeight - window.innerHeight, 1);
      const raw = clamp01(-r.top / total);
      workflowProgressRef.current = raw;
      setProgress((prev) => (Math.abs(prev - raw) < 0.002 ? prev : raw));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [workflowProgressRef]);

  const retractCards = 1 - smoothstep(0.8, 0.94, progress);
  const retractWires = 1 - smoothstep(0.84, 0.97, progress);
  const retractHub = 1 - smoothstep(0.88, 0.99, progress);

  const hubT = smoothstep(0.02, 0.22, progress) * retractHub;
  const headerT = smoothstep(0.06, 0.26, progress) * retractCards;
  const wireT = smoothstep(0.14, 0.44, progress) * retractWires;
  const cardsT = smoothstep(0.24, 0.52, progress) * retractCards;
  const metricsT = smoothstep(0.32, 0.6, progress) * retractCards;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="workflow-title"
      className="pointer-events-none relative z-10 -mt-[100svh] h-[230svh] bg-transparent text-foreground"
    >
      <div
        id="workflow"
        aria-hidden="true"
        className="pointer-events-none absolute top-[78svh] h-px w-px scroll-mt-0"
      />

      <div
        ref={stickyRef}
        className="pointer-events-none sticky top-0 flex h-svh min-h-[560px] flex-col overflow-hidden bg-transparent pt-[78px] pb-4 md:justify-between md:pt-20 md:pb-6"
      >
        {/* Desktop 1:1 Pixel SVG 4-Way Circuit linking WebGL Logo Hub -> 4 Delivery Stage Cards */}
        {wireLayout.w > 0 && wireLayout.h > 0 && (
          <svg
            viewBox={`0 0 ${wireLayout.w} ${wireLayout.h}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible md:block"
          >
            {wireLayout.wires.map((wire, idx) => {
              if (!wire.d) return null;
              return (
                <g key={`wf-wire-${idx}`}>
                  <path
                    d={wire.d}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    opacity={0.14 * wireT}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - wireT}
                  />
                  <path
                    d={wire.d}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    opacity={0.88}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - wireT}
                  />
                  <circle
                    cx={wire.startX}
                    cy={wire.startY}
                    r="2.6"
                    fill="var(--accent)"
                    opacity={hubT * 0.95}
                  />
                  <circle
                    cx={wire.endX}
                    cy={wire.endY}
                    r="3.6"
                    fill="var(--accent)"
                    opacity={wireT > 0.85 ? 1 : 0}
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* Desktop Heading Row */}
        <div
          className="relative z-20 mx-auto hidden w-full max-w-[1160px] px-6 text-center md:block lg:px-10"
          style={{
            opacity: headerT,
            transform: `translate3d(0, ${((1 - headerT) * -14).toFixed(1)}px, 0)`,
          }}
        >
          <h2
            id="workflow-title"
            className="text-[clamp(1.35rem,2.5vw,2.2rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
          >
            {catalog.workflowHeading}
          </h2>
        </div>

        {/* Desktop Upper-Center Hub Core Frame pixel-locked over WebGL Logo at (50vw, 32vh) */}
        <div
          className="pointer-events-none absolute left-1/2 top-[32%] z-10 hidden -translate-x-1/2 -translate-y-1/2 md:block"
          style={{ opacity: hubT }}
        >
          {[1, 2].map((ringIdx) => (
            <span
              key={`wf-ring-${ringIdx}`}
              aria-hidden="true"
              style={{
                width: `${74 + ringIdx * 18}px`,
                height: `${74 + ringIdx * 18}px`,
                opacity: hubT * (0.36 - ringIdx * 0.1),
                transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * hubT})`,
              }}
              className="absolute left-1/2 top-1/2 rounded-[22px] border border-accent/65"
            />
          ))}
          <div
            ref={hubBoxRef}
            className="relative size-[74px] rounded-[17px] border border-accent/55 bg-transparent shadow-[0_0_38px_-6px_color-mix(in_srgb,var(--accent)_44%,transparent)]"
          />
        </div>

        {/* Desktop Connected 4-Stage Workflow + Metrics & Stack Deck */}
        <div className="pointer-events-none relative z-20 mx-auto hidden w-full max-w-[1160px] px-6 md:block lg:px-10">
          <div dir="ltr" className="grid grid-cols-4 items-stretch gap-4">
            {steps.map((step, idx) => {
              const offsetY = (1 - cardsT) * (14 + idx * 4);
              return (
                <div
                  key={step.num}
                  ref={(el) => {
                    stepSlotRefs.current[idx] = el;
                  }}
                  dir={content.dir}
                  style={{
                    opacity: cardsT,
                    transform: `translate3d(0, ${offsetY.toFixed(1)}px, 0) scale(${(0.93 + 0.07 * cardsT).toFixed(3)})`,
                    pointerEvents: cardsT > 0.35 ? 'auto' : 'none',
                  }}
                  className="relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-foreground/[0.09] bg-card/95 p-4 shadow-[0_18px_40px_-26px_rgb(0_0_0/0.32)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-accent/65 to-transparent"
                  />
                  <div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-accent-ink">
                      {step.num}
                    </span>
                    <h3 className="mt-1.5 text-[14.5px] font-semibold leading-snug text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quantitative Agency Metrics + Quiet Tech Stack Strip */}
          <div
            style={{
              opacity: metricsT,
              transform: `translate3d(0, ${((1 - metricsT) * 16).toFixed(1)}px, 0)`,
              pointerEvents: metricsT > 0.35 ? 'auto' : 'none',
            }}
            className="mt-4 overflow-hidden rounded-[20px] border border-border bg-card/95"
          >
            <div className="grid grid-cols-4 divide-x divide-border rtl:divide-x-reverse">
              {catalog.metrics.map((metric) => (
                <div key={metric.label} className="px-4 py-3">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xl font-semibold tracking-tight text-accent-ink tabular-nums">
                      {metric.value}
                    </span>
                    <span className="truncate text-xs font-semibold text-foreground">
                      {metric.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {metric.context}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/45 px-4 py-2.5">
              <span className="text-[11px] font-medium text-muted-foreground">
                {catalog.stackLabel}
              </span>
              <div dir="ltr" className="flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-foreground/85">
                {catalog.techStack.map((tech, idx) => (
                  <span key={tech} className="inline-flex items-center gap-2">
                    {idx > 0 && <span className="text-muted-foreground/50" aria-hidden="true">·</span>}
                    <span>{tech}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* DEDICATED MOBILE (< md): Unified 19% Hub Crown + Segmented Workflow/Metrics Deck */}
        <div className="pointer-events-none absolute inset-0 z-20 md:hidden">
          <div
            className="pointer-events-none absolute left-1/2 top-[19%] z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ opacity: hubT }}
          >
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 h-px w-[220px] -translate-x-1/2 -translate-y-1/2 bg-linear-to-r from-transparent via-accent/45 to-transparent"
            />
            <span
              aria-hidden="true"
              style={{ width: '70px', height: '70px', opacity: hubT * 0.28 }}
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
                strokeDashoffset={1 - wireT}
              />
              <circle cx="60" cy="20" r="2.6" fill="var(--accent)" opacity={wireT > 0.75 ? 1 : 0} />
            </svg>

            <h2
              className="text-center text-[16px] font-semibold tracking-tight text-foreground"
              style={{ opacity: headerT }}
            >
              {catalog.workflowHeading}
            </h2>

            <div
              className="mt-2 grid w-full shrink-0 grid-cols-2 gap-1 rounded-xl bg-muted/95 p-1"
              style={{ opacity: cardsT, pointerEvents: cardsT > 0.35 ? 'auto' : 'none' }}
            >
              <button
                type="button"
                onClick={() => setMobileTab('workflow')}
                className={`h-8 truncate rounded-lg px-2 text-xs font-medium transition-colors ${
                  mobileTab === 'workflow'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {steps.length} {content.nav.process}
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('metrics')}
                className={`h-8 truncate rounded-lg px-2 text-xs font-medium transition-colors ${
                  mobileTab === 'metrics'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {catalog.stackLabel}
              </button>
            </div>

            <div
              style={{
                opacity: cardsT,
                transform: `translate3d(0, ${((1 - cardsT) * 14).toFixed(1)}px, 0)`,
                pointerEvents: cardsT > 0.35 ? 'auto' : 'none',
              }}
              className="mt-2.5 flex min-h-0 w-full flex-1 flex-col justify-between overflow-y-auto rounded-[22px] border border-accent/45 bg-card p-3.5 shadow-[0_18px_46px_-24px_rgb(0_0_0/0.4)]"
            >
              {mobileTab === 'workflow' ? (
                <div className="space-y-2.5">
                  {steps.map((step) => (
                    <div
                      key={`m-wf-${step.num}`}
                      className="flex items-start gap-2.5 border-b border-border pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-accent-ink">
                        {step.num}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[13px] font-semibold text-foreground">{step.title}</h3>
                        <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-full flex-col justify-between gap-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    {catalog.metrics.map((m) => (
                      <div key={`m-met-${m.label}`} className="rounded-xl border border-border bg-muted/45 p-2.5">
                        <p className="font-mono text-lg font-semibold tabular-nums text-accent-ink">
                          {m.value}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-foreground">{m.label}</p>
                        <p className="mt-0.5 text-[10.5px] leading-tight text-muted-foreground">
                          {m.context}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border pt-2.5">
                    <p className="text-[11px] font-medium text-muted-foreground">{catalog.stackLabel}</p>
                    <p dir="ltr" className="mt-1 font-mono text-[11px] leading-relaxed text-foreground/90">
                      {catalog.techStack.join(' · ')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
