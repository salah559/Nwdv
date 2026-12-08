import {
  AnalyticsUpIcon,
  CloudIcon,
  CodeIcon,
  PaintBrush02Icon,
  ShoppingBag02Icon,
  SmartPhone01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight, Check } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ServiceCategoryKey, StudioContent } from '../data/novawebData';
import { scrollToSection } from '../utils/scrollToSection';

interface ServicesCatalogSectionProps {
  content: StudioContent;
  servicesProgressRef: React.RefObject<number>;
  onSelectService: (packageName: string) => void;
}

interface ServiceWire {
  d: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  side: 'left' | 'right';
}

const SERVICE_ICONS = [
  PaintBrush02Icon,
  CodeIcon,
  ShoppingBag02Icon,
  SmartPhone01Icon,
  AnalyticsUpIcon,
  CloudIcon,
] as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / Math.max(e1 - e0, 0.0001));
  return t * t * (3 - 2 * t);
};

export function ServicesCatalogSection({
  content,
  servicesProgressRef,
  onSelectService,
}: ServicesCatalogSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const hubBoxRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [wireLayout, setWireLayout] = useState<{ w: number; h: number; wires: ServiceWire[] }>({
    w: 0,
    h: 0,
    wires: [],
  });
  const [progress, setProgress] = useState(0);
  const [activeCategory, setActiveCategory] = useState<ServiceCategoryKey>('all');
  const [selectedIdx, setSelectedIdx] = useState<number>(2); // Default spotlight on E-Commerce

  const catalog = content.servicesCatalog;
  const items = catalog.items;

  const measureWires = useCallback(() => {
    if (!stickyRef.current || !hubBoxRef.current) return;
    const stageRect = stickyRef.current.getBoundingClientRect();
    const hubRect = hubBoxRef.current.getBoundingClientRect();
    if (stageRect.width < 768 || hubRect.width < 10) return;

    const hubLeftX = hubRect.left - stageRect.left;
    const hubRightX = hubRect.right - stageRect.left;
    const hubCenterY = hubRect.top + hubRect.height / 2 - stageRect.top;

    const wires: ServiceWire[] = items.map((_, idx) => {
      const cardEl = cardRefs.current[idx];
      const isLeft = idx < 3;
      const rowInCol = idx % 3;
      const startX = isLeft ? hubLeftX : hubRightX;
      const startY = hubCenterY + (rowInCol - 1) * 14;

      if (!cardEl) {
        return { d: '', startX, startY, endX: startX, endY: startY, side: isLeft ? 'left' : 'right' };
      }

      const r = cardEl.getBoundingClientRect();
      const endX = isLeft ? r.right - stageRect.left : r.left - stageRect.left;
      const endY = r.top + r.height / 2 - stageRect.top;
      const ctrlX = startX + (endX - startX) * 0.52;

      return {
        d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${ctrlX.toFixed(1)} ${startY.toFixed(1)}, ${ctrlX.toFixed(1)} ${endY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
        startX,
        startY,
        endX,
        endY,
        side: isLeft ? 'left' : 'right',
      };
    });

    setWireLayout({ w: stageRect.width, h: stageRect.height, wires });
  }, [items]);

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
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const raw = clamp01(-rect.top / totalScrollable);
      servicesProgressRef.current = raw;
      setProgress((prev) => (Math.abs(prev - raw) < 0.002 ? prev : raw));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [servicesProgressRef]);

  const retractCards = 1 - smoothstep(0.8, 0.94, progress);
  const retractWires = 1 - smoothstep(0.84, 0.97, progress);
  const retractHub = 1 - smoothstep(0.88, 0.99, progress);

  const hubT = smoothstep(0.02, 0.2, progress) * retractHub;
  const headerT = smoothstep(0.06, 0.26, progress) * retractCards;
  const wireT = smoothstep(0.14, 0.42, progress) * retractWires;

  const rowT = [
    smoothstep(0.22, 0.46, progress) * retractCards,
    smoothstep(0.28, 0.52, progress) * retractCards,
    smoothstep(0.34, 0.58, progress) * retractCards,
  ];

  // Filtered indices for mobile & category spotlighting
  const matchingIndices = items
    .map((item, idx) => (activeCategory === 'all' || item.category === activeCategory ? idx : -1))
    .filter((idx) => idx !== -1);

  const activeMobileIdx = matchingIndices.includes(selectedIdx)
    ? selectedIdx
    : (matchingIndices[0] ?? 0);
  const activeMobileService = items[activeMobileIdx] ?? items[0];
  const MobileIcon =
    SERVICE_ICONS[(Number(activeMobileService?.num ?? 1) - 1) % SERVICE_ICONS.length] ?? CodeIcon;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="services-catalog-title"
      className="pointer-events-none relative z-10 -mt-[100svh] h-[260svh] bg-transparent text-foreground"
    >
      {/* Anchor target positioned dead-center in the 100% bloomed plateau */}
      <div
        id="services"
        aria-hidden="true"
        className="pointer-events-none absolute top-[95svh] h-px w-px scroll-mt-0"
      />

      <div
        ref={stickyRef}
        className="pointer-events-none sticky top-0 flex h-svh min-h-[580px] flex-col justify-between overflow-hidden bg-transparent pt-16 pb-4 md:pt-18 md:pb-5"
      >
        {/* DESKTOP 1:1 Pixel SVG Circuit Branches from Center WebGL Hub -> All 6 Service Cards */}
        {wireLayout.w > 0 && wireLayout.h > 0 && (
          <svg
            viewBox={`0 0 ${wireLayout.w} ${wireLayout.h}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible md:block"
          >
            {wireLayout.wires.map((wire, idx) => {
              if (!wire.d) return null;
              const item = items[idx];
              const matches = activeCategory === 'all' || item?.category === activeCategory;
              const isSelected = selectedIdx === idx;
              const activeWire = matches && (isSelected || activeCategory !== 'all');

              return (
                <g key={`srv-wire-${idx}`}>
                  {activeWire && (
                    <path
                      d={wire.d}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      opacity={0.18 * wireT}
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - wireT}
                    />
                  )}
                  <path
                    d={wire.d}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={activeWire ? '2.1' : '1.25'}
                    strokeLinecap="round"
                    opacity={matches ? (activeWire ? 0.92 : 0.42) : 0.12}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - wireT}
                  />
                  <circle
                    cx={wire.startX}
                    cy={wire.startY}
                    r={activeWire ? '2.8' : '2'}
                    fill="var(--accent)"
                    opacity={hubT * (matches ? 0.9 : 0.25)}
                  />
                  <circle
                    cx={wire.endX}
                    cy={wire.endY}
                    r={activeWire ? '3.8' : '2.4'}
                    fill="var(--accent)"
                    opacity={wireT > 0.84 ? (matches ? 1 : 0.2) : 0}
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* DESKTOP Editorial Heading + Interactive Category Filter Tabs */}
        <div
          className="relative z-20 mx-auto hidden w-full max-w-[1220px] px-6 md:block lg:px-10"
          style={{
            opacity: headerT,
            transform: `translate3d(0, ${((1 - headerT) * -14).toFixed(1)}px, 0)`,
            pointerEvents: headerT > 0.35 ? 'auto' : 'none',
          }}
        >
          <div className="flex items-end justify-between gap-6">
            <div>
              <h2
                id="services-catalog-title"
                className="max-w-[28ch] text-[clamp(1.35rem,2.4vw,2.15rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
              >
                {catalog.heading}
              </h2>
              <p className="mt-1 max-w-[54ch] text-[12.5px] leading-snug text-muted-foreground">
                {catalog.subheading}
              </p>
            </div>

            <div
              role="group"
              aria-label={content.nav.services}
              className="inline-flex shrink-0 gap-1 rounded-xl bg-muted/95 p-1 backdrop-blur-md"
            >
              {catalog.categories.map((cat) => {
                const isActive = cat.key === activeCategory;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCategory(cat.key)}
                    aria-pressed={isActive}
                    className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* DESKTOP Center Logo Hub Core Frame pixel-locked at exact (50vw, 50vh) */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 md:block"
          style={{ opacity: hubT }}
        >
          {[1, 2].map((ringIdx) => (
            <span
              key={`srv-ring-${ringIdx}`}
              aria-hidden="true"
              style={{
                width: `${82 + ringIdx * 20}px`,
                height: `${82 + ringIdx * 20}px`,
                opacity: hubT * (0.36 - ringIdx * 0.1),
                transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * hubT})`,
              }}
              className="absolute left-1/2 top-1/2 rounded-[22px] border border-accent/65"
            />
          ))}
          <div
            ref={hubBoxRef}
            className="relative size-[82px] rounded-[18px] border border-accent/60 bg-transparent shadow-[0_0_40px_-6px_color-mix(in_srgb,var(--accent)_45%,transparent)]"
          />
        </div>

        {/* DESKTOP 3-Column Hub Grid: [3 Left Services] — [WebGL Logo Core Void] — [3 Right Services] */}
        <div
          dir="ltr"
          className="pointer-events-none relative z-20 mx-auto my-auto hidden w-full max-w-[1220px] px-6 md:block lg:px-10"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_136px_minmax(0,1fr)] items-center gap-4 lg:gap-6">
            {/* LEFT COLUMN (01, 02, 03) */}
            <div className="flex flex-col gap-3">
              {items.slice(0, 3).map((service, idx) => {
                const t = rowT[idx] ?? 0;
                const IconComp = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                const matches = activeCategory === 'all' || service.category === activeCategory;
                const isSelected = selectedIdx === idx;
                const slideX = (1 - t) * -22;

                return (
                  <div
                    key={service.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    dir={content.dir}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={() => setSelectedIdx(idx)}
                    style={{
                      opacity: t * (matches ? 1 : 0.3),
                      transform: `translate3d(${slideX.toFixed(1)}px, 0, 0) scale(${(0.93 + 0.07 * t).toFixed(3)})`,
                      pointerEvents: t > 0.35 ? 'auto' : 'none',
                    }}
                    className={`group relative cursor-pointer overflow-hidden rounded-[18px] border bg-card/95 p-3.5 transition-[border-color,box-shadow,opacity] duration-200 ${
                      isSelected && matches
                        ? 'border-accent/65 shadow-[0_0_32px_-10px_color-mix(in_srgb,var(--accent)_42%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.35)]'
                        : 'border-foreground/[0.10] hover:border-accent/45'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-accent/70 to-transparent transition-opacity ${
                        isSelected && matches ? 'opacity-90' : 'opacity-25'
                      }`}
                    />
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="font-mono font-semibold tabular-nums text-accent-ink">
                            {service.num}.
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{service.timeline}</span>
                        </div>
                        <h3 className="mt-0.5 truncate text-[14px] font-semibold tracking-[-0.015em] text-foreground">
                          {service.title}
                        </h3>
                      </div>
                      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-foreground/[0.08] bg-muted text-accent-ink">
                        <HugeiconsIcon icon={IconComp} size={15} strokeWidth={1.9} />
                      </span>
                    </div>

                    <p className="mt-1 line-clamp-1 text-[12px] text-muted-foreground">
                      {service.summary}
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-2">
                      <div className="min-w-0 flex-1 space-y-0.5">
                        {service.deliverables.slice(0, 2).map((d) => (
                          <div key={d} className="flex items-center gap-1.5 text-[11px] text-foreground/85">
                            <Check className="size-3 shrink-0 text-accent" aria-hidden="true" />
                            <span className="truncate">{d}</span>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectService(service.title);
                          scrollToSection('#contact');
                        }}
                        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full bg-foreground px-3 text-[11px] font-medium text-background whitespace-nowrap transition-opacity hover:opacity-90"
                      >
                        <span>{catalog.requestCta}</span>
                        <ArrowUpRight className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* CENTER VOID over real WebGL NW Logo */}
            <div className="h-[240px]" aria-hidden="true" />

            {/* RIGHT COLUMN (04, 05, 06) */}
            <div className="flex flex-col gap-3">
              {items.slice(3, 6).map((service, rIdx) => {
                const idx = rIdx + 3;
                const t = rowT[rIdx] ?? 0;
                const IconComp = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                const matches = activeCategory === 'all' || service.category === activeCategory;
                const isSelected = selectedIdx === idx;
                const slideX = (1 - t) * 22;

                return (
                  <div
                    key={service.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    dir={content.dir}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={() => setSelectedIdx(idx)}
                    style={{
                      opacity: t * (matches ? 1 : 0.3),
                      transform: `translate3d(${slideX.toFixed(1)}px, 0, 0) scale(${(0.93 + 0.07 * t).toFixed(3)})`,
                      pointerEvents: t > 0.35 ? 'auto' : 'none',
                    }}
                    className={`group relative cursor-pointer overflow-hidden rounded-[18px] border bg-card/95 p-3.5 transition-[border-color,box-shadow,opacity] duration-200 ${
                      isSelected && matches
                        ? 'border-accent/65 shadow-[0_0_32px_-10px_color-mix(in_srgb,var(--accent)_42%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.35)]'
                        : 'border-foreground/[0.10] hover:border-accent/45'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-accent/70 to-transparent transition-opacity ${
                        isSelected && matches ? 'opacity-90' : 'opacity-25'
                      }`}
                    />
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="font-mono font-semibold tabular-nums text-accent-ink">
                            {service.num}.
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{service.timeline}</span>
                        </div>
                        <h3 className="mt-0.5 truncate text-[14px] font-semibold tracking-[-0.015em] text-foreground">
                          {service.title}
                        </h3>
                      </div>
                      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-foreground/[0.08] bg-muted text-accent-ink">
                        <HugeiconsIcon icon={IconComp} size={15} strokeWidth={1.9} />
                      </span>
                    </div>

                    <p className="mt-1 line-clamp-1 text-[12px] text-muted-foreground">
                      {service.summary}
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-2">
                      <div className="min-w-0 flex-1 space-y-0.5">
                        {service.deliverables.slice(0, 2).map((d) => (
                          <div key={d} className="flex items-center gap-1.5 text-[11px] text-foreground/85">
                            <Check className="size-3 shrink-0 text-accent" aria-hidden="true" />
                            <span className="truncate">{d}</span>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectService(service.title);
                          scrollToSection('#contact');
                        }}
                        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full bg-foreground px-3 text-[11px] font-medium text-background whitespace-nowrap transition-opacity hover:opacity-90"
                      >
                        <span>{catalog.requestCta}</span>
                        <ArrowUpRight className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* DEDICATED MOBILE (< md): Unified 19% Hub Crown + Downward Wire + Slide Service Deck */}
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
              className="text-center text-[16.5px] font-semibold leading-snug tracking-tight text-foreground"
              style={{ opacity: headerT }}
            >
              {content.nav.services}
            </h2>

            {/* Mobile Filter Bar + 6 Service Selector Tabs */}
            <div
              className="mt-2 flex w-full shrink-0 flex-col gap-1.5"
              style={{ opacity: rowT[0], pointerEvents: rowT[0] > 0.35 ? 'auto' : 'none' }}
            >
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-muted/95 p-1">
                {catalog.categories.map((cat) => (
                  <button
                    key={`m-cat-${cat.key}`}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.key);
                      const firstMatch = items.findIndex(
                        (it) => cat.key === 'all' || it.category === cat.key,
                      );
                      if (firstMatch !== -1) setSelectedIdx(firstMatch);
                    }}
                    className={`h-7 truncate rounded-lg px-1 text-[10.5px] font-medium transition-colors ${
                      activeCategory === cat.key
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-6 gap-1 rounded-xl bg-muted/95 p-1">
                {items.map((srv, idx) => {
                  const matches = activeCategory === 'all' || srv.category === activeCategory;
                  const isActive = idx === activeMobileIdx;
                  return (
                    <button
                      key={`m-srv-${srv.id}`}
                      type="button"
                      onClick={() => {
                        if (!matches) setActiveCategory('all');
                        setSelectedIdx(idx);
                      }}
                      className={`h-7 rounded-lg font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                        isActive
                          ? 'bg-card text-foreground shadow-sm'
                          : matches
                            ? 'text-muted-foreground hover:text-foreground'
                            : 'text-muted-foreground/40'
                      }`}
                    >
                      {srv.num}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeMobileService && (
              <div
                style={{
                  opacity: rowT[0],
                  transform: `translate3d(0, ${((1 - rowT[0]) * 14).toFixed(1)}px, 0)`,
                  pointerEvents: rowT[0] > 0.35 ? 'auto' : 'none',
                }}
                className="mt-2.5 flex min-h-0 w-full flex-1 flex-col justify-between overflow-y-auto rounded-[22px] border border-accent/45 bg-card p-3.5 shadow-[0_18px_46px_-24px_rgb(0_0_0/0.4)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-mono font-semibold tabular-nums text-accent-ink">
                        {activeMobileService.num}.
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activeMobileService.timeline}</span>
                    </div>
                    <span className="inline-flex size-8 items-center justify-center rounded-xl border border-accent/40 bg-accent-soft text-accent-ink">
                      <HugeiconsIcon icon={MobileIcon} size={16} strokeWidth={1.9} />
                    </span>
                  </div>

                  <h3 className="mt-2 text-[15px] font-semibold leading-snug text-foreground">
                    {activeMobileService.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {activeMobileService.summary}
                  </p>

                  <ul className="mt-2.5 space-y-1.5 border-t border-border pt-2.5">
                    {activeMobileService.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-1.5 text-[11.5px] leading-snug text-foreground/90">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                  <span className="truncate text-[11px] text-muted-foreground">
                    {activeMobileService.recommendedPackage}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectService(activeMobileService.title);
                      scrollToSection('#contact');
                    }}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-foreground px-3.5 text-xs font-medium text-background whitespace-nowrap"
                  >
                    <span>{catalog.requestCta}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
