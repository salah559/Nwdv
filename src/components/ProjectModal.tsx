import { ArrowUpRight, Check, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Lang, ProjectCaseStudy, StudioContent } from '../data/novawebData';
import { NOVAWEB_CONTACT } from '../data/novawebData';

interface ProjectModalProps {
  project: ProjectCaseStudy | null;
  content: StudioContent;
  lang: Lang;
  onClose: () => void;
  onRequestSimilar?: (packageName: string) => void;
}

export function ProjectModal({ project, content, lang, onClose, onRequestSimilar }: ProjectModalProps) {
  const [activeShotIdx, setActiveShotIdx] = useState(0);

  useEffect(() => {
    setActiveShotIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const shots = project.gallery.length > 0 ? project.gallery : [project.image];
  const currentShot = shots[activeShotIdx] ?? shots[0];

  const whatsappText =
    lang === 'en'
      ? `Hello Novaweb, I saw "${project.title}" and would like to request a similar project.`
      : lang === 'fr'
        ? `Bonjour Novaweb, j'ai vu "${project.title}" et je souhaite un projet similaire.`
        : `مرحباً Novaweb، شاهدت مشروع "${project.title}" وأرغب في طلب مشروع مشابه.`;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/65 p-0 backdrop-blur-md sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        dir={content.dir}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90svh] w-full max-w-[780px] flex-col overflow-hidden rounded-t-[26px] border border-foreground/12 bg-card text-foreground shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)] sm:rounded-[26px]"
      >
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-accent-ink">{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="font-mono">
                {project.domainLabel}
              </span>
            </div>
            <h3
              id="project-modal-title"
              className="mt-1 truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={content.projectsSection.closeModal}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/70 text-foreground transition-colors hover:bg-muted"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body: Multi-Screenshot Gallery + Deliverables + Stack */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5">
          {/* Active Preview Frame */}
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-foreground/[0.08] bg-muted">
            <img
              src={currentShot}
              alt={`${project.title} preview ${activeShotIdx + 1}`}
              className={`h-full w-full object-cover ${
                activeShotIdx === 0 && project.id !== 'ambadhesifs' ? 'object-top' : 'object-center'
              }`}
            />
          </div>

          {/* Thumbnail Switcher Strip */}
          {shots.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {shots.map((shot, idx) => {
                const isActive = idx === activeShotIdx;
                return (
                  <button
                    key={shot}
                    type="button"
                    onClick={() => setActiveShotIdx(idx)}
                    aria-label={`${project.title} ${idx + 1}`}
                    aria-pressed={isActive}
                    className={`relative aspect-[16/10] overflow-hidden rounded-xl border transition-all ${
                      isActive
                        ? 'border-accent ring-2 ring-accent/35'
                        : 'border-foreground/10 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={shot}
                      alt=""
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Description */}
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {project.description}
          </p>

          {/* Deliverables & Tech Stack Grid */}
          <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {content.projectsSection.deliverablesLabel}
              </h4>
              <ul className="mt-2.5 space-y-2">
                {project.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px] leading-snug text-foreground">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {content.projectsSection.stackLabel}
              </h4>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-border bg-muted px-2.5 py-1 font-mono text-xs text-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Footer CTAs */}
        <div className="flex flex-col gap-2 border-t border-border bg-card/95 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          {onRequestSimilar ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestSimilar(`${project.title} (${project.category.split('(')[0].trim()})`);
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-accent px-5 text-xs font-medium text-accent-foreground whitespace-nowrap transition-opacity hover:opacity-90 sm:text-sm"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              <span>{content.projectsSection.requestSimilar}</span>
            </button>
          ) : (
            <a
              href={`${NOVAWEB_CONTACT.whatsappBase}?text=${encodeURIComponent(whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-accent px-5 text-xs font-medium text-accent-foreground whitespace-nowrap transition-opacity hover:opacity-90 sm:text-sm"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              <span>{content.projectsSection.requestSimilar}</span>
            </a>
          )}

          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-foreground px-5 text-xs font-medium text-background whitespace-nowrap transition-opacity hover:opacity-90 sm:text-sm"
          >
            <span>{content.projectsSection.visitLabel}</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
