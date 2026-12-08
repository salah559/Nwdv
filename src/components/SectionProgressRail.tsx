import type { StudioContent } from '../data/novawebData';
import { scrollToSection } from '../utils/scrollToSection';

export type ActiveSectionId = 'top' | 'projects' | 'process' | 'services' | 'pricing' | 'faq' | 'contact';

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
    { id: 'process', label: content.nav.process },
    { id: 'services', label: content.nav.services },
    { id: 'pricing', label: content.nav.pricing },
    { id: 'faq', label: content.nav.faq },
    { id: 'contact', label: content.nav.cta },
  ];

  const activeItem = stations.find((s) => s.id === activeSection) ?? stations[0];

  return (
    <>
      {/* Desktop Vertical Section Indicator Rail */}
      <nav
        aria-label="Section progress"
        className={`pointer-events-none fixed top-1/2 end-4 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 transition-all duration-300 md:flex lg:end-6 ${
          visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-3'
        }`}
      >
        <div
          className={`flex flex-col items-center gap-2 rounded-full border border-foreground/10 bg-card/75 px-2 py-2.5 shadow-[0_14px_34px_-16px_rgb(0_0_0/0.3)] backdrop-blur-xl ${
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
                className="group relative flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'h-4 w-2 bg-accent shadow-[0_0_12px_var(--accent)]'
                      : 'size-1.5 bg-foreground/25 group-hover:scale-125 group-hover:bg-foreground/65'
                  }`}
                />
                <span className="pointer-events-none absolute end-7 whitespace-nowrap rounded-lg border border-foreground/10 bg-card px-2.5 py-1 text-[11px] font-medium text-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
                  {station.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Compact Bottom Progress Pill */}
      <nav
        aria-label="Mobile section progress"
        className={`pointer-events-none fixed inset-x-0 bottom-2.5 z-40 flex justify-center px-3 transition-all duration-300 md:hidden ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div
          className={`flex h-8 items-center gap-2 rounded-full border border-foreground/12 bg-card/85 px-3 shadow-[0_12px_30px_-14px_rgb(0_0_0/0.35)] backdrop-blur-xl ${
            visible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <span className="max-w-[92px] truncate text-[11px] font-semibold text-foreground">
            {activeItem.label}
          </span>
          <span className="h-3 w-px bg-border" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            {stations.map((station) => {
              const isActive = station.id === activeSection;
              return (
                <button
                  key={`m-${station.id}`}
                  type="button"
                  onClick={() => scrollToSection(`#${station.id}`)}
                  aria-label={station.label}
                  aria-current={isActive ? 'true' : undefined}
                  className="flex h-5 items-center justify-center rounded-full px-0.5 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-4 bg-accent shadow-[0_0_8px_var(--accent)]'
                        : 'w-1.5 bg-foreground/25 hover:bg-foreground/50'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
