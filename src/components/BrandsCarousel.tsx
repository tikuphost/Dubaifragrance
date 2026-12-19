import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface BrandsCarouselProps {
  onSelectBrand: (slug: string) => void;
}

interface BrandSlide {
  id: string;
  slug: string;
  name: string;
  renderLogo: () => React.ReactNode;
}

const BRAND_SLIDES: BrandSlide[] = [
  {
    id: 'zimaya',
    slug: 'zimaya',
    name: 'Zimaya',
    renderLogo: () => (
      <div className="flex flex-col items-center justify-center h-24 select-none">
        <span className="font-sans text-2xl tracking-[0.04em] font-light lowercase leading-none">
          zimaya
        </span>
        <span className="text-[8px] tracking-[0.38em] uppercase mt-1.5 opacity-70">
          dubai
        </span>
      </div>
    ),
  },
  {
    id: 'rayhaan',
    slug: 'rayhaan',
    name: 'Rayhaan',
    renderLogo: () => (
      <div className="flex flex-col items-center justify-center h-24 select-none">
        <span className="font-serif text-2xl tracking-[0.16em] font-medium uppercase leading-none">
          RAYHAAN
        </span>
        <span className="text-[8px] tracking-[0.32em] uppercase mt-1.5 opacity-70">
          EAU DE PARFUM
        </span>
      </div>
    ),
  },
  {
    id: 'armaf',
    slug: 'armaf',
    name: 'Armaf',
    renderLogo: () => (
      <div className="flex items-center justify-center h-24 select-none">
        <svg viewBox="0 0 110 110" className="w-[84px] h-[84px]" aria-hidden="true">
          <circle cx="55" cy="55" r="49" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="55" cy="55" r="44" fill="none" stroke="currentColor" strokeWidth="3.2" strokeDasharray="4 3" />
          <circle cx="55" cy="55" r="39" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <text
            x="55"
            y="59"
            textAnchor="middle"
            fill="currentColor"
            fontSize="13.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
            letterSpacing="2.2"
            fontWeight="600"
          >
            ARMAF
          </text>
        </svg>
      </div>
    ),
  },
  {
    id: 'afnan',
    slug: 'afnan',
    name: 'Afnan Perfumes',
    renderLogo: () => (
      <div className="flex flex-col items-center justify-center h-24 select-none">
        <svg viewBox="0 0 64 52" className="w-11 h-9 mb-1" aria-hidden="true">
          <path
            d="M32 47 C22 36, 17 24, 24 14 C30 6, 44 5, 53 4 C49 17, 45 31, 32 47 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M32 42 C27 32, 27 21, 36 14 C40 18, 39 28, 32 42 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="34" cy="21" r="2.2" fill="currentColor" />
        </svg>
        <span className="font-serif text-xl tracking-[0.14em] font-medium leading-none">
          AFNAN
        </span>
        <span className="text-[7.5px] tracking-[0.34em] uppercase mt-1 opacity-75">
          PERFUMES
        </span>
      </div>
    ),
  },
  {
    id: 'lattafa',
    slug: 'lattafa',
    name: 'Lattafa',
    renderLogo: () => (
      <div className="flex flex-col items-center justify-center h-24 select-none">
        <svg viewBox="0 0 68 74" className="w-12 h-14" aria-hidden="true">
          <path
            d="M36 6 C26 20, 14 34, 15 51 C16 62, 26 68, 37 68 C50 68, 56 58, 55 46 C54 35, 45 27, 41 18 C39 14, 38 9, 36 6 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path
            d="M27 56 C27 42, 34 33, 39 24 C43 34, 48 42, 46 53 C44 60, 32 61, 27 56 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
          />
          <path d="M22 61 L48 61" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <span className="font-sans text-[10px] tracking-[0.22em] -mt-0.5 font-medium">
          Lattafa
        </span>
      </div>
    ),
  },
  {
    id: 'ahmed-al-maghribi',
    slug: 'ahmed-al-maghribi',
    name: 'Ahmed Al Maghribi',
    renderLogo: () => (
      <div className="flex flex-col items-center justify-center h-24 select-none">
        <svg viewBox="0 0 56 48" className="w-10 h-9 mb-1.5" aria-hidden="true">
          <path
            d="M12 6 H24 V20 H16 V12 H12 Z M32 6 H44 V20 H36 V12 H32 Z M12 26 H28 V34 H20 V42 H12 Z M32 26 H44 V42 H32 V34 H38 V30 H32 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="14" r="2.2" fill="currentColor" />
        </svg>
        <span className="font-serif text-base tracking-[0.26em] font-semibold leading-none">
          AHMED
        </span>
        <span className="text-[7px] tracking-[0.26em] uppercase mt-1 opacity-80">
          AL MAGHRIBI
        </span>
      </div>
    ),
  },
  {
    id: 'rasasi',
    slug: 'rasasi',
    name: 'Rasasi',
    renderLogo: () => (
      <div className="flex flex-col items-center justify-center h-24 select-none">
        <svg viewBox="0 0 88 46" className="w-20 h-11" aria-hidden="true">
          <ellipse cx="44" cy="23" rx="40" ry="19" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <ellipse cx="44" cy="23" rx="36" ry="15" fill="none" stroke="currentColor" strokeWidth="0.8" />
          <text
            x="44"
            y="27"
            textAnchor="middle"
            fill="currentColor"
            fontSize="14"
            fontFamily="Cormorant Garamond, Georgia, serif"
            letterSpacing="3"
            fontWeight="600"
          >
            RASASI
          </text>
        </svg>
        <span className="text-[7.5px] tracking-[0.35em] uppercase mt-1 opacity-70">
          DUBAI · 1979
        </span>
      </div>
    ),
  },
  {
    id: 'french-avenue',
    slug: 'french-avenue',
    name: 'French Avenue',
    renderLogo: () => (
      <div className="flex flex-col items-center justify-center h-24 select-none">
        <div className="w-8 h-8 border border-current flex items-center justify-center mb-1.5">
          <span className="font-serif text-sm font-semibold tracking-wider">FA</span>
        </div>
        <span className="font-serif text-sm tracking-[0.22em] font-semibold uppercase leading-none">
          FRENCH AVENUE
        </span>
      </div>
    ),
  },
  {
    id: 'swiss-arabian',
    slug: 'swiss-arabian',
    name: 'Swiss Arabian',
    renderLogo: () => (
      <div className="flex flex-col items-center justify-center h-24 select-none">
        <svg viewBox="0 0 40 30" className="w-8 h-6 mb-1.5" aria-hidden="true">
          <polygon points="20,2 34,15 20,28 6,15" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <polygon points="20,8 27,15 20,22 13,15" fill="currentColor" />
        </svg>
        <span className="font-serif text-sm tracking-[0.2em] font-semibold uppercase leading-none">
          SWISS ARABIAN
        </span>
      </div>
    ),
  },
];

export const BrandsCarousel: React.FC<BrandsCarouselProps> = ({ onSelectBrand }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [featuredSlug, setFeaturedSlug] = useState<string>('ahmed-al-maghribi');

  const scrollByStep = (direction: -1 | 1) => {
    if (!trackRef.current) return;
    const distance = Math.max(240, trackRef.current.clientWidth * 0.45);
    trackRef.current.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section
      id="our-brands"
      className="w-full bg-white border-y border-[#28201F]/8 py-10 sm:py-14 lg:py-16 scroll-mt-20"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-center text-[#28201F] mb-6 sm:mb-10">
          Our Brands
        </h2>

        <div className="relative">
          {/* Left Floating Circular Arrow */}
          <button
            type="button"
            aria-label="Previous brands"
            onClick={() => scrollByStep(-1)}
            className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white border border-[#28201F]/12 shadow-sm flex items-center justify-center text-[#28201F]/70 hover:text-[#4B111B] hover:border-[#4B111B]/40 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Edge Fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-9 sm:w-14 bg-gradient-to-r from-white to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-9 sm:w-14 bg-gradient-to-l from-white to-transparent z-10" />

          {/* Horizontal Logo Strip */}
          <div
            ref={trackRef}
            className="flex items-center gap-7 sm:gap-12 lg:gap-16 overflow-x-auto px-10 sm:px-20 py-2 sm:py-3 scroll-smooth snap-x snap-mandatory touch-scroll-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {BRAND_SLIDES.map((brand) => {
              const isHighlighted = featuredSlug === brand.slug;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onMouseEnter={() => setFeaturedSlug(brand.slug)}
                  onFocus={() => setFeaturedSlug(brand.slug)}
                  onClick={() => onSelectBrand(brand.slug)}
                  aria-label={`Shop ${brand.name}`}
                  className={`shrink-0 snap-center px-2 sm:px-3 py-1.5 sm:py-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B111B] rounded-lg scale-90 sm:scale-100 ${
                    isHighlighted
                      ? 'text-[#2B080D] opacity-100 sm:scale-[1.03]'
                      : 'text-[#8C837E] opacity-65 hover:text-[#2B080D] hover:opacity-100'
                  }`}
                >
                  {brand.renderLogo()}
                </button>
              );
            })}
          </div>

          {/* Right Floating Circular Arrow */}
          <button
            type="button"
            aria-label="Next brands"
            onClick={() => scrollByStep(1)}
            className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white border border-[#28201F]/12 shadow-sm flex items-center justify-center text-[#28201F]/70 hover:text-[#4B111B] hover:border-[#4B111B]/40 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
