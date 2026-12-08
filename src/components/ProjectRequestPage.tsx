import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Lang, StudioContent } from '../data/novawebData';
import { NOVAWEB_CONTACT } from '../data/novawebData';
import { submitProjectInquiry } from '../firebase';
import { NovawebLogo } from './NovawebLogo';
import { PricingCalculator } from './PricingCalculator';

interface ProjectRequestPageProps {
  content: StudioContent;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  isDark: boolean;
  onToggleDark: () => void;
  selectedPackage: string;
  onChangeSelectedPackage: (pkg: string) => void;
  onBackHome: () => void;
  onOpenAllProjects: () => void;
}

const EXTRA_COPY: Record<
  Lang,
  {
    badge: string;
    backHome: string;
    allProjects: string;
    slaBadge: string;
    securityNote: string;
    quickPackagesLabel: string;
  }
> = {
  ar: {
    badge: 'نموذج طلب مشروع',
    backHome: 'الرئيسية',
    allProjects: 'جميع المشاريع',
    slaBadge: 'رد مبدئي خلال أقل من 24 ساعة',
    securityNote: 'يتم إرسال تفاصيل مشروعك مباشرة وبشكل خاص إلى فريق Novaweb.',
    quickPackagesLabel: 'اختر الباقة أو الخدمة المناسبة',
  },
  en: {
    badge: 'Project Brief',
    backHome: 'Home',
    allProjects: 'All Projects',
    slaBadge: 'Initial response in under 24h',
    securityNote: 'Your project details are sent privately and directly to the Novaweb engineering team.',
    quickPackagesLabel: 'Choose package or service',
  },
  fr: {
    badge: 'Demande de projet',
    backHome: 'Accueil',
    allProjects: 'Tous les projets',
    slaBadge: 'Réponse initiale sous 24h',
    securityNote: 'Vos informations sont transmises de manière confidentielle à l’équipe Novaweb.',
    quickPackagesLabel: 'Choisissez votre offre ou service',
  },
};

export function ProjectRequestPage({
  content,
  lang,
  onChangeLang,
  isDark,
  onToggleDark,
  selectedPackage,
  onChangeSelectedPackage,
  onBackHome,
  onOpenAllProjects,
}: ProjectRequestPageProps) {
  const extra = EXTRA_COPY[lang];
  const BackIcon = content.dir === 'rtl' ? ArrowRight : ArrowLeft;

  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [message, setMessage] = useState('');
  const [pricingBreakdown, setPricingBreakdown] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lastSubmittedId, setLastSubmittedId] = useState('');

  useEffect(() => {
    if (!selectedPackage && content.pricingSection.tiers[0]) {
      onChangeSelectedPackage(content.pricingSection.tiers[0].name);
    }
  }, [selectedPackage, content.pricingSection.tiers, onChangeSelectedPackage]);

  const knownPackageValues = new Set<string>([
    ...content.pricingSection.tiers.map((t) => t.name),
    ...content.servicesCatalog.items.map((s) => s.title),
    'Novaweb Profile',
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim() || contactInfo.trim().length < 4) {
      setError(content.contactSection.validationError);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const pkg = selectedPackage.trim() || content.pricingSection.tiers[0]?.name || 'Custom Project';
      const fullMessage = [message.trim(), pricingBreakdown.trim()].filter(Boolean).join('\n\n') || 'طلب عبر الموقع';
      const createdId = await submitProjectInquiry({
        name,
        contactInfo,
        packageName: pkg,
        message: fullMessage,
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

  return (
    <div dir={content.dir} className="min-h-screen bg-background text-foreground">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1140px] items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <BackIcon className="size-3.5" aria-hidden="true" />
              <span>{extra.backHome}</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="hidden items-center gap-2 text-sm font-semibold tracking-tight sm:inline-flex"
            >
              <NovawebLogo className="size-5" />
              <span>{content.brand}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAllProjects}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <FolderKanban className="size-3.5" aria-hidden="true" />
              <span>{extra.allProjects}</span>
            </button>

            <div className="flex items-center rounded-lg border border-border bg-card p-0.5">
              {(['ar', 'en', 'fr'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`h-7 rounded-md px-2 text-[11px] font-medium uppercase transition-colors ${
                    lang === code ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleDark}
              aria-label={isDark ? content.dock.dayLabel : content.dock.nightLabel}
              className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1140px] px-4 py-10 sm:px-8 sm:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-accent-ink">{extra.badge}</p>
          <h1 className="mt-2 text-[clamp(1.85rem,3.6vw,3rem)] font-medium leading-[1.1] tracking-[-0.03em] text-foreground">
            {content.contactSection.heading}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            {content.contactSection.subheading}
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
          {/* Main Dedicated Project Request Form Card */}
          <div className="relative overflow-hidden rounded-[24px] border border-accent/40 bg-card p-5 shadow-[0_24px_60px_-34px_rgb(0_0_0/0.25)] sm:p-8">
            <span
              aria-hidden="true"
              className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-accent/75 to-transparent"
            />

            {submitted ? (
              <div className="flex min-h-[320px] flex-col items-start justify-center py-4">
                <CheckCircle2 className="size-9 text-accent" aria-hidden="true" />
                <h2 className="mt-4 text-xl font-semibold text-foreground">
                  {content.contactSection.successTitle}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  {content.contactSection.successBody}
                </p>
                {lastSubmittedId && (
                  <p className="mt-2 rounded-lg border border-accent/30 bg-accent-soft px-3 py-1 font-mono text-xs text-accent-ink" dir="ltr">
                    Ref: #{lastSubmittedId.slice(0, 8).toUpperCase()}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={`${NOVAWEB_CONTACT.whatsappBase}?text=${encodeURIComponent(
                      `Name: ${name}\nPackage: ${selectedPackage}\nContact: ${contactInfo}\nDetails: ${message}`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-xs font-medium text-background transition-opacity hover:opacity-90"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    <span>{content.contactSection.whatsappCta}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                      setLastSubmittedId('');
                    }}
                    className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    {content.contactSection.sendAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <h2 className="text-lg font-semibold text-foreground">{content.contactSection.formTitle}</h2>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="req-name">
                      {content.contactSection.namePlaceholder}
                    </label>
                    <input
                      id="req-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder={content.contactSection.namePlaceholder}
                      className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="req-contact">
                      {content.contactSection.emailPlaceholder}
                    </label>
                    <input
                      id="req-contact"
                      type="text"
                      value={contactInfo}
                      onChange={(e) => {
                        setContactInfo(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder={content.contactSection.emailPlaceholder}
                      className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="req-package">
                    {extra.quickPackagesLabel}
                  </label>
                  <select
                    id="req-package"
                    value={selectedPackage}
                    onChange={(e) => onChangeSelectedPackage(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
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

                <PricingCalculator
                  lang={lang}
                  selectedPackage={selectedPackage}
                  onSelectEstimate={(summary, detailed) => {
                    onChangeSelectedPackage(summary);
                    if (detailed) setPricingBreakdown(detailed);
                  }}
                />

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="req-message">
                    {content.contactSection.messagePlaceholder}
                  </label>
                  <textarea
                    id="req-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={content.contactSection.messagePlaceholder}
                    className="w-full rounded-xl border border-border bg-background p-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                  <span>{content.contactSection.submitLabel}</span>
                </button>

                <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                  <ShieldCheck className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{extra.securityNote}</span>
                </div>
              </form>
            )}
          </div>

          {/* Direct Studio Contact Side Panel */}
          <aside className="flex flex-col justify-between gap-6 rounded-[24px] border border-foreground/[0.09] bg-card p-6 sm:p-7">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-lg border border-accent/35 bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent-ink">
                <Clock className="size-3.5" aria-hidden="true" />
                <span>{extra.slaBadge}</span>
              </div>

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
            </div>

            <div className="border-t border-border pt-5">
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
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                <span>{content.contactSection.whatsappCta}</span>
              </a>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
