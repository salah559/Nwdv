import { ArrowLeft, ArrowRight, ArrowUpRight, FolderKanban, Moon, Plus, Search, Sun } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Lang, ProjectCaseStudy, StudioContent } from '../data/novawebData';
import { NovawebLogo } from './NovawebLogo';

interface AllProjectsPageProps {
  content: StudioContent;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  isDark: boolean;
  onToggleDark: () => void;
  projects: ProjectCaseStudy[];
  onOpenProject: (project: ProjectCaseStudy) => void;
  onRequestSimilar: (packageName: string) => void;
  onBackHome: () => void;
}

const COPY: Record<
  Lang,
  {
    badge: string;
    title: string;
    subtitle: string;
    backHome: string;
    requestCta: string;
    allCategories: string;
    searchPlaceholder: string;
    countLabel: string;
    detailsBtn: string;
    visitBtn: string;
    similarBtn: string;
    emptyTitle: string;
    emptyBody: string;
  }
> = {
  ar: {
    badge: 'معرض الأعمال الكامل',
    title: 'جميع مشاريع Novaweb',
    subtitle: 'تصفح جميع المواقع والأنظمة والمنصات الرقمية التي صممناها وطورناها لعملائنا.',
    backHome: 'الرئيسية',
    requestCta: 'اطلب مشروعك',
    allCategories: 'الكل',
    searchPlaceholder: 'ابحث باسم المشروع أو التقنية...',
    countLabel: 'مشروعاً',
    detailsBtn: 'التفاصيل والمعرض',
    visitBtn: 'زيارة',
    similarBtn: 'اطلب مشروعاً مشابهاً',
    emptyTitle: 'لا توجد مشاريع مطابقة',
    emptyBody: 'جرّب تغيير التصنيف أو كلمة البحث لعرض جميع الأعمال.',
  },
  en: {
    badge: 'Full Portfolio',
    title: 'All Novaweb Projects',
    subtitle: 'Explore every website, commerce platform, and custom digital system built by our studio.',
    backHome: 'Home',
    requestCta: 'Request a Project',
    allCategories: 'All',
    searchPlaceholder: 'Search project name or stack...',
    countLabel: 'projects',
    detailsBtn: 'Details & Gallery',
    visitBtn: 'Visit',
    similarBtn: 'Request Similar',
    emptyTitle: 'No matching projects',
    emptyBody: 'Try another category or clear the search filter.',
  },
  fr: {
    badge: 'Portfolio Complet',
    title: 'Tous les projets Novaweb',
    subtitle: 'Découvrez l’ensemble des sites web, plateformes e-commerce et systèmes conçus par notre studio.',
    backHome: 'Accueil',
    requestCta: 'Demander un projet',
    allCategories: 'Tout',
    searchPlaceholder: 'Rechercher un projet ou une techno...',
    countLabel: 'projets',
    detailsBtn: 'Détails & Galerie',
    visitBtn: 'Visiter',
    similarBtn: 'Projet similaire',
    emptyTitle: 'Aucun projet correspondant',
    emptyBody: 'Essayez une autre catégorie ou modifiez votre recherche.',
  },
};

export function AllProjectsPage({
  content,
  lang,
  onChangeLang,
  isDark,
  onToggleDark,
  projects,
  onOpenProject,
  onRequestSimilar,
  onBackHome,
}: AllProjectsPageProps) {
  const copy = COPY[lang];
  const BackIcon = content.dir === 'rtl' ? ArrowRight : ArrowLeft;
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      const cat = p.category.split('(')[0].trim();
      if (cat) set.add(cat);
    }
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const shortCat = p.category.split('(')[0].trim();
      if (selectedCategory !== 'all' && shortCat !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, searchQuery]);

  return (
    <div dir={content.dir} className="min-h-screen bg-background text-foreground">
      {/* Clean Dedicated Top Bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <BackIcon className="size-3.5" aria-hidden="true" />
              <span>{copy.backHome}</span>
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

            <button
              type="button"
              onClick={() => onRequestSimilar('')}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>{copy.requestCta}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1220px] px-4 py-10 sm:px-8 sm:py-14">
        {/* Editorial Page Header */}
        <div className="flex flex-col gap-5 border-b border-border pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-accent-ink">{copy.badge}</p>
            <h1 className="mt-2 text-[clamp(1.85rem,3.6vw,3rem)] font-medium leading-[1.1] tracking-[-0.03em] text-foreground">
              {copy.title}
            </h1>
            <p className="mt-2.5 max-w-[56ch] text-sm leading-relaxed text-muted-foreground">
              {copy.subtitle}
            </p>
          </div>

          <div className="font-mono text-xs text-muted-foreground tabular-nums">
            {filtered.length} {copy.countLabel}
          </div>
        </div>

        {/* Category Filter + Search Bar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-muted/60 p-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`h-8 rounded-lg px-3 text-xs font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {copy.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-8 rounded-lg px-3 text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 start-3 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
              className="h-9 w-full rounded-xl border border-border bg-card ps-8.5 pe-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Projects Grid */}
        {filtered.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
            <FolderKanban className="size-8 text-muted-foreground" aria-hidden="true" />
            <h2 className="mt-3 text-base font-medium text-foreground">{copy.emptyTitle}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{copy.emptyBody}</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <article
                key={project.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-foreground/[0.09] bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:border-accent/55 hover:shadow-[0_24px_56px_-28px_rgb(0_0_0/0.35)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-accent/65 to-transparent opacity-30 transition-opacity group-hover:opacity-100"
                />

                <div>
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="relative block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-foreground/[0.06] bg-muted text-start"
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
                        project.id === 'ambadhesifs' ? 'object-center' : 'object-top'
                      }`}
                    />
                  </button>

                  <div className="mt-3.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="truncate font-medium text-accent-ink">
                      {project.category.split('(')[0].trim()}
                    </span>
                    <span dir="ltr" className="shrink-0 font-mono tabular-nums">
                      {project.year}
                    </span>
                  </div>

                  <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
                    {project.title}
                  </h2>
                  <p dir="ltr" className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {project.domainLabel}
                  </p>

                  <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>

                  {project.stack.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-border bg-muted/60 px-2 py-0.5 font-mono text-[10.5px] text-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-2 border-t border-border pt-4">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenProject(project)}
                      className="inline-flex h-9 items-center justify-center rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      {copy.detailsBtn}
                    </button>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <span>{copy.visitBtn}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRequestSimilar(`${project.title} (${project.category.split('(')[0].trim()})`)}
                    className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
                  >
                    {copy.similarBtn}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
