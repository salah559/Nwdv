import CardNav, { type CardNavItem } from './CardNav';
import type { Lang, StudioContent } from '../data/novawebData';
import { NovawebLogo } from './NovawebLogo';

interface NavbarProps {
  content: StudioContent;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  isDark: boolean;
  onToggleDark: () => void;
  inFullscreenScreen?: boolean;
}

export function Navbar({
  content,
  isDark,
  inFullscreenScreen = false,
}: NavbarProps) {
  const items: CardNavItem[] = [
    {
      label: content.nav.projects,
      description: content.brand,
      links: [
        { label: content.nav.projects, href: '#projects' },
        { label: content.nav.services, href: '#process' },
      ],
    },
    {
      label: content.nav.pricing,
      links: [
        { label: content.nav.pricing, href: '#pricing' },
        { label: content.nav.faq, href: '#faq' },
      ],
    },
    {
      label: content.nav.cta,
      links: [
        { label: content.nav.cta, href: '#contact' },
      ],
    },
  ];

  return (
    <div
      className={`fixed inset-x-0 top-3 z-50 px-4 sm:px-6 transition-all duration-300 ${
        inFullscreenScreen
          ? 'translate-y-0 opacity-100'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <CardNav
        logo={
          <span className="inline-flex items-center gap-2">
            <NovawebLogo className="size-6 shrink-0" />
            <span>{content.brand}</span>
          </span>
        }
        logoAlt={content.brand}
        logoHref="#top"
        items={items}
        cta={{ label: content.nav.cta, href: '#contact' }}
        theme={isDark ? 'dark' : 'light'}
        surface="glass"
        intro={false}
      />
    </div>
  );
}
