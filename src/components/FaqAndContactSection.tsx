import { CheckCircle2, CornerDownLeft, CornerDownRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Lang, StudioContent } from '../data/novawebData';
import { NOVAWEB_CONTACT } from '../data/novawebData';

interface FaqAndContactSectionProps {
  content: StudioContent;
  lang: Lang;
  faqProgressRef: React.RefObject<number>;
  contactProgressRef: React.RefObject<number>;
  selectedPackage: string;
  onChangeSelectedPackage: (pkg: string) => void;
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

  const [faqP, setFaqP] = useState(0);
  const [contactP, setContactP] = useState(0);
  const [manualFaqIdx, setManualFaqIdx] = useState<number | null>(null);
  const [mobileContactTab, setMobileContactTab] = useState<'form' | 'studio'>('form');

  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const faqs = content.faqSection.items;
  const ArrowIcon = lang === 'ar' ? CornerDownLeft : CornerDownRight;

  // Scroll advances active FAQ smoothly unless user manually picked a specific question
  const scrollDrivenFaqIdx = Math.min(
    faqs.length - 1,
    Math.max(0, Math.floor(clamp01((faqP - 0.24) / 0.56) * faqs.length)),
  );
  const activeFaqIndex = manualFaqIdx !== null ? manualFaqIdx : scrollDrivenFaqIdx;
  const currentFaq = faqs[activeFaqIndex] || faqs[0];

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || contactInfo.trim().length < 5 || message.trim().length < 6) {
      setError(content.contactSection.validationError);
      return;
    }
    setError('');
    setSubmitted(true);
  };

  // --- FAQ Choreography: Center Neural Hub -> Emerald Traces -> Questions & Answer Card ---
  const faqRetractCards = 1 - smoothstep(0.8, 0.94, faqP);
  const faqRetractWires = 1 - smoothstep(0.84, 0.97, faqP);
  const faqRetractHub = 1 - smoothstep(0.88, 0.99, faqP);

  const faqHubT = smoothstep(0.02, 0.22, faqP) * faqRetractHub;
  const faqWireT = smoothstep(0.14, 0.44, faqP) * faqRetractWires;
  const faqLeftT = smoothstep(0.22, 0.5, faqP) * faqRetractCards;
  const faqRightT = smoothstep(0.28, 0.56, faqP) * faqRetractCards;

  // --- Contact Choreography: Upper-Center Hub -> 2-Way Circuit -> Studio Info & Project Brief ---
  const contRetractCards = 1 - smoothstep(0.8, 0.94, contactP);
  const contRetractWires = 1 - smoothstep(0.84, 0.97, contactP);
  const contRetractHub = 1 - smoothstep(0.88, 0.99, contactP);

  const contHubT = smoothstep(0.02, 0.22, contactP) * contRetractHub;
  const contHeaderT = smoothstep(0.06, 0.26, contactP) * contRetractCards;
  const contWireT = smoothstep(0.14, 0.42, contactP) * contRetractWires;
  const contCardT = smoothstep(0.26, 0.56, contactP) * contRetractCards;

  const faqPortsY = [155, 208, 260, 312, 365];

  return (
    <>
      {/* 1. STICKY FAQ NEURAL HUB STAGE */}
      <section
        ref={faqRef}
        aria-labelledby="faq-title"
        className="relative z-10 -mt-[100svh] h-[240svh] bg-transparent text-foreground"
      >
        <div
          id="faq"
          aria-hidden="true"
          className="pointer-events-none absolute top-[70svh] h-px w-px scroll-mt-0"
        />

        <div className="sticky top-0 flex h-svh min-h-[620px] items-center overflow-hidden bg-transparent">
          {/* Desktop Center Logo Hub Frame at (50vw, 50vh + 2vh) */}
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
            <div className="relative size-[82px] rounded-[18px] border border-accent/60 bg-transparent shadow-[0_0_40px_-6px_color-mix(in_srgb,var(--accent)_45%,transparent)]" />
          </div>

          {/* Mobile Logo Hub Frame at (50vw, 50vh - 18vh) */}
          <div
            className="pointer-events-none absolute left-1/2 top-[calc(50%-18vh)] z-20 -translate-x-1/2 -translate-y-1/2 md:hidden"
            style={{ opacity: faqHubT }}
          >
            <span
              aria-hidden="true"
              style={{ width: '84px', height: '84px', opacity: faqHubT * 0.28 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[20px] border border-accent/65"
            />
            <div className="relative size-[66px] rounded-[16px] border border-accent/55 bg-transparent shadow-[0_0_32px_-6px_color-mix(in_srgb,var(--accent)_42%,transparent)]" />
          </div>

          {/* Desktop 3-Column Neural Circuit Overlay (dir="ltr" locked for exact SVG alignment) */}
          <div dir="ltr" className="relative z-20 mx-auto hidden w-full max-w-[1180px] px-6 md:block lg:px-10">
            <svg
              viewBox="0 0 1160 520"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              {faqs.map((item, idx) => {
                const targetY = faqPortsY[idx] ?? 260;
                const active = idx === activeFaqIndex;
                const d = `M 538 270 C 500 270, 495 ${targetY}, 456 ${targetY}`;
                return (
                  <g key={`wire-${item.id}`}>
                    {active && (
                      <path
                        d={d}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="6"
                        opacity={0.18 * faqWireT}
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={1 - faqWireT}
                      />
                    )}
                    <path
                      d={d}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth={active ? '2.2' : '1.3'}
                      opacity={active ? 0.92 : 0.26}
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={1 - faqWireT}
                    />
                    <circle
                      cx="456"
                      cy={targetY}
                      r={active ? '3.5' : '2.2'}
                      fill="var(--accent)"
                      opacity={faqWireT > 0.85 ? (active ? 1 : 0.4) : 0}
                    />
                  </g>
                );
              })}

              {/* Main Emerald Laser Conduit from Center Hub Right Port -> Answer Engine Card */}
              <path
                d="M 622 270 L 704 270"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                opacity={0.16 * faqWireT}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - faqWireT}
              />
              <path
                d="M 622 270 L 704 270"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.2"
                opacity={0.9}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - faqWireT}
              />
              <circle cx="704" cy="270" r="3.5" fill="var(--accent)" opacity={faqWireT > 0.85 ? 1 : 0} />
            </svg>

            <div className="relative grid grid-cols-[minmax(0,5fr)_140px_minmax(0,5fr)] items-center gap-4">
              {/* Left Column: Questions */}
              <div
                dir={content.dir}
                style={{
                  opacity: faqLeftT,
                  transform: `translate3d(${((1 - faqLeftT) * -22).toFixed(1)}px, 0, 0)`,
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
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => setManualFaqIdx(idx)}
                          aria-pressed={pressed}
                          className={`flex w-full items-center justify-between gap-3 rounded-[16px] px-4 py-2.5 text-start text-[13.5px] font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                            pressed
                              ? 'border border-accent/60 bg-foreground text-background shadow-[0_0_24px_-8px_color-mix(in_srgb,var(--accent)_55%,transparent)]'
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
                dir={content.dir}
                className="[perspective:1100px]"
                style={{
                  opacity: faqRightT,
                  transform: `translate3d(${((1 - faqRightT) * 22).toFixed(1)}px, 0, 0) scale(${(0.94 + 0.06 * faqRightT).toFixed(3)})`,
                  pointerEvents: faqRightT > 0.35 ? 'auto' : 'none',
                }}
              >
                <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[22px] border border-accent/45 bg-card p-6 shadow-[0_0_44px_-14px_color-mix(in_srgb,var(--accent)_35%,transparent),0_24px_60px_-34px_rgb(0_0_0/0.3)] lg:p-8">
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

          {/* Mobile Layout: Top Title + Center Logo Hub + Emerald Fork -> Question Chips + Answer Card */}
          <div className="relative z-20 mx-auto flex h-full w-full max-w-[420px] flex-col justify-between px-5 pt-16 pb-6 md:hidden">
            <div style={{ opacity: faqLeftT }}>
              <h2 className="text-xl font-medium tracking-tight text-foreground">
                {content.faqSection.heading}
              </h2>
            </div>

            <div>
              <svg viewBox="0 0 320 28" aria-hidden="true" className="mx-auto block h-6 w-full overflow-visible">
                <path
                  d="M 160 0 L 160 28"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.75"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - faqWireT}
                />
                <circle cx="160" cy="26" r="2.8" fill="var(--accent)" opacity={faqWireT > 0.85 ? 1 : 0} />
              </svg>

              <div
                className="mb-2.5 flex gap-1.5 overflow-x-auto pb-1"
                style={{ opacity: faqLeftT, pointerEvents: faqLeftT > 0.35 ? 'auto' : 'none' }}
              >
                {faqs.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setManualFaqIdx(idx)}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                      idx === activeFaqIndex
                        ? 'bg-accent text-accent-foreground'
                        : 'border border-border bg-card text-muted-foreground'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>

              <div
                style={{ opacity: faqRightT, pointerEvents: faqRightT > 0.35 ? 'auto' : 'none' }}
                className="rounded-[18px] border border-accent/45 bg-card p-4 shadow-lg"
              >
                <p className="text-xs font-medium text-accent-ink">
                  0{activeFaqIndex + 1} / 0{faqs.length}
                </p>
                <h3 className="mt-1.5 text-sm font-semibold text-foreground">{currentFaq.question}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{currentFaq.answer}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STICKY CONTACT & PROJECT BRIEF HUB STAGE */}
      <section
        ref={contactRef}
        aria-labelledby="contact-title"
        className="relative z-10 -mt-[100svh] h-[230svh] bg-transparent text-foreground"
      >
        <div
          id="contact"
          aria-hidden="true"
          className="pointer-events-none absolute top-[65svh] h-px w-px scroll-mt-0"
        />

        <div className="sticky top-0 flex h-svh min-h-[630px] flex-col justify-between overflow-hidden bg-transparent pt-16 pb-5 sm:pt-20 sm:pb-7">
          {/* Top Centered Editorial Title */}
          <div
            className="relative z-20 mx-auto w-full max-w-[1160px] px-5 text-center sm:px-8"
            style={{
              opacity: contHeaderT,
              transform: `translate3d(0, ${((1 - contHeaderT) * -14).toFixed(1)}px, 0)`,
            }}
          >
            <h2
              id="contact-title"
              className="text-[clamp(1.45rem,2.7vw,2.4rem)] font-medium leading-[1.12] tracking-[-0.03em] text-balance text-foreground"
            >
              {content.contactSection.heading}
            </h2>
            <p className="mx-auto mt-1 hidden max-w-[52ch] text-[13px] text-muted-foreground sm:block">
              {content.contactSection.subheading}
            </p>
          </div>

          {/* Center-Upper Hub Frame pixel-locked over WebGL Logo at (50vw, 50vh - 17vh) */}
          <div
            className="pointer-events-none absolute left-1/2 top-[calc(50%-17vh)] z-10 -translate-x-1/2 -translate-y-1/2"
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
            <div className="relative size-[66px] rounded-[17px] border border-accent/60 bg-transparent shadow-[0_0_38px_-6px_color-mix(in_srgb,var(--accent)_44%,transparent)] md:size-[76px]" />
          </div>

          {/* Desktop 2-Way Emerald Circuit + Dual Connected Cards */}
          <div className="relative z-20 mx-auto hidden w-full max-w-[1140px] px-6 md:block lg:px-10">
            <svg
              viewBox="0 0 1120 56"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none mx-auto -mb-px block h-[46px] w-full overflow-visible lg:h-[54px]"
            >
              <path
                d="M 544 4 C 544 30, 275 16, 275 56"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.8"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - contWireT}
              />
              <path
                d="M 576 4 C 576 30, 845 16, 845 56"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.8"
                opacity={0.85}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - contWireT}
              />
              <circle cx="275" cy="54" r="3" fill="var(--accent)" opacity={contWireT > 0.85 ? 1 : 0} />
              <circle cx="845" cy="54" r="3" fill="var(--accent)" opacity={contWireT > 0.85 ? 1 : 0} />
            </svg>

            <div
              dir="ltr"
              className="grid grid-cols-2 items-stretch gap-5 lg:gap-7"
              style={{
                opacity: contCardT,
                transform: `translate3d(0, ${((1 - contCardT) * 24).toFixed(1)}px, 0) scale(${(0.92 + 0.08 * contCardT).toFixed(3)})`,
                pointerEvents: contCardT > 0.35 ? 'auto' : 'none',
              }}
            >
              {/* Left Card: Oran Studio Info + WhatsApp Direct */}
              <div
                dir={content.dir}
                className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-foreground/[0.09] bg-card p-5 shadow-[0_24px_60px_-34px_rgb(0_0_0/0.3)] lg:p-6"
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
                      `مرحباً Novaweb، أرغب في الاستفسار حول: ${selectedPackage || 'تطوير موقع إلكتروني'}`,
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
                dir={content.dir}
                className="relative overflow-hidden rounded-[22px] border border-accent/40 bg-card p-5 shadow-[0_24px_60px_-34px_rgb(0_0_0/0.3)] lg:p-6"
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
                        onChange={(e) => setName(e.target.value)}
                        placeholder={content.contactSection.namePlaceholder}
                        aria-label={content.contactSection.namePlaceholder}
                        className="h-10 w-full rounded-xl border border-border bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none sm:text-sm"
                      />
                      <input
                        type="text"
                        value={contactInfo}
                        onChange={(e) => setContactInfo(e.target.value)}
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
                        {content.pricingSection.tiers.map((t) => (
                          <option key={t.id} value={t.name}>
                            {t.name} ({t.timeline})
                          </option>
                        ))}
                        <option value="Novaweb Profile">Novaweb Profile (username.novawebdv.com)</option>
                      </select>
                    </div>

                    <div>
                      <textarea
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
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
                      className="inline-flex h-10 w-full items-center justify-center rounded-full bg-foreground px-5 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:text-sm"
                    >
                      {content.contactSection.submitLabel}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Contact Layout: Vertical Circuit Feeder + Brief/Studio Toggle + Active Card */}
          <div className="relative z-20 mx-auto w-full max-w-[400px] px-5 md:hidden">
            <svg viewBox="0 0 320 30" aria-hidden="true" className="mx-auto block h-6 w-full overflow-visible">
              <path
                d="M 160 0 L 160 30"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.75"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - contWireT}
              />
              <circle cx="160" cy="28" r="2.8" fill="var(--accent)" opacity={contWireT > 0.85 ? 1 : 0} />
            </svg>

            <div
              className="mb-2.5 grid grid-cols-2 gap-1 rounded-xl bg-muted/95 p-1"
              style={{ opacity: contCardT, pointerEvents: contCardT > 0.35 ? 'auto' : 'none' }}
            >
              <button
                type="button"
                onClick={() => setMobileContactTab('form')}
                className={`h-8 rounded-lg px-2 text-xs font-medium transition-colors ${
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
                className={`h-8 rounded-lg px-2 text-xs font-medium transition-colors ${
                  mobileContactTab === 'studio'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {content.contactSection.whatsappCta}
              </button>
            </div>

            <div
              style={{ opacity: contCardT, pointerEvents: contCardT > 0.35 ? 'auto' : 'none' }}
              className="rounded-[18px] border border-accent/40 bg-card p-4 shadow-lg"
            >
              {mobileContactTab === 'studio' ? (
                <div className="space-y-3 text-xs">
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
                  <a
                    href={NOVAWEB_CONTACT.whatsappBase}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-xs font-medium text-accent-foreground"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    <span>{content.contactSection.whatsappCta}</span>
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={content.contactSection.namePlaceholder}
                    className="h-9 w-full rounded-lg border border-border bg-card px-3 text-xs text-foreground"
                  />
                  <input
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder={content.contactSection.emailPlaceholder}
                    className="h-9 w-full rounded-lg border border-border bg-card px-3 text-xs text-foreground"
                  />
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={content.contactSection.messagePlaceholder}
                    className="w-full rounded-lg border border-border bg-card p-2.5 text-xs text-foreground"
                  />
                  {error && <p className="text-[11px] font-medium text-red-500">{error}</p>}
                  <button
                    type="submit"
                    className="inline-flex h-9 w-full items-center justify-center rounded-full bg-foreground px-4 text-xs font-medium text-background"
                  >
                    {content.contactSection.submitLabel}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
