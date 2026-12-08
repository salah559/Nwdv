import { CheckCircle2, CornerDownLeft, CornerDownRight, Loader2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Lang, StudioContent } from '../data/novawebData';
import { NOVAWEB_CONTACT } from '../data/novawebData';
import { submitProjectInquiry } from '../firebase';

interface FaqAndContactSectionProps {
  content: StudioContent;
  lang: Lang;
  faqProgressRef: React.RefObject<number>;
  contactProgressRef: React.RefObject<number>;
  selectedPackage: string;
  onChangeSelectedPackage: (pkg: string) => void;
}

interface WirePath {
  d: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface FaqWiresState {
  w: number;
  h: number;
  leftWires: WirePath[];
  rightWire: WirePath | null;
}

interface ContactWiresState {
  w: number;
  h: number;
  leftWire: WirePath | null;
  rightWire: WirePath | null;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / Math.max(e1 - e0, 0.0001));
  return t * t * (3 - 2 * t);
};

export function FaqAndContactSection({
  content,
  lang,
  faqProgressRef,
  contactProgressRef,
  selectedPackage,
  onChangeSelectedPackage,
}: FaqAndContactSectionProps) {
  const faqRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);

  // DOM measurement refs for 1:1 pixel-exact SVG wiring
  const faqStickyRef = useRef<HTMLDivElement>(null);
  const faqHubBoxRef = useRef<HTMLDivElement>(null);
  const faqItemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const faqAnswerBoxRef = useRef<HTMLDivElement>(null);

  const contactStickyRef = useRef<HTMLDivElement>(null);
  const contactHubBoxRef = useRef<HTMLDivElement>(null);
  const contactLeftCardRef = useRef<HTMLDivElement>(null);
  const contactRightCardRef = useRef<HTMLDivElement>(null);

  const [faqWires, setFaqWires] = useState<FaqWiresState>({ w: 0, h: 0, leftWires: [], rightWire: null });
  const [contactWires, setContactWires] = useState<ContactWiresState>({ w: 0, h: 0, leftWire: null, rightWire: null });

  const [faqP, setFaqP] = useState(0);
  const [contactP, setContactP] = useState(0);
  const [manualFaqIdx, setManualFaqIdx] = useState<number | null>(null);
  const [mobileContactTab, setMobileContactTab] = useState<'form' | 'studio'>('form');

  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lastSubmittedId, setLastSubmittedId] = useState('');

  const faqs = content.faqSection.items;
  const ArrowIcon = lang === 'ar' ? CornerDownLeft : CornerDownRight;

  // Scroll advances active FAQ smoothly unless user manually picked a specific question
  const scrollDrivenFaqIdx = Math.min(
    faqs.length - 1,
    Math.max(0, Math.floor(clamp01((faqP - 0.24) / 0.56) * faqs.length)),
  );
  const activeFaqIndex = manualFaqIdx !== null ? manualFaqIdx : scrollDrivenFaqIdx;
  const currentFaq = faqs[activeFaqIndex] || faqs[0];

  const measureAllWires = useCallback(() => {
    // 1. Measure exact desktop FAQ button & Answer Card ports relative to sticky viewport
    if (faqStickyRef.current && faqHubBoxRef.current && faqAnswerBoxRef.current) {
      const stageRect = faqStickyRef.current.getBoundingClientRect();
      const hubRect = faqHubBoxRef.current.getBoundingClientRect();
      const ansRect = faqAnswerBoxRef.current.getBoundingClientRect();

      if (stageRect.width > 100 && hubRect.width > 10 && ansRect.width > 10) {
        const hubLeftX = hubRect.left - stageRect.left;
        const hubRightX = hubRect.right - stageRect.left;
        const hubCenterY = hubRect.top + hubRect.height / 2 - stageRect.top;

        const leftWires: WirePath[] = faqs.map((_, idx) => {
          const li = faqItemRefs.current[idx];
          if (!li) {
            return { d: '', startX: hubLeftX, startY: hubCenterY, endX: hubLeftX, endY: hubCenterY };
          }
          const r = li.getBoundingClientRect();
          const endX = r.right - stageRect.left;
          const endY = r.top + r.height / 2 - stageRect.top;
          const portSpread = (idx - (faqs.length - 1) / 2) * 8;
          const startY = hubCenterY + portSpread;
          const ctrlX = hubLeftX - (hubLeftX - endX) * 0.52;
          return {
            d: `M ${hubLeftX.toFixed(1)} ${startY.toFixed(1)} C ${ctrlX.toFixed(1)} ${startY.toFixed(1)}, ${ctrlX.toFixed(1)} ${endY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
            startX: hubLeftX,
            startY,
            endX,
            endY,
          };
        });

        const ansLeftX = ansRect.left - stageRect.left;
        const ansCenterY = ansRect.top + ansRect.height / 2 - stageRect.top;
        const rCtrlX = hubRightX + (ansLeftX - hubRightX) * 0.5;
        const rightWire: WirePath = {
          d: `M ${hubRightX.toFixed(1)} ${hubCenterY.toFixed(1)} C ${rCtrlX.toFixed(1)} ${hubCenterY.toFixed(1)}, ${rCtrlX.toFixed(1)} ${ansCenterY.toFixed(1)}, ${ansLeftX.toFixed(1)} ${ansCenterY.toFixed(1)}`,
          startX: hubRightX,
          startY: hubCenterY,
          endX: ansLeftX,
          endY: ansCenterY,
        };

        setFaqWires({ w: stageRect.width, h: stageRect.height, leftWires, rightWire });
      }
    }

    // 2. Measure exact desktop Contact card inlets relative to sticky viewport
    if (
      contactStickyRef.current &&
      contactHubBoxRef.current &&
      contactLeftCardRef.current &&
      contactRightCardRef.current
    ) {
      const stageRect = contactStickyRef.current.getBoundingClientRect();
      const hubRect = contactHubBoxRef.current.getBoundingClientRect();
      const leftRect = contactLeftCardRef.current.getBoundingClientRect();
      const rightRect = contactRightCardRef.current.getBoundingClientRect();

      if (stageRect.width > 100 && hubRect.width > 10 && leftRect.width > 10) {
        const hubBotY = hubRect.bottom - stageRect.top;
        const hubLeftX = hubRect.left + hubRect.width * 0.34 - stageRect.left;
        const hubRightX = hubRect.left + hubRect.width * 0.66 - stageRect.left;

        const lEndX = leftRect.left + leftRect.width / 2 - stageRect.left;
        const lEndY = leftRect.top - stageRect.top;
        const lCtrlY = hubBotY + (lEndY - hubBotY) * 0.55;

        const rEndX = rightRect.left + rightRect.width / 2 - stageRect.left;
        const rEndY = rightRect.top - stageRect.top;
        const rCtrlY = hubBotY + (rEndY - hubBotY) * 0.55;

        setContactWires({
          w: stageRect.width,
          h: stageRect.height,
          leftWire: {
            d: `M ${hubLeftX.toFixed(1)} ${hubBotY.toFixed(1)} C ${hubLeftX.toFixed(1)} ${lCtrlY.toFixed(1)}, ${lEndX.toFixed(1)} ${(hubBotY + (lEndY - hubBotY) * 0.3).toFixed(1)}, ${lEndX.toFixed(1)} ${lEndY.toFixed(1)}`,
            startX: hubLeftX,
            startY: hubBotY,
            endX: lEndX,
            endY: lEndY,
          },
          rightWire: {
            d: `M ${hubRightX.toFixed(1)} ${hubBotY.toFixed(1)} C ${hubRightX.toFixed(1)} ${rCtrlY.toFixed(1)}, ${rEndX.toFixed(1)} ${(hubBotY + (rEndY - hubBotY) * 0.3).toFixed(1)}, ${rEndX.toFixed(1)} ${rEndY.toFixed(1)}`,
            startX: hubRightX,
            startY: hubBotY,
            endX: rEndX,
            endY: rEndY,
          },
        });
      }
    }
  }, [faqs]);

  useLayoutEffect(() => {
    measureAllWires();
  }, [measureAllWires, lang, submitted]);

  useEffect(() => {
    const ro = new ResizeObserver(() => measureAllWires());
    if (faqStickyRef.current) ro.observe(faqStickyRef.current);
    if (contactStickyRef.current) ro.observe(contactStickyRef.current);
    window.addEventListener('resize', measureAllWires, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureAllWires);
    };
  }, [measureAllWires]);

  useEffect(() => {
    if (!selectedPackage && content.pricingSection.tiers[0]) {
      onChangeSelectedPackage(content.pricingSection.tiers[0].name);
    }
  }, [selectedPackage, content.pricingSection.tiers, onChangeSelectedPackage]);

  useEffect(() => {
    const updateScroll = () => {
      if (faqRef.current) {
        const r = faqRef.current.getBoundingClientRect();
        const total = Math.max(faqRef.current.offsetHeight - window.innerHeight, 1);
        const raw = clamp01(-r.top / total);
        faqProgressRef.current = raw;
        setFaqP((prev) => (Math.abs(prev - raw) < 0.002 ? prev : raw));
      }
      if (contactRef.current) {
        const r = contactRef.current.getBoundingClientRect();
        const total = Math.max(contactRef.current.offsetHeight - window.innerHeight, 1);
        const raw = clamp01(-r.top / total);
        contactProgressRef.current = raw;
        setContactP((prev) => (Math.abs(prev - raw) < 0.002 ? prev : raw));
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [faqProgressRef, contactProgressRef]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim() || contactInfo.trim().length < 4 || message.trim().length < 3) {
      setError(content.contactSection.validationError);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const pkg = selectedPackage.trim() || content.pricingSection.tiers[0]?.name || 'Custom Project';
      const createdId = await submitProjectInquiry({
        name,
        contactInfo,
        packageName: pkg,
        message,
        lang,
      });
      setLastSubmittedId(createdId);
      setSubmitted(true);
    } catch {
      setError(
        lang === 'en'
          ? 'Could not send your brief right now. Please check your connection or reach us on WhatsApp.'
          : lang === 'fr'
            ? "Impossible d'envoyer votre demande pour le moment. Vérifiez votre connexion ou contactez-nous via WhatsApp."
            : 'تعذر إرسال طلبك حالياً. يرجى التحقق من الاتصال أو مراسلتنا عبر واتساب.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  // --- FAQ Choreography ---
  const faqRetractCards = 1 - smoothstep(0.8, 0.94, faqP);
  const faqRetractWires = 1 - smoothstep(0.84, 0.97, faqP);
  const faqRetractHub = 1 - smoothstep(0.88, 0.99, faqP);

  const faqHubT = smoothstep(0.02, 0.22, faqP) * faqRetractHub;
  const faqWireT = smoothstep(0.14, 0.44, faqP) * faqRetractWires;
  const faqLeftT = smoothstep(0.22, 0.5, faqP) * faqRetractCards;
  const faqRightT = smoothstep(0.28, 0.56, faqP) * faqRetractCards;

  // --- Contact Choreography ---
  const contRetractCards = 1 - smoothstep(0.84, 0.96, contactP);
  const contRetractWires = 1 - smoothstep(0.86, 0.97, contactP);
  const contRetractHub = 1 - smoothstep(0.89, 0.99, contactP);

  const contHubT = smoothstep(0.02, 0.2, contactP) * contRetractHub;
  const contHeaderT = smoothstep(0.05, 0.24, contactP) * contRetractCards;
  const contWireT = smoothstep(0.1, 0.36, contactP) * contRetractWires;
  const contCardT = smoothstep(0.16, 0.44, contactP) * contRetractCards;

  const knownPackageValues = new Set<string>([
    ...content.pricingSection.tiers.map((t) => t.name),
    ...content.servicesCatalog.items.map((s) => s.title),
    'Novaweb Profile',
  ]);

  return (
    <>
      {/* 1. STICKY FAQ NEURAL HUB STAGE */}
      <section
        ref={faqRef}
        aria-labelledby="faq-title"
        className="pointer-events-none relative z-10 -mt-[100svh] h-[240svh] bg-transparent text-foreground"
      >
        <div
          id="faq"
          aria-hidden="true"
          className="pointer-events-none absolute top-[70svh] h-px w-px scroll-mt-0"
        />

        <div
          ref={faqStickyRef}
          className="pointer-events-none sticky top-0 flex h-svh min-h-[540px] items-center overflow-hidden bg-transparent"
        >
          {/* Desktop 1:1 Pixel SVG Neural Wiring Overlay connecting real DOM Hub -> real Question Buttons -> real Answer Card */}
          {faqWires.w > 0 && faqWires.h > 0 && (
            <svg
              viewBox={`0 0 ${faqWires.w} ${faqWires.h}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible md:block"
            >
              {faqWires.leftWires.map((wire, idx) => {
                if (!wire.d) return null;
                const active = idx === activeFaqIndex;
                return (
                  <g key={`wire-${idx}`}>
                    {active && (
                      <path
                        d={wire.d}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="6"
                        strokeLinecap="round"
                        opacity={0.18 * faqWireT}
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={1 - faqWireT}
                      />
                    )}
                    <path
                      d={wire.d}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth={active ? '2.2' : '1.3'}
                      strokeLinecap="round"
                      opacity={active ? 0.92 : 0.28}
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - faqWireT}
                    />
                    <circle
                      cx={wire.startX}
                      cy={wire.startY}
                      r={active ? '2.8' : '2'}
                      fill="var(--accent)"
                      opacity={faqHubT * (active ? 0.95 : 0.45)}
                    />
                    <circle
                      cx={wire.endX}
                      cy={wire.endY}
                      r={active ? '4' : '2.4'}
                      fill="var(--accent)"
                      opacity={faqWireT > 0.84 ? (active ? 1 : 0.45) : 0}
                    />
                  </g>
                );
              })}

              {faqWires.rightWire && (
                <g>
                  <path
                    d={faqWires.rightWire.d}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    opacity={0.16 * faqWireT}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - faqWireT}
                  />
                  <path
                    d={faqWires.rightWire.d}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    opacity={0.92}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - faqWireT}
                  />
                  <circle
                    cx={faqWires.rightWire.startX}
                    cy={faqWires.rightWire.startY}
                    r="2.8"
                    fill="var(--accent)"
                    opacity={faqHubT * 0.95}
                  />
                  <circle
                    cx={faqWires.rightWire.endX}
                    cy={faqWires.rightWire.endY}
                    r="4"
                    fill="var(--accent)"
                    opacity={faqWireT > 0.84 ? 1 : 0}
                  />
                </g>
              )}
            </svg>
          )}

          {/* Desktop Center Logo Hub Frame at exact (50vw, 50vh + 2vh) */}
          <div
            className="pointer-events-none absolute left-1/2 top-[calc(50%+2vh)] z-20 hidden -translate-x-1/2 -translate-y-1/2 md:block"
            style={{ opacity: faqHubT }}
          >
            {[1, 2].map((ringIdx) => (
              <span
                key={`faq-ring-${ringIdx}`}
                aria-hidden="true"
                style={{
                  width: `${82 + ringIdx * 20}px`,
                  height: `${82 + ringIdx * 20}px`,
                  opacity: faqHubT * (0.36 - ringIdx * 0.1),
                  transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * faqHubT})`,
                }}
                className="absolute left-1/2 top-1/2 rounded-[22px] border border-accent/65"
              />
            ))}
            <div
              ref={faqHubBoxRef}
              className="relative size-[82px] rounded-[18px] border border-accent/60 bg-transparent shadow-[0_0_40px_-6px_color-mix(in_srgb,var(--accent)_45%,transparent)]"
            />
          </div>

          {/* Desktop placeholder removed for mobile; Mobile Hub Crown lives inside Mobile Layout */}

          {/* Desktop 3-Column Grid (Stationary outer slots so DOM measurement aligns 100% accurately with SVG) */}
          <div dir="ltr" className="pointer-events-none relative z-20 mx-auto hidden w-full max-w-[1180px] px-6 md:block lg:px-10">
            <div className="relative grid grid-cols-[minmax(0,5fr)_148px_minmax(0,5fr)] items-center gap-4">
              {/* Left Column: Questions */}
              <div
                dir={content.dir}
                style={{
                  opacity: faqLeftT,
                  pointerEvents: faqLeftT > 0.35 ? 'auto' : 'none',
                }}
              >
                <h2
                  id="faq-title"
                  className="text-[clamp(1.65rem,3vw,2.65rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
                >
                  {content.faqSection.heading}
                </h2>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted-foreground">
                  {content.faqSection.subheading}
                </p>

                <ul className="mt-5 flex flex-col gap-2">
                  {faqs.map((item, idx) => {
                    const pressed = idx === activeFaqIndex;
                    return (
                      <li
                        key={item.id}
                        ref={(el) => {
                          faqItemRefs.current[idx] = el;
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setManualFaqIdx(idx)}
                          aria-pressed={pressed}
                          className={`flex w-full items-center justify-between gap-3 rounded-[16px] px-4 py-2.5 text-start text-[13.5px] font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                            pressed
                              ? 'border border-accent/65 bg-foreground text-background shadow-[0_0_24px_-8px_color-mix(in_srgb,var(--accent)_55%,transparent)]'
                              : 'border border-foreground/[0.08] bg-card text-foreground hover:border-accent/45'
                          }`}
                        >
                          <span className="line-clamp-1">{item.question}</span>
                          <ArrowIcon
                            className={`size-4 shrink-0 transition-opacity ${
                              pressed ? 'opacity-100' : 'opacity-40'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Center Spacer Column keeping Center WebGL Logo Hub completely unobstructed */}
              <div className="h-[220px]" aria-hidden="true" />

              {/* Right Column: Live Answer Panel */}
              <div
                ref={faqAnswerBoxRef}
                dir={content.dir}
                className="[perspective:1100px]"
                style={{
                  opacity: faqRightT,
                  pointerEvents: faqRightT > 0.35 ? 'auto' : 'none',
                }}
              >
                <div
                  style={{
                    transform: `scale(${(0.95 + 0.05 * faqRightT).toFixed(3)})`,
                  }}
                  className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[22px] border border-accent/45 bg-card p-6 shadow-[0_0_44px_-14px_color-mix(in_srgb,var(--accent)_35%,transparent),0_24px_60px_-34px_rgb(0_0_0/0.3)] transition-transform duration-200 lg:p-8"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-accent/70 to-transparent"
                  />
                  <div>
                    <div className="flex items-center justify-between border-b border-border pb-3.5 text-xs text-muted-foreground">
                      <span>{content.faqSection.panelTitle}</span>
                      <span className="font-mono tabular-nums text-accent-ink">
                        0{activeFaqIndex + 1} / 0{faqs.length}
                      </span>
                    </div>

                    <div key={currentFaq.id} className="animate-faq-in">
                      <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground lg:text-xl">
                        {currentFaq.question}
                      </h3>
                      <p className="mt-3.5 text-[14.5px] leading-relaxed text-muted-foreground lg:text-[15.5px]">
                        {currentFaq.answer}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground sm:text-sm">
                    <span>{content.faqSection.directEmailPrompt} </span>
                    <a
                      href={`mailto:${NOVAWEB_CONTACT.email}`}
                      className="font-medium text-foreground underline underline-offset-4 hover:text-accent-ink"
                      dir="ltr"
                    >
                      {NOVAWEB_CONTACT.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* DEDICATED MOBILE (< md): Unified 19% Hub Crown + Centered FAQ Deck */}
          <div className="pointer-events-none absolute inset-0 z-20 md:hidden">
            <div
              className="pointer-events-none absolute left-1/2 top-[19%] z-10 -translate-x-1/2 -translate-y-1/2"
              style={{ opacity: faqHubT }}
            >
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-px w-[220px] -translate-x-1/2 -translate-y-1/2 bg-linear-to-r from-transparent via-accent/45 to-transparent"
              />
              <span
                aria-hidden="true"
                style={{ width: '70px', height: '70px', opacity: faqHubT * 0.28 }}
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
                  strokeDashoffset={1 - faqWireT}
                />
                <circle cx="60" cy="20" r="2.6" fill="var(--accent)" opacity={faqWireT > 0.75 ? 1 : 0} />
              </svg>

              <h2
                className="text-center text-[17px] font-semibold tracking-tight text-foreground"
                style={{ opacity: faqLeftT }}
              >
                {content.faqSection.heading}
              </h2>

              <div
                className="mt-2.5 grid w-full grid-cols-5 gap-1 rounded-xl bg-muted/95 p-1"
                style={{ opacity: faqLeftT, pointerEvents: faqLeftT > 0.35 ? 'auto' : 'none' }}
              >
                {faqs.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setManualFaqIdx(idx)}
                    className={`h-8 rounded-lg font-mono text-xs font-medium transition-colors ${
                      idx === activeFaqIndex
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>

              <div
                style={{ opacity: faqRightT, pointerEvents: faqRightT > 0.35 ? 'auto' : 'none' }}
                className="mt-2.5 flex min-h-0 w-full flex-1 flex-col justify-between overflow-y-auto rounded-[22px] border border-accent/45 bg-card p-4 shadow-[0_18px_46px_-24px_rgb(0_0_0/0.4)]"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-border pb-2.5 text-xs">
                    <span className="text-muted-foreground">{content.faqSection.panelTitle}</span>
                    <span className="font-mono font-medium tabular-nums text-accent-ink">
                      0{activeFaqIndex + 1} / 0{faqs.length}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[15px] font-semibold leading-snug text-foreground">
                    {currentFaq.question}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {currentFaq.answer}
                  </p>
                </div>

                <div className="mt-4 border-t border-border pt-3 text-[11px] text-muted-foreground">
                  <span>{content.faqSection.directEmailPrompt} </span>
                  <a
                    href={`mailto:${NOVAWEB_CONTACT.email}`}
                    className="font-medium text-foreground underline underline-offset-4 hover:text-accent-ink"
                    dir="ltr"
                  >
                    {NOVAWEB_CONTACT.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STICKY CONTACT & PROJECT BRIEF HUB STAGE */}
      <section
        ref={contactRef}
        aria-labelledby="contact-title"
        className="pointer-events-none relative z-10 -mt-[100svh] h-[230svh] bg-transparent text-foreground"
      >
        <div
          id="contact"
          aria-hidden="true"
          className="pointer-events-none absolute top-[65svh] h-px w-px scroll-mt-0"
        />

        <div
          ref={contactStickyRef}
          className="pointer-events-none sticky top-0 flex h-svh min-h-[540px] flex-col overflow-hidden bg-transparent pt-[82px] pb-4 md:justify-between md:pt-20 md:pb-7"
        >
          {/* Desktop 1:1 Pixel SVG 2-Way Emerald Circuit linking exact Hub Bottom Ports -> Top Center Inlets of Both Cards */}
          {contactWires.w > 0 && contactWires.h > 0 && (
            <svg
              viewBox={`0 0 ${contactWires.w} ${contactWires.h}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible md:block"
            >
              {[contactWires.leftWire, contactWires.rightWire].map(
                (wire, idx) =>
                  wire && (
                    <g key={`ct-wire-${idx}`}>
                      <path
                        d={wire.d}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                        opacity={0.14 * contWireT}
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={1 - contWireT}
                      />
                      <path
                        d={wire.d}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        opacity={0.9}
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={1 - contWireT}
                      />
                      <circle
                        cx={wire.startX}
                        cy={wire.startY}
                        r="2.8"
                        fill="var(--accent)"
                        opacity={contHubT * 0.95}
                      />
                      <circle
                        cx={wire.endX}
                        cy={wire.endY}
                        r="3.8"
                        fill="var(--accent)"
                        opacity={contWireT > 0.84 ? 1 : 0}
                      />
                    </g>
                  ),
              )}
            </svg>
          )}

          {/* Desktop Centered Editorial Title */}
          <div
            className="relative z-20 mx-auto hidden w-full max-w-[1160px] px-5 text-center md:block sm:px-8"
            style={{
              opacity: contHeaderT,
              transform: `translate3d(0, ${((1 - contHeaderT) * -14).toFixed(1)}px, 0)`,
            }}
          >
            <h2
              id="contact-title"
              className="text-[clamp(1.2rem,2.7vw,2.4rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
            >
              {content.contactSection.heading}
            </h2>
            <p className="mx-auto mt-1 max-w-[52ch] text-[13px] text-muted-foreground">
              {content.contactSection.subheading}
            </p>
          </div>

          {/* Desktop Center-Upper Hub Frame pixel-locked over WebGL Logo at exact 33% */}
          <div
            className="pointer-events-none absolute left-1/2 top-[33%] z-10 hidden -translate-x-1/2 -translate-y-1/2 md:block"
            style={{ opacity: contHubT }}
          >
            {[1, 2].map((ringIdx) => (
              <span
                key={`ct-ring-${ringIdx}`}
                aria-hidden="true"
                style={{
                  width: `${74 + ringIdx * 18}px`,
                  height: `${74 + ringIdx * 18}px`,
                  opacity: contHubT * (0.36 - ringIdx * 0.1),
                  transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * contHubT})`,
                }}
                className="absolute left-1/2 top-1/2 rounded-[22px] border border-accent/65"
              />
            ))}
            <div
              ref={contactHubBoxRef}
              className="relative size-[76px] rounded-[17px] border border-accent/60 bg-transparent shadow-[0_0_38px_-6px_color-mix(in_srgb,var(--accent)_44%,transparent)]"
            />
          </div>

          {/* Desktop Dual Connected Cards */}
          <div className="pointer-events-none relative z-20 mx-auto hidden w-full max-w-[1140px] px-6 md:block lg:px-10">
            <div
              dir="ltr"
              className="grid grid-cols-2 items-stretch gap-5 lg:gap-7"
              style={{
                opacity: contCardT,
                pointerEvents: contCardT > 0.08 ? 'auto' : 'none',
              }}
            >
              {/* Left Card: Oran Studio Info + WhatsApp Direct */}
              <div
                ref={contactLeftCardRef}
                dir={content.dir}
                style={{
                  transform: `scale(${(0.95 + 0.05 * contCardT).toFixed(3)})`,
                }}
                className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-foreground/[0.09] bg-card p-5 shadow-[0_24px_60px_-34px_rgb(0_0_0/0.3)] transition-transform duration-200 lg:p-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-accent/65 to-transparent"
                />
                <dl className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">{content.contactSection.locationLabel}</dt>
                      <dd className="mt-0.5 font-medium text-foreground">{content.contactSection.locationValue}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">{content.contactSection.emailLabel}</dt>
                      <dd className="mt-0.5 font-medium text-foreground" dir="ltr">
                        <a href={`mailto:${NOVAWEB_CONTACT.email}`} className="hover:underline">
                          {NOVAWEB_CONTACT.email}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">{content.contactSection.phoneLabel}</dt>
                      <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums" dir="ltr">
                        <a href={`tel:${NOVAWEB_CONTACT.phoneRaw}`} className="hover:underline">
                          {NOVAWEB_CONTACT.phoneDisplay}
                        </a>
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-5 border-t border-border pt-4">
                  <a
                    href={`${NOVAWEB_CONTACT.whatsappBase}?text=${encodeURIComponent(
                      lang === 'en'
                        ? `Hello Novaweb, I'd like to inquire about: ${selectedPackage || 'Web Development'}`
                        : lang === 'fr'
                          ? `Bonjour Novaweb, je souhaite des informations sur : ${selectedPackage || 'Création de site web'}`
                          : `مرحباً Novaweb، أرغب في الاستفسار حول: ${selectedPackage || 'تطوير موقع إلكتروني'}`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-xs font-medium text-accent-foreground whitespace-nowrap transition-opacity hover:opacity-90 sm:text-sm"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    <span>{content.contactSection.whatsappCta}</span>
                  </a>
                </div>
              </div>

              {/* Right Card: Interactive Project Brief Form */}
              <div
                ref={contactRightCardRef}
                dir={content.dir}
                style={{
                  transform: `scale(${(0.95 + 0.05 * contCardT).toFixed(3)})`,
                }}
                className="relative overflow-hidden rounded-[22px] border border-accent/40 bg-card p-5 shadow-[0_24px_60px_-34px_rgb(0_0_0/0.3)] transition-transform duration-200 lg:p-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-accent/75 to-transparent"
                />
                {submitted ? (
                  <div className="flex h-full min-h-[240px] flex-col items-start justify-center">
                    <CheckCircle2 className="size-7 text-accent" aria-hidden="true" />
                    <h3 className="mt-3 text-lg font-medium text-foreground">
                      {content.contactSection.successTitle}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {content.contactSection.successBody}
                    </p>
                    {lastSubmittedId && (
                      <p className="mt-1 font-mono text-[11px] text-accent-ink" dir="ltr">
                        #{lastSubmittedId.slice(0, 8).toUpperCase()}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <a
                        href={`${NOVAWEB_CONTACT.whatsappBase}?text=${encodeURIComponent(
                          `Name: ${name}\nPackage: ${selectedPackage}\nContact: ${contactInfo}\nDetails: ${message}`,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-2 rounded-full bg-foreground px-4 text-xs font-medium text-background"
                      >
                        <span>{content.contactSection.whatsappCta}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setMessage('');
                          setLastSubmittedId('');
                        }}
                        className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-muted"
                      >
                        {content.contactSection.sendAnother}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
                    <h3 className="text-base font-medium text-foreground">{content.contactSection.formTitle}</h3>

                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder={content.contactSection.namePlaceholder}
                        aria-label={content.contactSection.namePlaceholder}
                        className="h-10 w-full rounded-xl border border-border bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none sm:text-sm"
                      />
                      <input
                        type="text"
                        value={contactInfo}
                        onChange={(e) => {
                          setContactInfo(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder={content.contactSection.emailPlaceholder}
                        aria-label={content.contactSection.emailPlaceholder}
                        className="h-10 w-full rounded-xl border border-border bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none sm:text-sm"
                      />
                    </div>

                    <div>
                      <select
                        value={selectedPackage}
                        onChange={(e) => onChangeSelectedPackage(e.target.value)}
                        aria-label={content.contactSection.packageLabel}
                        className="h-10 w-full rounded-xl border border-border bg-card px-3 text-xs text-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none sm:text-sm"
                      >
                        {selectedPackage && !knownPackageValues.has(selectedPackage) && (
                          <option value={selectedPackage}>{selectedPackage}</option>
                        )}
                        {content.pricingSection.tiers.map((t) => (
                          <option key={t.id} value={t.name}>
                            {t.name} ({t.timeline})
                          </option>
                        ))}
                        {content.servicesCatalog.items.map((srv) => (
                          <option key={srv.id} value={srv.title}>
                            {srv.title} ({srv.timeline})
                          </option>
                        ))}
                        <option value="Novaweb Profile">Novaweb Profile (username.novawebdv.com)</option>
                      </select>
                    </div>

                    <div>
                      <textarea
                        rows={2}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder={content.contactSection.messagePlaceholder}
                        aria-label={content.contactSection.messagePlaceholder}
                        className="w-full rounded-xl border border-border bg-card p-3 text-xs text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none sm:text-sm"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-65 sm:text-sm"
                    >
                      {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                      <span>{content.contactSection.submitLabel}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* DEDICATED MOBILE (< md): Unified 19% Hub Crown + Centered Contact Deck */}
          <div className="pointer-events-none absolute inset-0 z-20 md:hidden">
            <div
              className="pointer-events-none absolute left-1/2 top-[19%] z-10 -translate-x-1/2 -translate-y-1/2"
              style={{ opacity: contHubT }}
            >
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-px w-[220px] -translate-x-1/2 -translate-y-1/2 bg-linear-to-r from-transparent via-accent/45 to-transparent"
              />
              <span
                aria-hidden="true"
                style={{ width: '70px', height: '70px', opacity: contHubT * 0.28 }}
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
                  strokeDashoffset={1 - contWireT}
                />
                <circle cx="60" cy="20" r="2.6" fill="var(--accent)" opacity={contWireT > 0.75 ? 1 : 0} />
              </svg>

              <h2
                className="text-center text-[17px] font-semibold tracking-tight text-foreground"
                style={{ opacity: contHeaderT }}
              >
                {content.contactSection.heading}
              </h2>

              <div
                className="mt-2.5 grid w-full grid-cols-2 gap-1 rounded-xl bg-muted/95 p-1"
                style={{ opacity: contCardT, pointerEvents: contCardT > 0.08 ? 'auto' : 'none' }}
              >
                <button
                  type="button"
                  onClick={() => setMobileContactTab('form')}
                  className={`h-8 truncate whitespace-nowrap rounded-lg px-2 text-xs font-medium transition-colors ${
                    mobileContactTab === 'form'
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {content.contactSection.formTitle}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileContactTab('studio')}
                  className={`h-8 truncate whitespace-nowrap rounded-lg px-2 text-xs font-medium transition-colors ${
                    mobileContactTab === 'studio'
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {content.contactSection.whatsappCta}
                </button>
              </div>

              <div
                style={{ opacity: contCardT, pointerEvents: contCardT > 0.08 ? 'auto' : 'none' }}
                className="mt-2.5 min-h-0 w-full flex-1 overflow-y-auto rounded-[22px] border border-accent/45 bg-card p-4 shadow-[0_18px_46px_-24px_rgb(0_0_0/0.4)]"
              >
                {mobileContactTab === 'studio' ? (
                  <div className="flex h-full flex-col justify-between gap-3 text-xs">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
                        <span className="font-medium text-foreground">{content.contactSection.locationValue}</span>
                      </div>
                      <div className="flex items-center gap-2.5" dir="ltr">
                        <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                        <a href={`mailto:${NOVAWEB_CONTACT.email}`} className="font-medium text-foreground">
                          {NOVAWEB_CONTACT.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-2.5" dir="ltr">
                        <Phone className="size-4 shrink-0 text-accent" aria-hidden="true" />
                        <a href={`tel:${NOVAWEB_CONTACT.phoneRaw}`} className="font-mono font-medium text-foreground">
                          {NOVAWEB_CONTACT.phoneDisplay}
                        </a>
                      </div>
                    </div>
                    <a
                      href={`${NOVAWEB_CONTACT.whatsappBase}?text=${encodeURIComponent(
                        lang === 'en'
                          ? `Hello Novaweb, I'd like to inquire about: ${selectedPackage || 'Web Development'}`
                          : lang === 'fr'
                            ? `Bonjour Novaweb, je souhaite des informations sur : ${selectedPackage || 'Création de site web'}`
                            : `مرحباً Novaweb، أرغب في الاستفسار حول: ${selectedPackage || 'تطوير موقع إلكتروني'}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-xs font-medium text-accent-foreground whitespace-nowrap"
                    >
                      <MessageCircle className="size-4" aria-hidden="true" />
                      <span>{content.contactSection.whatsappCta}</span>
                    </a>
                  </div>
                ) : submitted ? (
                  <div className="flex flex-col items-start py-2">
                    <CheckCircle2 className="size-6 text-accent" aria-hidden="true" />
                    <h3 className="mt-2.5 text-base font-medium text-foreground">
                      {content.contactSection.successTitle}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {content.contactSection.successBody}
                    </p>
                    {lastSubmittedId && (
                      <p className="mt-1 font-mono text-[10px] text-accent-ink" dir="ltr">
                        #{lastSubmittedId.slice(0, 8).toUpperCase()}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={`${NOVAWEB_CONTACT.whatsappBase}?text=${encodeURIComponent(
                          `Name: ${name}\nPackage: ${selectedPackage}\nContact: ${contactInfo}\nDetails: ${message}`,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-2 rounded-full bg-foreground px-4 text-xs font-medium text-background whitespace-nowrap"
                      >
                        <span>{content.contactSection.whatsappCta}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setMessage('');
                          setLastSubmittedId('');
                        }}
                        className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-muted whitespace-nowrap"
                      >
                        {content.contactSection.sendAnother}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder={content.contactSection.namePlaceholder}
                        aria-label={content.contactSection.namePlaceholder}
                        className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                      />
                      <input
                        type="text"
                        value={contactInfo}
                        onChange={(e) => {
                          setContactInfo(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder={content.contactSection.emailPlaceholder}
                        aria-label={content.contactSection.emailPlaceholder}
                        className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                      />
                    </div>
                    <select
                      value={selectedPackage}
                      onChange={(e) => onChangeSelectedPackage(e.target.value)}
                      aria-label={content.contactSection.packageLabel}
                      className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-xs text-foreground focus:border-accent focus:outline-none"
                    >
                      {selectedPackage && !knownPackageValues.has(selectedPackage) && (
                        <option value={selectedPackage}>{selectedPackage}</option>
                      )}
                      {content.pricingSection.tiers.map((t) => (
                        <option key={t.id} value={t.name}>
                          {t.name} ({t.timeline})
                        </option>
                      ))}
                      {content.servicesCatalog.items.map((srv) => (
                        <option key={`m-${srv.id}`} value={srv.title}>
                          {srv.title} ({srv.timeline})
                        </option>
                      ))}
                      <option value="Novaweb Profile">Novaweb Profile (username.novawebdv.com)</option>
                    </select>
                    <textarea
                      rows={2}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder={content.contactSection.messagePlaceholder}
                      aria-label={content.contactSection.messagePlaceholder}
                      className="w-full rounded-lg border border-border bg-card p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                    />
                    {error && (
                      <p role="alert" className="text-[11px] font-medium text-red-600 dark:text-red-400">
                        {error}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-full bg-foreground px-4 text-xs font-medium text-background disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {submitting && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
                      <span>{content.contactSection.submitLabel}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
