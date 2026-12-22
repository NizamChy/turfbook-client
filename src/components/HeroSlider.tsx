"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Photos from Unsplash (Unsplash License), stored in public/img/hero.
const SLIDES = [
  { src: "/img/hero/hero-1.jpg", tag: "Football", caption: "Five-a-side under the floodlights" },
  { src: "/img/hero/hero-2.jpg", tag: "Football", caption: "Full-size pitches for match day" },
  { src: "/img/hero/hero-3.jpg", tag: "Badminton", caption: "Indoor courts, open late" },
  { src: "/img/hero/hero-4.jpg", tag: "Futsal", caption: "Futsal courts for quick games" },
];
const DELAY = 5000;

// Full-width background slider. The heading and search box sit on top of it,
// so the page stays usable while the photos change. It pauses on hover or
// keyboard focus and doesn't auto-play for people who prefer reduced motion.
export default function HeroSlider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((step: number) => setIndex((i) => (i + step + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => go(1), DELAY);
    return () => clearInterval(timer);
  }, [paused, go]);

  const slide = SLIDES[index];

  return (
    <section
      className="relative isolate overflow-hidden bg-ink text-white"
      aria-roledescription="carousel"
      aria-label="Featured turfs"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {SLIDES.map((s, i) => (
        <Image
          key={s.src}
          src={s.src}
          alt=""
          fill
          sizes="100vw"
          priority={i === 0}
          className={`-z-20 object-cover transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/55 to-black/20" />

      {children}

      <div className="absolute bottom-5 left-0 right-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4">
          <p className="hidden text-sm text-white/80 sm:block" aria-live="polite">
            <span className="mr-2 rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
              {slide.tag}
            </span>
            {slide.caption}
          </p>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex gap-1.5">
              {SLIDES.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show slide ${i + 1}`}
                  aria-current={i === index}
                  className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-white/45 hover:bg-white/70"}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="rounded-full border border-white/30 bg-black/20 p-1.5 hover:bg-white/15"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              className="rounded-full border border-white/30 bg-black/20 p-1.5 hover:bg-white/15"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
