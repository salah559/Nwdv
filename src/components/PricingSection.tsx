import { ArrowUpRight, Check } from 'lucide-react';
import { PricingCalculator } from './PricingCalculator';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PricingTier, StudioContent } from '../data/novawebData';

interface PricingSectionProps {
  content: StudioContent;
  pricingProgressRef: React.RefObject<number>;
  onSelectTier: (tierName: string) => void;
}

interface PricingWire {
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

function ConnectedPricingCard({
  tier,
  idx,
  revealT,
  customScope,
  popularLabel,
  onSelect,
  compact = false,
}: {
  tier: PricingTier;
  idx: number;
  revealT: number;
  customScope: boolean;
  popularLabel: string;
  onSelect: () => void;
  compact?: boolean;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 5, y: px * 5 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  const fanRotY = compact ? 0 : idx === 0 ? (1 - revealT) * 7 : idx === 2 ? (1 - revealT) * -7 : 0;
  const scale = 0.92 + 0.08 * revealT;

  return (
    <div
      className="h-full [perspective:1100px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        opacity: revealT,
        transform: `scale(${scale.toFixed(3)})`,
        pointerEvents: revealT > 0.35 ? 'auto' : 'none',
      }}
    >
      <div
        className={`relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] border bg-card transition-[transform,border-color,box-shadow] duration-300 ease-out will-change-transform ${
          compact ? 'gap-2.5 p-3.5' : 'gap-4 p-5 lg:p-6'
        } ${
          tier.featured
            ? 'border-accent/65 shadow-[0_0_40px_-10px_color-mix(in_srgb,var(--accent)_42%,transparent),0_22px_50px_-28px_rgb(0_0_0/0.35)]'
            : 'border-foreground/[0.09] hover:border-accent/50'
        }`}
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y + fanRotY}deg)`,
        }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-accent/75 to-transparent"
          style={{ opacity: 0.35 + 0.65 * revealT }}
        />

        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className={`${compact ? 'text-base' : 'text-lg'} font-semibold tracking-[-0.02em] text-foreground`}>
              {tier.name}
            </h3>
            {tier.badge && (
              <span className="text-xs font-medium text-accent-ink">{popularLabel}</span>
            )}
          </div>

          <p
            className={`text-[12px] leading-snug text-muted-foreground ${
              compact ? 'mt-1 line-clamp-2' : 'mt-1.5 lg:text-[13px]'
            }`}
          >
            {customScope ? tier.customQuoteNote : tier.description}
          </p>

          <div className={`border-y border-border ${compact ? 'mt-2.5 py-2' : 'mt-3.5 py-2.5'}`}>
            <p className="text-xl font-semibold tracking-tight text-foreground tabular-nums lg:text-2xl">
              {tier.priceLabel}
            </p>
          </div>

          <ul className={compact ? 'mt-2.5 space-y-1.5' : 'mt-3.5 space-y-2'}>
            {tier.features.map((feat) => (
              <li
                key={feat}
                className={`flex items-start gap-2 text-foreground ${compact ? 'text-[12px] leading-snug' : 'text-[12.5px] lg:text-[13px]'}`}
              >
                <Check className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onSelect}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-medium whitespace-nowrap transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm ${
            compact ? 'h-9' : 'h-10'
          } ${
            tier.featured
              ? 'bg-accent text-accent-foreground hover:opacity-90'
              : 'bg-foreground text-background hover:opacity-90'
          }`}
        >
          <span>{tier.ctaLabel}</span>
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function PricingSection({
  content,
  pricingProgressRef,
  onSelectTier,
}: PricingSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const hubBoxRef = useRef<HTMLDivElement>(null);
  const cardSlotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [wireLayout, setWireLayout] = useState<{ w: number; h: number; wires: PricingWire[] }>({
    w: 0,
    h: 0,
    wires: [],
  });
  const [customScope, setCustomScope] = useState(false);
  const [mobileTierIdx, setMobileTierIdx] = useState(1);
  const [progress, setProgress] = useState(0);

  const tiers = content.pricingSection.tiers;

  const measureWires = useCallback(() => {
    if (!stickyRef.current || !hubBoxRef.current) return;
    const stageRect = stickyRef.current.getBoundingClientRect();
    const hubRect = hubBoxRef.current.getBoundingClientRect();
    if (stageRect.width < 768 || hubRect.width < 10) return;

    const hubBotY = hubRect.bottom - stageRect.top;
    const portOffsetsX = [0.28, 0.5, 0.72];

    const wires: PricingWire[] = tiers.map((_, idx) => {
      const slot = cardSlotRefs.current[idx];
      const startX = hubRect.left + hubRect.width * (portOffsetsX[idx] ?? 0.5) - stageRect.left;
      const startY = hubBotY;
      if (!slot) {
        return { d: '', startX, startY, endX: startX, endY: startY };
      }
      const r = slot.getBoundingClientRect();
      const endX = r.left + r.width / 2 - stageRect.left;
      const endY = r.top - stageRect.top;
      const ctrlY = startY + (endY - startY) * 0.54;
      const d =
        idx === 1
          ? `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}`
          : `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${startX.toFixed(1)} ${ctrlY.toFixed(1)}, ${endX.toFixed(1)} ${(startY + (endY - startY) * 0.3).toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;
      return { d, startX, startY, endX, endY };
    });

    setWireLayout({ w: stageRect.width, h: stageRect.height, wires });
  }, [tiers]);

  useLayoutEffect(() => {
    measureWires();
  }, [measureWires, customScope]);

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
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const raw = clamp01(-r.top / totalScrollable);
      pricingProgressRef.current = raw;
      setProgress((prev) => (Math.abs(prev - raw) < 0.002 ? prev : raw));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [pricingProgressRef]);

  const retractCards = 1 - smoothstep(0.8, 0.94, progress);
  const retractBranches = 1 - smoothstep(0.84, 0.97, progress);
  const retractHub = 1 - smoothstep(0.88, 0.99, progress);

  const headerT = smoothstep(0.06, 0.28, progress) * retractCards;
  const hubT = smoothstep(0.02, 0.24, progress) * retractHub;
  const centerBranchT = smoothstep(0.14, 0.42, progress) * retractBranches;
  const wingBranchT = smoothstep(0.2, 0.48, progress) * retractBranches;
  const centerCardT = smoothstep(0.28, 0.56, progress) * retractCards;
  const wingCardT = smoothstep(0.36, 0.64, progress) * retractCards;

  const activeMobileTier = tiers[mobileTierIdx] || tiers[0];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="pricing-title"
      className="pointer-events-none relative z-10 -mt-[100svh] h-[250svh] bg-transparent text-foreground"
    >
      <div
        id="pricing"
        aria-hidden="true"
        className="pointer-events-none absolute top-[76svh] h-px w-px scroll-mt-0"
      />

      <div
        ref={stickyRef}
        className="pointer-events-none sticky top-0 flex h-svh min-h-[540px] flex-col overflow-hidden bg-transparent pt-[82px] pb-4 md:justify-between md:pt-20 md:pb-7"
      >
        {/* Desktop 1:1 Pixel SVG 3-Way Circuit connecting real Hub Bottom Ports -> Top Center Inlets of 3 Cards */}
        {wireLayout.w > 0 && wireLayout.h > 0 && (
          <svg
            viewBox={`0 0 ${wireLayout.w} ${wireLayout.h}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible md:block"
          >
            {wireLayout.wires.map((wire, idx) => {
              if (!wire.d) return null;
              const t = idx === 1 ? centerBranchT : wingBranchT;
              return (
                <g key={`pr-wire-${idx}`}>
                  <path
                    d={wire.d}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    opacity={0.14 * t}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - t}
                  />
                  <path
                    d={wire.d}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={idx === 1 ? '2.1' : '1.75'}
                    strokeLinecap="round"
                    opacity={0.88}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - t}
                  />
                  <circle
                    cx={wire.startX}
                    cy={wire.startY}
                    r="2.8"
                    fill="var(--accent)"
                    opacity={hubT * 0.95}
                  />
                  <circle
                    cx={wire.endX}
                    cy={wire.endY}
                    r="3.8"
                    fill="var(--accent)"
                    opacity={t > 0.85 ? 1 : 0}
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* Desktop Editorial Row */}
        <div
          className="relative z-20 mx-auto hidden w-full max-w-[1180px] px-5 md:block sm:px-8 lg:px-10"
          style={{
            opacity: headerT,
            transform: `translate3d(0, ${((1 - headerT) * -16).toFixed(1)}px, 0)`,
            pointerEvents: headerT > 0.35 ? 'auto' : 'none',
          }}
        >
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-8">
            <div>
              <h2
                id="pricing-title"
                className="text-[clamp(1.2rem,2.7vw,2.4rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
              >
                {content.pricingSection.heading}
              </h2>
              <p className="mt-1 hidden max-w-[48ch] text-[13px] leading-snug text-muted-foreground sm:block">
                {content.pricingSection.subheading}
              </p>
            </div>

            <div className="inline-flex w-fit rounded-xl bg-muted/95 p-1" role="group" aria-label="Package scope view">
              <button
                type="button"
                onClick={() => setCustomScope(false)}
                className={`h-8 rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  !customScope ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {content.pricingSection.toggleStandard}
              </button>
              <button
                type="button"
                onClick={() => setCustomScope(true)}
                className={`h-8 rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  customScope ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {content.pricingSection.toggleCustom}
              </button>
            </div>
          </div>
        </div>

        {/* DESKTOP HUB OVERLAY: Pixel-locked over WebGL Logo at (50vw, 36vh) */}
        <div
          className="pointer-events-none absolute left-1/2 top-[36%] z-10 hidden -translate-x-1/2 -translate-y-1/2 md:block"
          style={{ opacity: hubT }}
        >
          {[1, 2].map((ringIdx) => (
            <span
              key={`pr-ring-${ringIdx}`}
              aria-hidden="true"
              style={{
                width: `${76 + ringIdx * 18}px`,
                height: `${76 + ringIdx * 18}px`,
                opacity: hubT * (0.36 - ringIdx * 0.1),
                transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * hubT})`,
              }}
              className="absolute left-1/2 top-1/2 rounded-[22px] border border-accent/65"
            />
          ))}
          <div
            ref={hubBoxRef}
            className="relative size-[78px] rounded-[18px] border border-accent/55 bg-transparent shadow-[0_0_38px_-6px_color-mix(in_srgb,var(--accent)_44%,transparent)]"
          />
        </div>

        {/* DESKTOP: 3 Connected Pricing Cards */}
        <div className="pointer-events-none relative z-20 mx-auto hidden w-full max-w-[1160px] px-6 md:block lg:px-10">
          <div dir="ltr" className="grid grid-cols-3 items-stretch gap-5 lg:gap-6">
            {tiers.map((tier, idx) => (
              <div
                key={tier.id}
                ref={(el) => {
                  cardSlotRefs.current[idx] = el;
                }}
                dir={content.dir}
                className="h-full"
              >
                <ConnectedPricingCard
                  tier={tier}
                  idx={idx}
                  revealT={idx === 1 ? centerCardT : wingCardT}
                  customScope={customScope}
                  popularLabel={content.pricingSection.popularLabel}
                  onSelect={() => {
                    onSelectTier(tier.name);
                  }}
                />
              </div>
            ))}
          </div>

          <p
            className="mt-3 text-center text-xs text-muted-foreground"
            style={{ opacity: wingCardT }}
          >
            {content.pricingSection.paymentNote}
          </p>
        </div>

        {/* DEDICATED MOBILE (< md): Unified 19% Hub Crown + Centered Pricing Deck */}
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
                strokeDashoffset={1 - centerBranchT}
              />
              <circle cx="60" cy="20" r="2.6" fill="var(--accent)" opacity={centerBranchT > 0.75 ? 1 : 0} />
            </svg>

            <h2
              className="text-center text-[17px] font-semibold tracking-tight text-foreground"
              style={{ opacity: headerT }}
            >
              {content.pricingSection.heading}
            </h2>

            {/* Scope Toggle + 3-Tier Switcher */}
            <div
              className="mt-2 flex w-full flex-col gap-1.5"
              style={{
                opacity: centerCardT,
                pointerEvents: centerCardT > 0.35 ? 'auto' : 'none',
              }}
            >
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted/95 p-1" role="group" aria-label="Package scope view">
                <button
                  type="button"
                  onClick={() => setCustomScope(false)}
                  className={`h-7 truncate rounded-lg px-2 text-[11px] font-medium transition-colors ${
                    !customScope ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {content.pricingSection.toggleStandard}
                </button>
                <button
                  type="button"
                  onClick={() => setCustomScope(true)}
                  className={`h-7 truncate rounded-lg px-2 text-[11px] font-medium transition-colors ${
                    customScope ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {content.pricingSection.toggleCustom}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted/95 p-1">
                {tiers.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setMobileTierIdx(idx)}
                    className={`h-8 truncate rounded-lg px-2 text-xs font-medium transition-colors ${
                      mobileTierIdx === idx
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            {activeMobileTier && (
              <div className="mt-2 min-h-0 w-full flex-1 overflow-y-auto">
                <ConnectedPricingCard
                  tier={activeMobileTier}
                  idx={mobileTierIdx}
                  revealT={centerCardT}
                  customScope={customScope}
                  popularLabel={content.pricingSection.popularLabel}
                  compact
                  onSelect={() => {
                    onSelectTier(activeMobileTier.name);
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <PricingCalculator
        lang={content.dir === 'rtl' ? 'ar' : 'fr'}
        onSelectEstimate={onSelectTier}
      />
    </section>
  );
}
