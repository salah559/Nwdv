import type { StudioContent } from '../data/novawebData';
import { scrollToSection } from '../utils/scrollToSection';

export type ActiveSectionId = 'top' | 'projects' | 'process' | 'pricing' | 'faq' | 'contact';

interface SectionProgressRailProps {
  content: StudioContent;
  activeSection: ActiveSectionId;
  visible: boolean;
}

export function SectionProgressRail({
  content,
  activeSection,
  visible,
}: SectionProgressRailProps) {
  const stations: { id: ActiveSectionId; label: string }[] = [
    { id: 'top', label: content.brand },
    { id: 'projects', label: content.nav.projects },
    { id: 'process', label: content.nav.services },
    { id: 'pricing', label: content.nav.pricing },
    { id: 'faq', label: content.nav.faq },
    { id: 'contact', label: content.nav.cta },
  ];

  return (
    <nav
      aria-label="Section progress"
      className={`pointer-events-none fixed top-1/2 end-2 z-40 flex -translate-y-1/2 flex-col items-end transition-all duration-300 md:end-4 lg:end-6 ${
        visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}
    >
      <div
        className={`flex flex-col items-center gap-1.5 rounded-full border border-foreground/10 bg-card/80 px-1.5 py-2 shadow-[0_14px_34px_-16px_rgb(0_0_0/0.35)] backdrop-blur-xl md:gap-2 md:px-2 md:py-2.5 ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {stations.map((station) => {
          const isActive = station.id === activeSection;
          return (
            <button
              key={station.id}
              type="button"
              onClick={() => scrollToSection(`#${station.id}`)}
              aria-label={station.label}
              aria-current={isActive ? 'true' : undefined}
              className="group relative flex h-5 w-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ring md:size-5"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'h-3.5 w-1.5 bg-accent shadow-[0_0_12px_var(--accent)] md:h-4 md:w-2'
                    : 'size-1.5 bg-foreground/25 group-hover:scale-125 group-hover:bg-foreground/65'
                }`}
              />
              <span className="pointer-events-none absolute end-7 hidden whitespace-nowrap rounded-lg border border-foreground/10 bg-card px-2.5 py-1 text-[11px] font-medium text-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 md:block">
                {station.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
