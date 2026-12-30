'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { useLanguage } from '@/lib/i18n/LanguageContext';

const AUTO_ADVANCE_MS = 5500;
const SWIPE_THRESHOLD_PX = 40;

interface HeroSlide {
  src: string;
  caption: string;
  alt: string;
}

export function HeroSplit() {
  const { dir, t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const slides: readonly HeroSlide[] = useMemo(
    () => [
      {
        src: '/images/hero/slide-1.webp',
        caption: t.home.heroSlide1Caption,
        alt: t.home.heroSlide1Alt,
      },
      {
        src: '/images/hero/slide-2.webp',
        caption: t.home.heroSlide2Caption,
        alt: t.home.heroSlide2Alt,
      },
      {
        src: '/images/hero/slide-3.webp',
        caption: t.home.heroSlide3Caption,
        alt: t.home.heroSlide3Alt,
      },
    ],
    [
      t.home.heroSlide1Alt,
      t.home.heroSlide1Caption,
      t.home.heroSlide2Alt,
      t.home.heroSlide2Caption,
      t.home.heroSlide3Alt,
      t.home.heroSlide3Caption,
    ],
  );

  const totalSlides = slides.length;

  const goToNext = useCallback(() => {
    setActiveIndex((current) => (current + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    setActiveIndex((current) => (current - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener('change', syncPreference);
    return () => {
      mediaQuery.removeEventListener('change', syncPreference);
    };
  }, []);

  useEffect(() => {
    if (isPaused || isFocused || prefersReducedMotion) {
      return;
    }
    const timer = window.setInterval(goToNext, AUTO_ADVANCE_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPaused, isFocused, prefersReducedMotion, goToNext]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (dir === 'rtl') {
        goToPrev();
      } else {
        goToNext();
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (dir === 'rtl') {
        goToNext();
      } else {
        goToPrev();
      }
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (touch) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) {
      return;
    }
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }
    const swipedTowardNext = dir === 'rtl' ? deltaX > 0 : deltaX < 0;
    if (swipedTowardNext) {
      goToNext();
    } else {
      goToPrev();
    }
  };

  const activeSlide = slides[activeIndex] ?? slides[0];
  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(totalSlides).padStart(2, '0');

  return (
    <section className="border-b border-mz-taupe bg-mz-beige">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative mx-auto grid min-h-[100svh] max-w-[1440px] grid-cols-1 overflow-hidden lg:h-[100svh] lg:min-h-[573px] lg:max-h-[753px] lg:grid-cols-[44fr_56fr]"
      >
        {/* Foreground text column (transparent over full-bleed slides on mobile; solid #E9DFD0 on desktop) */}
        <div className="relative z-20 flex flex-col justify-center bg-transparent px-6 pt-[92px] pb-14 text-start sm:px-8 lg:bg-[#E9DFD0] lg:px-12 lg:pt-[88px] lg:pb-8 xl:px-16 xl:pt-[88px] xl:pb-10">
          <p className="text-[11px] font-medium tracking-[0.2em] text-mz-bronze uppercase">
            {t.home.heroEyebrow}
          </p>
          <h1 className="mt-2.5 font-display text-3xl font-medium leading-[1.08] text-mz-navy sm:text-4xl lg:mt-3 lg:text-[2.6rem] xl:text-[3.15rem]">
            {t.home.heroHeading}
          </h1>
          <p className="mt-2.5 font-display text-lg font-normal text-mz-charcoal/90 sm:text-xl lg:mt-3 xl:text-2xl">
            {t.home.heroSupporting}
          </p>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-mz-charcoal/80 lg:mt-3.5 xl:text-[15px]">
            {t.home.heroDescription}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 lg:mt-6">
            <ButtonLink href="/collections" variant="primary" size="md">
              {t.home.heroPrimaryCta}
            </ButtonLink>
            <ButtonLink
              href="/quote"
              variant="secondary"
              size="md"
              className="!bg-[#F8F6F1]/75 backdrop-blur-xs hover:!bg-mz-navy lg:!bg-transparent lg:hover:!bg-mz-navy"
            >
              {t.home.heroSecondaryCta}
            </ButtonLink>
          </div>
          <p className="mt-5 hidden text-[11px] font-medium tracking-[0.16em] text-mz-charcoal/65 uppercase lg:mt-6 lg:block">
            {t.home.heroMicrocopy}
          </p>
        </div>

        {/* Full-bleed background carousel on mobile (< lg); right/start-opposite split column on desktop (lg+) */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={t.home.heroCarouselLabel}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsFocused(false);
            }
          }}
          className="absolute inset-0 z-0 overflow-hidden bg-mz-ivory focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-mz-navy lg:relative lg:inset-auto lg:h-full lg:min-h-0 lg:border-s lg:border-mz-taupe/70"
        >
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <div
                key={slide.src}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                  isActive ? 'z-[2] opacity-100' : 'z-[1] opacity-0 pointer-events-none'
                }`}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="object-cover"
                />
              </div>
            );
          })}

          {/* Mobile-only translucent Warm Beige wash for sharp WCAG-AA contrast across all 3 slides */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#E9DFD0]/92 via-[#E9DFD0]/75 to-[#E9DFD0]/25 lg:hidden"
          />

          {/* Top-only subtle Soft Ivory scrim so transparent header links stay readable across all 3 slides */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#F8F6F1]/75 via-[#F8F6F1]/35 to-transparent"
          />

          {/* Desktop-only architectural caption tag + bottom controls */}
          <div className="absolute inset-x-0 bottom-0 z-20 hidden flex-col items-start gap-3 bg-gradient-to-t from-mz-navy/45 via-mz-navy/15 to-transparent px-4 pt-12 pb-4 sm:px-6 sm:pb-6 lg:flex">
            {activeSlide ? (
              <p
                data-testid="hero-slide-caption"
                className="border border-mz-taupe/80 bg-mz-ivory/90 px-3.5 py-1.5 text-start text-[11px] font-medium tracking-[0.14em] text-mz-navy uppercase backdrop-blur-xs"
              >
                {activeSlide.caption}
              </p>
            ) : null}

            <div className="flex w-full items-center justify-between gap-4 border border-mz-taupe/80 bg-mz-ivory/90 px-3.5 py-2 backdrop-blur-xs">
              <div className="flex items-center gap-3">
                <span
                  data-testid="hero-slide-counter"
                  className="mz-ltr-inline text-xs font-medium tracking-[0.14em] text-mz-navy"
                  aria-label={`${t.home.heroSlideCounterLabel} ${activeIndex + 1} / ${totalSlides}`}
                >
                  {formattedCurrent} / {formattedTotal}
                </span>

                <div
                  className="flex items-center gap-2"
                  role="tablist"
                  aria-label={t.home.heroCarouselLabel}
                >
                  {slides.map((slide, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={slide.src}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-current={isActive ? 'true' : undefined}
                        aria-label={`${t.home.heroGoToSlide} ${index + 1}: ${slide.caption}`}
                        onClick={() => setActiveIndex(index)}
                        className="group flex h-6 items-center px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mz-navy"
                      >
                        <span
                          className={`block h-[2px] transition-all duration-300 motion-reduce:transition-none ${
                            isActive
                              ? 'w-7 bg-mz-bronze'
                              : 'w-4 bg-mz-taupe group-hover:bg-mz-bronze/70'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goToPrev}
                  aria-label={t.home.heroPrevSlide}
                  className="inline-flex h-8 w-8 items-center justify-center border border-mz-taupe bg-mz-white/90 text-mz-navy transition-colors duration-150 hover:border-mz-bronze hover:bg-mz-beige/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mz-navy"
                >
                  <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goToNext}
                  aria-label={t.home.heroNextSlide}
                  className="inline-flex h-8 w-8 items-center justify-center border border-mz-taupe bg-mz-white/90 text-mz-navy transition-colors duration-150 hover:border-mz-bronze hover:bg-mz-beige/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mz-navy"
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
