import { useEffect, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AllProjectsPage } from './components/AllProjectsPage';
import { ClosingStageAndFooter } from './components/ClosingStageAndFooter';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FaqAndContactSection } from './components/FaqAndContactSection';
import { HeroStage } from './components/HeroStage';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { ProcessSection } from './components/ProcessSection';
import { ProjectModal } from './components/ProjectModal';
import { ProjectRequestPage } from './components/ProjectRequestPage';
import { ProjectWindows } from './components/ProjectWindows';
import { type ActiveSectionId, SectionProgressRail } from './components/SectionProgressRail';
import { ServicesCatalogSection } from './components/ServicesCatalogSection';
import { StandardsWorkflowSection } from './components/StandardsWorkflowSection';
import type { LogoJourneyPose } from './components/three/StudioMonolithStage';
import type { AccentTheme, Lang, ProjectCaseStudy } from './data/novawebData';
import { STUDIO_TRANSLATIONS } from './data/novawebData';
import { type PortfolioProjectRecord, subscribePublishedProjects } from './firebase';

type PageView = 'home' | 'all-projects' | 'request' | 'admin';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixPose = (a: LogoJourneyPose, b: LogoJourneyPose, t: number): LogoJourneyPose => ({
  xVw: lerp(a.xVw, b.xVw, t),
  yVh: lerp(a.yVh, b.yVh, t),
  scaleFactor: lerp(a.scaleFactor, b.scaleFactor, t),
  rotDeg: lerp(a.rotDeg, b.rotDeg, t),
});

const getPageViewFromLocation = (): PageView => {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);

  if (hash === '#admin' || params.get('admin') === '1' || path === '/admin') return 'admin';
  if (hash === '#all-projects' || path === '/projects') return 'all-projects';
  if (hash === '#request' || path === '/request') return 'request';
  return 'home';
};

export default function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [isDark, setIsDark] = useState(false);
  const [accent] = useState<AccentTheme>('jade');
  const [pageView, setPageView] = useState<PageView>(getPageViewFromLocation);
  const [publishedProjects, setPublishedProjects] = useState<PortfolioProjectRecord[] | null>(null);
  const [selectedPackage, setSelectedPackage] = useState('');
  const [activeProject, setActiveProject] = useState<ProjectCaseStudy | null>(null);
  const [activeSection, setActiveSection] = useState<ActiveSectionId>('top');
  const [inFullscreenScreen, setInFullscreenScreen] = useState(false);
  const [isStageActive, setIsStageActive] = useState(true);
  const [isClosingActive, setIsClosingActive] = useState(false);

  const hubProgressRef = useRef(0);
  const processProgressRef = useRef(0);
  const servicesProgressRef = useRef(0);
  const workflowProgressRef = useRef(0);
  const pricingProgressRef = useRef(0);
  const faqProgressRef = useRef(0);
  const contactProgressRef = useRef(0);
  const closingProgressRef = useRef(0);
  const journeyPoseRef = useRef<LogoJourneyPose>({ xVw: 0, yVh: 0, scaleFactor: 1, rotDeg: 0 });

  const content = STUDIO_TRANSLATIONS[lang];

  useEffect(() => {
    const unsub = subscribePublishedProjects(
      (items) => setPublishedProjects(items),
      () => setPublishedProjects(null),
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (pageView !== 'home') return undefined;

    const updateJourneyAndStage = () => {
      const vw = window.innerWidth || 1200;
      const isDesktop = vw >= 768;

      const closingEl = document.getElementById('get-started');
      const footerEl = document.querySelector('footer');
      const closingRect = closingEl?.getBoundingClientRect();
      const footerRect = footerEl?.getBoundingClientRect();

      const nextStageActive = footerRect ? footerRect.top > 16 : true;
      const nextClosingActive = closingRect ? closingRect.top <= 6 : false;

      setIsStageActive((prev) => (prev === nextStageActive ? prev : nextStageActive));
      setIsClosingActive((prev) => (prev === nextClosingActive ? prev : nextClosingActive));

      // Unified C0-continuous Hub Pose waypoints across all Sticky WebGL stages
      const centerPose: LogoJourneyPose = { xVw: 0, yVh: 0, scaleFactor: 1, rotDeg: 0 };
      const mobileCrownPose: LogoJourneyPose = { xVw: 0, yVh: -31, scaleFactor: 0.78, rotDeg: 0 };

      const projectsCore: LogoJourneyPose = isDesktop
        ? { xVw: 0, yVh: 0, scaleFactor: 1, rotDeg: 0 }
        : mobileCrownPose;
      const procCore: LogoJourneyPose = isDesktop
        ? { xVw: 0, yVh: 0, scaleFactor: 0.88, rotDeg: 0 }
        : mobileCrownPose;
      const servCore: LogoJourneyPose = isDesktop
        ? { xVw: 0, yVh: 0, scaleFactor: 0.84, rotDeg: 0 }
        : mobileCrownPose;
      const workCore: LogoJourneyPose = isDesktop
        ? { xVw: 0, yVh: -18, scaleFactor: 0.78, rotDeg: 0 }
        : mobileCrownPose;
      const pricingCore: LogoJourneyPose = isDesktop
        ? { xVw: 0, yVh: -14, scaleFactor: 0.8, rotDeg: 0 }
        : mobileCrownPose;
      const faqCore: LogoJourneyPose = isDesktop
        ? { xVw: 0, yVh: 2, scaleFactor: 0.8, rotDeg: 0 }
        : mobileCrownPose;
      const contactCore: LogoJourneyPose = isDesktop
        ? { xVw: 0, yVh: -17, scaleFactor: 0.78, rotDeg: 0 }
        : mobileCrownPose;

      const pHub = hubProgressRef.current;
      const pProc = processProgressRef.current;
      const pServ = servicesProgressRef.current;
      const pWork = workflowProgressRef.current;
      const pPrice = pricingProgressRef.current;
      const pFaq = faqProgressRef.current;
      const pCont = contactProgressRef.current;

      let nextSection: ActiveSectionId = 'top';
      if (pCont > 0.08) nextSection = 'contact';
      else if (pFaq > 0.08) nextSection = 'faq';
      else if (pPrice > 0.08) nextSection = 'pricing';
      else if (pWork > 0.08 || pServ > 0.08) nextSection = 'services';
      else if (pProc > 0.08) nextSection = 'process';
      else if (pHub > 0.08) nextSection = 'projects';
      setActiveSection((prev) => (prev === nextSection ? prev : nextSection));

      let pose: LogoJourneyPose = centerPose;

      if (pCont > 0) {
        const exitT = smoothstep(0.84, 1.0, pCont);
        pose = mixPose(contactCore, centerPose, exitT);
      } else if (pFaq > 0) {
        const exitT = smoothstep(0.84, 1.0, pFaq);
        pose = mixPose(faqCore, contactCore, exitT);
      } else if (pPrice > 0) {
        const exitT = smoothstep(0.84, 1.0, pPrice);
        pose = mixPose(pricingCore, faqCore, exitT);
      } else if (pWork > 0) {
        const exitT = smoothstep(0.84, 1.0, pWork);
        pose = mixPose(workCore, pricingCore, exitT);
      } else if (pServ > 0) {
        const exitT = smoothstep(0.84, 1.0, pServ);
        pose = mixPose(servCore, workCore, exitT);
      } else if (pProc > 0) {
        const enterT = smoothstep(0.0, 0.16, pProc);
        const exitT = smoothstep(0.84, 1.0, pProc);
        pose = mixPose(projectsCore, procCore, enterT);
        pose = mixPose(pose, servCore, exitT);
      } else if (pHub > 0) {
        const enterHubT = smoothstep(0.0, 0.24, pHub);
        pose = mixPose(centerPose, projectsCore, enterHubT);
      }

      journeyPoseRef.current = pose;
    };

    updateJourneyAndStage();
    window.addEventListener('scroll', updateJourneyAndStage, { passive: true });
    window.addEventListener('resize', updateJourneyAndStage, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateJourneyAndStage);
      window.removeEventListener('resize', updateJourneyAndStage);
    };
  }, [pageView]);

  useEffect(() => {
    const syncViewFromUrl = () => setPageView(getPageViewFromLocation());
    window.addEventListener('hashchange', syncViewFromUrl);
    window.addEventListener('popstate', syncViewFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncViewFromUrl);
      window.removeEventListener('popstate', syncViewFromUrl);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = content.dir;
    root.setAttribute('data-accent', accent);
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [lang, content.dir, accent, isDark]);

  const openPage = (nextView: PageView) => {
    if (typeof window !== 'undefined') {
      if (nextView === 'home') {
        const cleanPath =
          window.location.pathname === '/admin' ||
          window.location.pathname === '/projects' ||
          window.location.pathname === '/request'
            ? '/'
            : window.location.pathname;
        window.history.pushState(null, '', cleanPath);
      } else {
        const hash = nextView === 'admin' ? '#admin' : nextView === 'all-projects' ? '#all-projects' : '#request';
        window.history.pushState(null, '', hash);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setActiveProject(null);
    setPageView(nextView);
  };

  const handleRequestSimilar = (packageName: string) => {
    setSelectedPackage(packageName);
    openPage('request');
  };

  const hasFirestoreProjects = Boolean(publishedProjects && publishedProjects.length > 0);
  const allPortfolioProjects: ProjectCaseStudy[] = hasFirestoreProjects
    ? publishedProjects!
    : content.projectsSection.items;
  const featuredHomeProjects: ProjectCaseStudy[] | null = hasFirestoreProjects
    ? publishedProjects!.filter((p) => p.featuredOnHome)
    : null;

  const fallbackTitle =
    lang === 'ar' ? 'حدث خطأ غير متوقع' : lang === 'fr' ? 'Une erreur est survenue' : 'Something went wrong';
  const retryLabel = lang === 'ar' ? 'إعادة المحاولة' : lang === 'fr' ? 'Réessayer' : 'Try again';

  if (pageView === 'admin') {
    return (
      <ErrorBoundary fallbackTitle={fallbackTitle} retryLabel={retryLabel}>
        <AdminDashboard
          lang={lang}
          onChangeLang={setLang}
          isDark={isDark}
          onToggleDark={() => setIsDark((prev) => !prev)}
          onExitAdmin={() => openPage('home')}
        />
      </ErrorBoundary>
    );
  }

  if (pageView === 'all-projects') {
    return (
      <ErrorBoundary fallbackTitle={fallbackTitle} retryLabel={retryLabel}>
        <AllProjectsPage
          content={content}
          lang={lang}
          onChangeLang={setLang}
          isDark={isDark}
          onToggleDark={() => setIsDark((prev) => !prev)}
          projects={allPortfolioProjects}
          onOpenProject={setActiveProject}
          onRequestSimilar={handleRequestSimilar}
          onBackHome={() => openPage('home')}
        />
        <ProjectModal
          project={activeProject}
          content={content}
          lang={lang}
          onClose={() => setActiveProject(null)}
          onRequestSimilar={handleRequestSimilar}
        />
      </ErrorBoundary>
    );
  }

  if (pageView === 'request') {
    return (
      <ErrorBoundary fallbackTitle={fallbackTitle} retryLabel={retryLabel}>
        <ProjectRequestPage
          content={content}
          lang={lang}
          onChangeLang={setLang}
          isDark={isDark}
          onToggleDark={() => setIsDark((prev) => !prev)}
          selectedPackage={selectedPackage}
          onChangeSelectedPackage={setSelectedPackage}
          onBackHome={() => openPage('home')}
          onOpenAllProjects={() => openPage('all-projects')}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary fallbackTitle={fallbackTitle} retryLabel={retryLabel}>
      <div className="min-h-screen bg-background text-foreground selection:bg-accent-soft selection:text-accent-ink">
        <Navbar
          content={content}
          lang={lang}
          onChangeLang={setLang}
          isDark={isDark}
          onToggleDark={() => setIsDark((prev) => !prev)}
          inFullscreenScreen={inFullscreenScreen}
          onOpenAllProjects={() => openPage('all-projects')}
          onOpenRequestPage={() => openPage('request')}
        />

        <SectionProgressRail
          content={content}
          activeSection={activeSection}
          visible={inFullscreenScreen && isStageActive && !isClosingActive}
        />

        <main id="main-content">
          <HeroStage
            content={content}
            lang={lang}
            isDark={isDark}
            accent={accent}
            hubProgressRef={hubProgressRef}
            journeyPoseRef={journeyPoseRef}
            closingProgressRef={closingProgressRef}
            isStageActive={isStageActive}
            isClosingActive={isClosingActive}
            onFullscreenScreenChange={setInFullscreenScreen}
          />

          {/* 1. Projects Hub radiating across all 4 quadrants around the WebGL Laptop NW Logo */}
          <ProjectWindows
            content={content}
            hubProgressRef={hubProgressRef}
            featuredProjects={featuredHomeProjects}
            onOpenProject={setActiveProject}
            onOpenAllProjects={() => openPage('all-projects')}
          />

          {/* 2. What We Do Isometric Stack + 4 Core Pillars */}
          <ProcessSection content={content} processProgressRef={processProgressRef} />

          {/* 3. Full Services Hub: 6 Detailed Services SVG-wired around Centered WebGL NW Logo */}
          <ServicesCatalogSection
            content={content}
            servicesProgressRef={servicesProgressRef}
            onSelectService={handleRequestSimilar}
          />

          {/* 4. Engineering Standards & 4-Step Delivery Workflow wired below the Upper WebGL NW Logo */}
          <StandardsWorkflowSection
            content={content}
            workflowProgressRef={workflowProgressRef}
          />

          {/* 5–7. Lower Sticky Hub Stages powered seamlessly by the exact same WebGL Logo */}
          <div id="after-process-content" className="relative z-10 bg-transparent text-foreground">
            <PricingSection
              content={content}
              pricingProgressRef={pricingProgressRef}
              onSelectTier={handleRequestSimilar}
            />

            <FaqAndContactSection
              content={content}
              lang={lang}
              faqProgressRef={faqProgressRef}
              contactProgressRef={contactProgressRef}
              selectedPackage={selectedPackage}
              onChangeSelectedPackage={setSelectedPackage}
              onOpenRequestPage={() => openPage('request')}
            />
          </div>

          {/* 8. Final Closing Return: WebGL Logo expands back to fullscreen, zooms out, & closes 3D laptop */}
          <ClosingStageAndFooter
            content={content}
            lang={lang}
            onChangeLang={setLang}
            isDark={isDark}
            onToggleDark={() => setIsDark((prev) => !prev)}
            accent={accent}
            closingProgressRef={closingProgressRef}
            onOpenAdmin={() => openPage('admin')}
            onOpenRequestPage={() => openPage('request')}
            onOpenAllProjects={() => openPage('all-projects')}
          />
        </main>

        <ProjectModal
          project={activeProject}
          content={content}
          lang={lang}
          onClose={() => setActiveProject(null)}
          onRequestSimilar={handleRequestSimilar}
        />
      </div>
    </ErrorBoundary>
  );
}
