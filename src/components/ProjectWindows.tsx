import { ExternalLink } from 'lucide-react';
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useRef, useState } from 'react';
import type { Lang, StudioContent } from '../data/novawebData';
import { CLIENT_MARKS } from '../data/novawebData';
import { ScrollReveal } from './ScrollReveal';

interface ProjectWindowsProps {
  content: StudioContent;
  lang: Lang;
  onSelectProjectForBrief: (projectTitle: string) => void;
}

interface ParallaxProduct {
  title: string;
  subtitle: string;
  link: string;
  thumbnail: string;
  objectPosition: string;
}

function ProductCard({
  product,
  translate,
}: {
  product: ParallaxProduct;
  translate: MotionValue<number>;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      style={{ x: translate }}
      whileHover={{ y: -16 }}
      className="group/product relative h-72 w-[22rem] sm:h-88 sm:w-[28rem] shrink-0 overflow-hidden rounded-2xl border border-foreground/10 bg-card shadow-[0_24px_60px_-30px_rgb(0_0_0/0.35)]"
    >
      <a
        href={product.link}
        target="_blank"
        rel="noopener noreferrer"
        className="block h-full w-full relative"
      >
        {imgError ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-muted to-accent-soft p-6 text-center">
            <p className="text-lg font-semibold text-foreground">{product.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{product.subtitle}</p>
          </div>
        ) : (
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover ${product.objectPosition} transition-transform duration-500 group-hover/product:scale-105`}
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-70 transition-opacity duration-300 group-hover/product:opacity-95" />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-white/75">
              {product.subtitle}
            </p>
            <h3 className="mt-1 text-lg font-semibold leading-tight">{product.title}</h3>
          </div>
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 transition-transform duration-300 group-hover/product:scale-110">
            <ExternalLink className="size-4" />
          </span>
        </div>
      </a>
    </motion.div>
  );
}

export function ProjectWindows({ content, lang }: ProjectWindowsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isRtl = lang === 'ar';
  const marqueeAnim = isRtl ? 'animate-marquee-rtl' : 'animate-marquee-ltr';

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const springConfig = { stiffness: 280, damping: 32, bounce: 100 };
  const translateX = useSpring(useTransform(scrollYProgress, [0, 1], [0, 320]), springConfig);
  const translateXReverse = useSpring(useTransform(scrollYProgress, [0, 1], [0, -320]), springConfig);
  const rotateX = useSpring(useTransform(scrollYProgress, [0, 0.25], [14, 0]), springConfig);
  const opacity = useSpring(useTransform(scrollYProgress, [0, 0.2], [0.35, 1]), springConfig);
  const rotateZ = useSpring(useTransform(scrollYProgress, [0, 0.25], [12, 0]), springConfig);
  const translateY = useSpring(useTransform(scrollYProgress, [0, 0.25], [-160, 40]), springConfig);

  // Row 1: Nilvia (3 cards)
  const nilviaRow: ParallaxProduct[] = [
    {
      title: 'Nilvia — Overview',
      subtitle: 'nilvialilmokayathaelalami.dz',
      link: 'https://nilvialilmokayathaelalami.dz/',
      thumbnail: '/projects/nilvia.png',
      objectPosition: 'object-top',
    },
    {
      title: 'Nilvia — Experience',
      subtitle: 'nilvialilmokayathaelalami.dz',
      link: 'https://nilvialilmokayathaelalami.dz/',
      thumbnail: '/projects/nilvia.png',
      objectPosition: 'object-center',
    },
    {
      title: 'Nilvia — Showcase',
      subtitle: 'nilvialilmokayathaelalami.dz',
      link: 'https://nilvialilmokayathaelalami.dz/',
      thumbnail: '/projects/nilvia.png',
      objectPosition: 'object-bottom',
    },
  ];

  // Row 2: Lakasbarts (3 cards)
  const lakasbartsRow: ParallaxProduct[] = [
    {
      title: 'Lakasbarts — Gallery',
      subtitle: 'lakasbarts.com',
      link: 'https://lakasbarts.com/index.html',
      thumbnail: '/projects/lakasbarts.png',
      objectPosition: 'object-top',
    },
    {
      title: 'Lakasbarts — Heritage',
      subtitle: 'lakasbarts.com',
      link: 'https://lakasbarts.com/index.html',
      thumbnail: '/projects/lakasbarts.png',
      objectPosition: 'object-center',
    },
    {
      title: 'Lakasbarts — Collection',
      subtitle: 'lakasbarts.com',
      link: 'https://lakasbarts.com/index.html',
      thumbnail: '/projects/lakasbarts.png',
      objectPosition: 'object-bottom',
    },
  ];

  // Row 3: Ambadhesifs (3 cards)
  const ambadhesifsRow: ParallaxProduct[] = [
    {
      title: 'Ambadhesifs — Industrial',
      subtitle: 'ambadhesifs.com',
      link: 'https://www.ambadhesifs.com/',
      thumbnail: '/projects/ambadhesifs-1.png',
      objectPosition: 'object-top',
    },
    {
      title: 'Ambadhesifs — Solutions',
      subtitle: 'ambadhesifs.com',
      link: 'https://www.ambadhesifs.com/',
      thumbnail: '/projects/ambadhesifs-2.png',
      objectPosition: 'object-center',
    },
    {
      title: 'Ambadhesifs — Catalog',
      subtitle: 'ambadhesifs.com',
      link: 'https://www.ambadhesifs.com/',
      thumbnail: '/projects/ambadhesifs-3.png',
      objectPosition: 'object-top',
    },
  ];

  return (
    <>
      {/* Trusted / Projects Marquee Strip */}
      <ScrollReveal variant="fade">
        <section aria-label={content.trustedLabel} className="pt-16 pb-12 sm:pt-20 sm:pb-16">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10">
            <p className="text-center text-xs font-medium tracking-wide text-muted-foreground">
              {content.trustedLabel}
            </p>
          </div>
          <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
            <div className={`flex w-max items-center ${marqueeAnim}`}>
              {[...CLIENT_MARKS, ...CLIENT_MARKS].map((brand, i) => (
                <div key={`${brand}-${i}`} className="flex items-center px-8 sm:px-12">
                  <span className="text-lg font-semibold tracking-tight text-foreground/45 whitespace-nowrap">
                    {brand}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Hero Parallax 3-Row Projects Showcase */}
      <section
        id="projects"
        ref={containerRef}
        aria-labelledby="projects-title"
        className="scroll-mt-24 relative flex flex-col overflow-hidden py-16 sm:py-24 antialiased [perspective:1000px] [transform-style:preserve-3d]"
      >
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 pb-12 sm:pb-16">
          <ScrollReveal>
            <div className="max-w-2xl">
              <h2
                id="projects-title"
                className="text-[clamp(2rem,4vw,3.5rem)] font-normal leading-[1.12] tracking-[-0.035em] text-balance text-foreground"
              >
                {content.projectsSection.heading}
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-pretty text-muted-foreground">
                {content.projectsSection.subheading}
              </p>
            </div>
          </ScrollReveal>
        </div>

        <motion.div
          style={{
            rotateX,
            rotateZ,
            translateY,
            opacity,
          }}
          className="space-y-10 sm:space-y-14"
        >
          {/* Row 1: Nilvia */}
          <motion.div className="flex flex-row-reverse justify-center gap-6 sm:gap-8 px-4">
            {nilviaRow.map((product, idx) => (
              <ProductCard key={`nilvia-${idx}`} product={product} translate={translateX} />
            ))}
          </motion.div>

          {/* Row 2: Lakasbarts */}
          <motion.div className="flex flex-row justify-center gap-6 sm:gap-8 px-4">
            {lakasbartsRow.map((product, idx) => (
              <ProductCard key={`lakasbarts-${idx}`} product={product} translate={translateXReverse} />
            ))}
          </motion.div>

          {/* Row 3: Ambadhesifs */}
          <motion.div className="flex flex-row-reverse justify-center gap-6 sm:gap-8 px-4">
            {ambadhesifsRow.map((product, idx) => (
              <ProductCard key={`ambadhesifs-${idx}`} product={product} translate={translateX} />
            ))}
          </motion.div>
        </motion.div>
      </section>
    </>
  );
}
