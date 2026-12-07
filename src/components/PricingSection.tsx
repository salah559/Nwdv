import { ArrowUpRight, Check } from 'lucide-react';
import { useState } from 'react';
import type { PricingTier, StudioContent } from '../data/novawebData';
import { ScrollReveal } from './ScrollReveal';

interface PricingSectionProps {
  content: StudioContent;
  onSelectTier: (tierName: string) => void;
}

function TiltPricingCard({
  tier,
  customScope,
  popularLabel,
  onSelect,
}: {
  tier: PricingTier;
  customScope: boolean;
  popularLabel: string;
  onSelect: () => void;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 6, y: px * 6 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div className="h-full [perspective:1100px]" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
      <div
        className={`relative grid h-full content-between gap-8 overflow-hidden rounded-[24px] border p-7 sm:p-8 transition-[transform,border-color] duration-300 ease-out will-change-transform ${
          tier.featured
            ? 'border-accent/55 bg-card/96 shadow-[0_28px_80px_-42px_color-mix(in_srgb,var(--accent)_42%,transparent)]'
            : 'border-foreground/[0.08] bg-card/94 hover:border-foreground/20'
        }`}
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-accent/70 to-transparent"
        />

        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground">{tier.name}</h3>
            {tier.badge && (
              <span className="text-xs font-medium text-accent-ink">{popularLabel}</span>
            )}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {customScope ? tier.customQuoteNote : tier.description}
          </p>

          <div className="mt-6 border-y border-border py-4">
            <p className="text-2xl font-medium tracking-tight text-foreground tabular-nums">
              {tier.priceLabel}
            </p>
          </div>

          <ul className="mt-6 space-y-3">
            {tier.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-sm text-foreground">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onSelect}
          className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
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

export function PricingSection({ content, onSelectTier }: PricingSectionProps) {
  const [customScope, setCustomScope] = useState(false);

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-24 pb-24 sm:pb-36">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10">
        <ScrollReveal>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
            <h2
              id="pricing-title"
              className="max-w-[18ch] text-[clamp(2rem,4vw,3.5rem)] font-normal leading-[1.12] tracking-[-0.035em] text-balance text-foreground"
            >
              {content.pricingSection.heading}
            </h2>
            <p className="max-w-[440px] text-[16px] leading-relaxed text-muted-foreground lg:pb-1">
              {content.pricingSection.subheading}
            </p>
          </div>
        </ScrollReveal>

        {/* Interactive Scope Switcher */}
        <ScrollReveal delay={80}>
          <div className="mt-10 flex items-center gap-3">
            <div className="inline-flex rounded-xl bg-muted/95 p-1" role="group" aria-label="Package scope view">
              <button
                type="button"
                onClick={() => setCustomScope(false)}
                className={`h-9 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  !customScope ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {content.pricingSection.toggleStandard}
              </button>
              <button
                type="button"
                onClick={() => setCustomScope(true)}
                className={`h-9 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  customScope ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {content.pricingSection.toggleCustom}
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* 3 Perspective-Tilt Pricing Cards */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {content.pricingSection.tiers.map((tier, idx) => (
            <ScrollReveal key={tier.id} delay={idx * 110} className="h-full">
              <TiltPricingCard
                tier={tier}
                customScope={customScope}
                popularLabel={content.pricingSection.popularLabel}
                onSelect={() => {
                  onSelectTier(tier.name);
                  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                }}
              />
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delay={160}>
          <p className="mt-6 text-xs text-muted-foreground">{content.pricingSection.paymentNote}</p>
        </ScrollReveal>
      </div>
    </section>
  );
}
