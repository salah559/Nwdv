import { ArrowUpRight, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { PricingTier, StudioContent } from '../data/novawebData';

interface PricingSectionProps {
  content: StudioContent;
  pricingProgressRef: React.RefObject<number>;
  onSelectTier: (tierName: string) => void;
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

  const fanX = compact ? 0 : idx === 0 ? (1 - revealT) * 28 : idx === 2 ? (1 - revealT) * -28 : 0;
  const fanRotY = compact ? 0 : idx === 0 ? (1 - revealT) * 7 : idx === 2 ? (1 - revealT) * -7 : 0;
  const yShift = (1 - revealT) * 24;
  const scale = 0.88 + 0.12 * revealT;

  return (
    <div
      className="h-full [perspective:1100px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        opacity: revealT,
        transform: `translate3d(${fanX.toFixed(1)}px, ${yShift.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
        pointerEvents: revealT > 0.35 ? 'auto' : 'none',
      }}
    >
      <div
        className={`relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] border bg-card transition-[transform,border-color,box-shadow] duration-300 ease-out will-change-transform ${
          compact ? 'gap-4 p-4.5' : 'gap-4 p-5 lg:p-6'
        } ${
          tier.featured
            ? 'border-accent/65 shadow-[0_0_40px_-10px_color-mix(in_srgb,var(--accent)_42%,transparent),0_22px_50px_-28px_rgb(0_0_0/0.35)]'
            : 'border-foreground/[0.09] hover:border-accent/50'
        }`}
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y + fanRotY}deg)`,
        }}
      >
        {/* Top emerald circuit inlet port */}
        <span
          aria-hidden="true"
          className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-accent/75 to-transparent"
          style={{ opacity: 0.35 + 0.65 * revealT }}
        />

        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-semibold tracking-[-0.02em] text-foreground">{tier.name}</h3>
            {tier.badge && (
              <span className="text-xs font-medium text-accent-ink">{popularLabel}</span>
            )}
          </div>

          <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground lg:text-[13px]">
            {customScope ? tier.customQuoteNote : tier.description}
          </p>

          <div className="mt-3.5 border-y border-border py-2.5">
            <p className="text-xl font-semibold tracking-tight text-foreground tabular-nums lg:text-2xl">
              {tier.priceLabel}
            </p>
          </div>

          <ul className="mt-3.5 space-y-2">
            {tier.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2 text-[12.5px] text-foreground lg:text-[13px]">
                <Check className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onSelect}
          className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-medium whitespace-nowrap transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm ${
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
  const [customScope, setCustomScope] = useState(false);
  const [mobileTierIdx, setMobileTierIdx] = useState(1);
  const [progress, setProgress] = useState(0);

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

  // Continuous scroll timeline driven directly from the upper-center WebGL Logo Hub:
  // 0.02 -> 0.24 : Squircle Hub wraps WebGL Logo at (50%, 50% - 14vh)
  // 0.14 -> 0.44 : 3-way emerald SVG circuit paths draw outward from bottom of Hub
  // 0.30 -> 0.64 : All 3 Pricing Tier Cards unfurl outward from circuit tips
  // 0.80 -> 0.98 : Cards & branches retract back cleanly into the Logo Core
  const retractCards = 1 - smoothstep(0.8, 0.94, progress);
  const retractBranches = 1 - smoothstep(0.84, 0.97, progress);
  const retractHub = 1 - smoothstep(0.88, 0.99, progress);

  const headerT = smoothstep(0.06, 0.28, progress) * retractCards;
  const hubT = smoothstep(0.02, 0.24, progress) * retractHub;
  const centerBranchT = smoothstep(0.14, 0.42, progress) * retractBranches;
  const wingBranchT = smoothstep(0.2, 0.48, progress) * retractBranches;
  const centerCardT = smoothstep(0.28, 0.56, progress) * retractCards;
  const wingCardT = smoothstep(0.36, 0.64, progress) * retractCards;

  const tiers = content.pricingSection.tiers;
  const activeMobileTier = tiers[mobileTierIdx] || tiers[0];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="pricing-title"
      className="relative z-10 -mt-[100svh] h-[250svh] bg-transparent text-foreground"
    >
      {/* Anchor target right at the fully bloomed stage */}
      <div
        id="pricing"
        aria-hidden="true"
        className="pointer-events-none absolute top-[76svh] h-px w-px scroll-mt-0"
      />

      <div className="sticky top-0 flex h-svh min-h-[630px] flex-col justify-between overflow-hidden bg-transparent pt-16 pb-5 sm:pt-20 sm:pb-7">
        {/* Top Editorial Row: Title + Subheading + Interactive Scope Switcher */}
        <div
          className="relative z-20 mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-10"
          style={{
            opacity: headerT,
            transform: `translate3d(0, ${((1 - headerT) * -16).toFixed(1)}px, 0)`,
            pointerEvents: headerT > 0.35 ? 'auto' : 'none',
          }}
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8">
            <div>
              <h2
                id="pricing-title"
                className="text-[clamp(1.45rem,2.7vw,2.4rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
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

        {/* CENTER-UPPER HUB OVERLAY: Pixel-locked over the WebGL Logo at (50vw, 50vh - 14vh) / mobile (-16vh) */}
        <div
          className="pointer-events-none absolute left-1/2 top-[calc(50%-16vh)] z-10 -translate-x-1/2 -translate-y-1/2 md:top-[calc(50%-14vh)]"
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
          <div className="relative size-[68px] rounded-[18px] border border-accent/55 bg-transparent shadow-[0_0_38px_-6px_color-mix(in_srgb,var(--accent)_44%,transparent)] md:size-[78px]" />
        </div>

        {/* DESKTOP: 3-Way Emerald Circuit Tree + 3 Connected Pricing Cards */}
        <div className="relative z-20 mx-auto hidden w-full max-w-[1160px] px-6 md:block lg:px-10">
          {/* SVG Circuit Tree connecting exact bottom of Logo Hub -> Top Ports of 3 Cards */}
          <svg
            viewBox="0 0 1120 74"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none mx-auto -mb-px block h-[58px] w-full overflow-visible lg:h-[68px]"
          >
            {/* Center Spine -> Featured Middle Card */}
            <path
              d="M 560 0 L 560 74"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
              opacity={0.85}
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - centerBranchT}
            />
            {/* Left Curved Branch -> Starter Card */}
            <path
              d="M 544 4 C 544 36, 180 18, 180 74"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.75"
              opacity={0.8}
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - wingBranchT}
            />
            {/* Right Curved Branch -> Custom / Enterprise Card */}
            <path
              d="M 576 4 C 576 36, 940 18, 940 74"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.75"
              opacity={0.8}
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - wingBranchT}
            />

            {/* Endpoint Glow Dots on Card Top Inlets */}
            <circle cx="560" cy="72" r="3" fill="var(--accent)" opacity={centerBranchT > 0.85 ? 1 : 0} />
            <circle cx="180" cy="72" r="3" fill="var(--accent)" opacity={wingBranchT > 0.85 ? 1 : 0} />
            <circle cx="940" cy="72" r="3" fill="var(--accent)" opacity={wingBranchT > 0.85 ? 1 : 0} />
          </svg>

          <div dir="ltr" className="grid grid-cols-3 items-stretch gap-5 lg:gap-6">
            {tiers.map((tier, idx) => (
              <div key={tier.id} dir={content.dir} className="h-full">
                <ConnectedPricingCard
                  tier={tier}
                  idx={idx}
                  revealT={idx === 1 ? centerCardT : wingCardT}
                  customScope={customScope}
                  popularLabel={content.pricingSection.popularLabel}
                  onSelect={() => {
                    onSelectTier(tier.name);
                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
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

        {/* MOBILE: Compact Vertical Circuit Feeder + 3-Tier Switcher Tabs + Active Tier Card */}
        <div className="relative z-20 mx-auto w-full max-w-[400px] px-5 md:hidden">
          <svg
            viewBox="0 0 320 34"
            aria-hidden="true"
            className="mx-auto block h-7 w-full overflow-visible"
          >
            <path
              d="M 160 0 L 160 34"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.75"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - centerBranchT}
            />
            <circle cx="160" cy="32" r="2.8" fill="var(--accent)" opacity={centerBranchT > 0.85 ? 1 : 0} />
          </svg>

          <div
            className="mb-2.5 grid grid-cols-3 gap-1 rounded-xl bg-muted/95 p-1"
            style={{
              opacity: centerCardT,
              pointerEvents: centerCardT > 0.35 ? 'auto' : 'none',
            }}
          >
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

          {activeMobileTier && (
            <ConnectedPricingCard
              tier={activeMobileTier}
              idx={mobileTierIdx}
              revealT={centerCardT}
              customScope={customScope}
              popularLabel={content.pricingSection.popularLabel}
              compact
              onSelect={() => {
                onSelectTier(activeMobileTier.name);
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          )}
        </div>
      </div>
    </section>
  );
}
