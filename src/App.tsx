import { useEffect, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { ClosingStageAndFooter } from './components/ClosingStageAndFooter';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FaqAndContactSection } from './components/FaqAndContactSection';
import { HeroStage } from './components/HeroStage';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { ProcessSection } from './components/ProcessSection';
import { ProjectModal } from './components/ProjectModal';
import { ProjectWindows } from './components/ProjectWindows';
import { type ActiveSectionId, SectionProgressRail } from './components/SectionProgressRail';
import { ServicesCatalogSection } from './components/ServicesCatalogSection';
import { StandardsWorkflowSection } from './components/StandardsWorkflowSection';
import type { LogoJourneyPose } from './components/three/StudioMonolithStage';
import type { AccentTheme, Lang, ProjectCaseStudy } from './data/novawebData';
import { STUDIO_TRANSLATIONS } from './data/novawebData';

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

const isAdminLocation = () => {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return hash === '#admin' || params.get('admin') === '1' || window.location.pathname === '/admin';
};

export default function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [isDark, setIsDark] = useState(false);
  const [accent] = useState<AccentTheme>('jade');
  const [isAdminView, setIsAdminView] = useState<boolean>(isAdminLocation);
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
  }, []);

  useEffect(() => {
    const syncAdminFromUrl = () => setIsAdminView(isAdminLocation());
    window.addEventListener('hashchange', syncAdminFromUrl);
    window.addEventListener('popstate', syncAdminFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncAdminFromUrl);
      window.removeEventListener('popstate', syncAdminFromUrl);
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

  const openAdmin = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '#admin');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setIsAdminView(true);
  };

  const exitAdmin = () => {
    if (typeof window !== 'undefined') {
      const cleanUrl = window.location.pathname === '/admin' ? '/' : window.location.pathname;
      window.history.replaceState(null, '', cleanUrl);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setIsAdminView(false);
  };

  if (isAdminView) {
    return (
      <ErrorBoundary
        fallbackTitle={lang === 'ar' ? 'حدث خطأ غير متوقع' : lang === 'fr' ? 'Une erreur est survenue' : 'Something went wrong'}
        retryLabel={lang === 'ar' ? 'إعادة المحاولة' : lang === 'fr' ? 'Réessayer' : 'Try again'}
      >
        <AdminDashboard
          lang={lang}
          onChangeLang={setLang}
          isDark={isDark}
          onToggleDark={() => setIsDark((prev) => !prev)}
          onExitAdmin={exitAdmin}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary
      fallbackTitle={lang === 'ar' ? 'حدث خطأ غير متوقع' : lang === 'fr' ? 'Une erreur est survenue' : 'Something went wrong'}
      retryLabel={lang === 'ar' ? 'إعادة المحاولة' : lang === 'fr' ? 'Réessayer' : 'Try again'}
    >
      <div className="min-h-screen bg-background text-foreground selection:bg-accent-soft selection:text-accent-ink">
      <Navbar
        content={content}
        lang={lang}
        onChangeLang={setLang}
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
        inFullscreenScreen={inFullscreenScreen}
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
          onOpenProject={setActiveProject}
        />

        {/* 2. What We Do Isometric Stack + 4 Core Pillars */}
        <ProcessSection content={content} processProgressRef={processProgressRef} />

        {/* 3. Full Services Hub: 6 Detailed Services SVG-wired around Centered WebGL NW Logo */}
        <ServicesCatalogSection
          content={content}
          servicesProgressRef={servicesProgressRef}
          onSelectService={(packageName) => setSelectedPackage(packageName)}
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
            onSelectTier={(tierName) => setSelectedPackage(tierName)}
          />

          <FaqAndContactSection
            content={content}
            lang={lang}
            faqProgressRef={faqProgressRef}
            contactProgressRef={contactProgressRef}
            selectedPackage={selectedPackage}
            onChangeSelectedPackage={setSelectedPackage}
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
          onOpenAdmin={openAdmin}
        />
      </main>

      <ProjectModal
        project={activeProject}
        content={content}
        lang={lang}
        onClose={() => setActiveProject(null)}
      />
      </div>
    </ErrorBoundary>
  );
}
