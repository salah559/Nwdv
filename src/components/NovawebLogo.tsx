interface NovawebLogoProps {
  className?: string;
}

/**
 * Bespoke Novaweb 5-facet folded architectural ribbon monogram where
 * "N" (first 3 facets) and "W" (last 4 facets) coexist simultaneously
 * without overlapping clutter.
 */
export function NovawebLogo({ className = 'size-6' }: NovawebLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Angled down-bridges (shared diagonal of N + dual valleys of W) */}
      <path d="M6 7.5H9.2L16 24.5H12.8Z" className="fill-accent" />
      <path d="M16 7.5H19.2L26 24.5H22.8Z" className="fill-accent" />

      {/* Three parallel upward pillars completing both N and W */}
      <path d="M2.8 24.5L6 7.5H9.2L6 24.5Z" fill="currentColor" />
      <path d="M12.8 24.5L16 7.5H19.2L16 24.5Z" fill="currentColor" />
      <path d="M22.8 24.5L26 7.5H29.2L26 24.5Z" fill="currentColor" />
    </svg>
  );
}
