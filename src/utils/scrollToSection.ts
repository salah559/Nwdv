export function scrollToSection(href?: string): boolean {
  if (!href || !href.startsWith('#')) return false;
  const id = href.slice(1);
  if (!id) return false;

  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  }

  const target = document.getElementById(id);
  if (!target) return false;

  const y = target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  return true;
}
