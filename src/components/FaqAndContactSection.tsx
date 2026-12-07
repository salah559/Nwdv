import { CheckCircle2, CornerDownLeft, CornerDownRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Lang, StudioContent } from '../data/novawebData';
import { NOVAWEB_CONTACT } from '../data/novawebData';
import { ScrollReveal } from './ScrollReveal';

interface FaqAndContactSectionProps {
  content: StudioContent;
  lang: Lang;
  selectedPackage: string;
  onChangeSelectedPackage: (pkg: string) => void;
}

export function FaqAndContactSection({
  content,
  lang,
  selectedPackage,
  onChangeSelectedPackage,
}: FaqAndContactSectionProps) {
  const [activeFaqIndex, setActiveFaqIndex] = useState(0);
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const faqs = content.faqSection.items;
  const currentFaq = faqs[activeFaqIndex] || faqs[0];
  const ArrowIcon = lang === 'ar' ? CornerDownLeft : CornerDownRight;

  useEffect(() => {
    if (!selectedPackage && content.pricingSection.tiers[0]) {
      onChangeSelectedPackage(content.pricingSection.tiers[0].name);
    }
  }, [selectedPackage, content.pricingSection.tiers, onChangeSelectedPackage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || contactInfo.trim().length < 5 || message.trim().length < 6) {
      setError(content.contactSection.validationError);
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <>
      {/* Interactive FAQ Section */}
      <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 pb-24 sm:pb-36">
        <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:px-10">
          <ScrollReveal>
            <div>
              <h2
                id="faq-title"
                className="text-[clamp(2rem,4vw,3.5rem)] font-normal leading-[1.12] tracking-[-0.035em] text-balance text-foreground"
              >
                {content.faqSection.heading}
              </h2>
              <p className="mt-5 max-w-[420px] text-[16px] leading-relaxed text-muted-foreground">
                {content.faqSection.subheading}
              </p>

              <ul className="mt-9 flex flex-col gap-2">
                {faqs.map((item, idx) => {
                  const pressed = idx === activeFaqIndex;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setActiveFaqIndex(idx)}
                        aria-pressed={pressed}
                        className={`flex w-full items-center justify-between gap-4 rounded-[18px] px-5 py-3.5 text-start text-[15px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                          pressed
                            ? 'bg-foreground text-background'
                            : 'bg-muted/85 text-foreground hover:bg-card'
                        }`}
                      >
                        <span>{item.question}</span>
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
          </ScrollReveal>

          <ScrollReveal delay={110} className="h-full">
            <div className="flex h-full flex-col justify-between rounded-[24px] border border-foreground/[0.08] bg-card/95 p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between border-b border-border pb-4 text-xs text-muted-foreground">
                  <span>{content.faqSection.panelTitle}</span>
                  <span className="font-mono tabular-nums">0{activeFaqIndex + 1} / 0{faqs.length}</span>
                </div>

                <div key={currentFaq.id} className="animate-faq-in">
                  <h3 className="mt-6 text-xl font-medium tracking-tight text-foreground">
                    {currentFaq.question}
                  </h3>

                  <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">
                    {currentFaq.answer}
                  </p>
                </div>
              </div>

              <div className="mt-10 border-t border-border pt-5 text-sm text-muted-foreground">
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
          </ScrollReveal>
        </div>
      </section>

      {/* Contact & Project Brief Section */}
      <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 pb-28 sm:pb-40">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10">
          <ScrollReveal>
            <div className="grid gap-10 rounded-[28px] border border-foreground/[0.08] bg-card/95 p-7 sm:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
            {/* Algiers Studio Info */}
            <div className="flex flex-col justify-between">
              <div>
                <h2
                  id="contact-title"
                  className="text-[clamp(1.85rem,3.4vw,2.75rem)] font-normal leading-[1.1] tracking-[-0.03em] text-balance text-foreground"
                >
                  {content.contactSection.heading}
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                  {content.contactSection.subheading}
                </p>

                <dl className="mt-8 space-y-5 text-sm">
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
              </div>

              <div className="mt-8 pt-6 border-t border-border">
                <a
                  href={`${NOVAWEB_CONTACT.whatsappBase}?text=${encodeURIComponent(
                    `مرحباً Novaweb، أرغب في الاستفسار حول: ${selectedPackage || 'تطوير موقع إلكتروني'}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2.5 rounded-full bg-accent px-6 text-sm font-medium text-accent-foreground whitespace-nowrap transition-opacity hover:opacity-90"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span>{content.contactSection.whatsappCta}</span>
                </a>
              </div>
            </div>

            {/* Project Brief Form separated by subtle architectural hairline */}
            <div className="border-t border-border pt-8 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-12">
              {submitted ? (
                <div className="flex h-full min-h-[280px] flex-col items-start justify-center">
                  <CheckCircle2 className="size-8 text-accent" aria-hidden="true" />
                  <h3 className="mt-4 text-xl font-medium text-foreground">
                    {content.contactSection.successTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {content.contactSection.successBody}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={`${NOVAWEB_CONTACT.whatsappBase}?text=${encodeURIComponent(
                        `Name: ${name}\nPackage: ${selectedPackage}\nContact: ${contactInfo}\nDetails: ${message}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-xs font-medium text-background"
                    >
                      <span>{content.contactSection.whatsappCta}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setMessage('');
                      }}
                      className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      {content.contactSection.sendAnother}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <h3 className="text-lg font-medium text-foreground">{content.contactSection.formTitle}</h3>

                  <div>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={content.contactSection.namePlaceholder}
                      aria-label={content.contactSection.namePlaceholder}
                      className="h-12 w-full rounded-xl border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder={content.contactSection.emailPlaceholder}
                      aria-label={content.contactSection.emailPlaceholder}
                      className="h-12 w-full rounded-xl border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                      {content.contactSection.packageLabel}
                    </label>
                    <select
                      value={selectedPackage}
                      onChange={(e) => onChangeSelectedPackage(e.target.value)}
                      className="h-12 w-full rounded-xl border border-border bg-card px-4 text-sm text-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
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
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={content.contactSection.messagePlaceholder}
                      aria-label={content.contactSection.messagePlaceholder}
                      className="w-full rounded-xl border border-border bg-card p-4 text-sm text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex h-11 w-full items-center justify-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90"
                  >
                    {content.contactSection.submitLabel}
                  </button>
                </form>
              )}
            </div>
          </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
