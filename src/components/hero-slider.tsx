"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/components/ui";
import { boxProps } from "@/lib/images";

/**
 * The home page hero's image slider.
 *
 * Four photographs cross-fade behind the headline, and a row of labelled buttons
 * lets a visitor pick one. The slides and the buttons are two components that share
 * one piece of state, so they can sit in different parts of the hero: the pictures
 * fill the section behind the text, the buttons sit with the calls to action.
 *
 * Behaviour:
 *  - Advances every 6 seconds, and stops while the pointer or keyboard focus is
 *    in the hero, so a visitor reading the text is not interrupted.
 *  - Does not advance at all for visitors who ask for reduced motion.
 *  - The first slide is in the page's HTML and loads with priority, so the hero
 *    paints at full size straight away. The others load as the page settles.
 *  - Slide pictures are decorative (the headline says what the page is); each
 *    button is a real button with a text label and a pressed state.
 */

type Slide = { label: string; src: string; thumb: string; alt: string; width: number; height: number };

type SliderState = {
  slides: Slide[];
  index: number;
  /** False until the page has loaded and settled: only the first slide's picture exists before that. */
  armed: boolean;
  go: (i: number) => void;
  setPaused: (paused: boolean) => void;
};

const SliderContext = createContext<SliderState | null>(null);

const INTERVAL_MS = 6000;

export function HeroSlider({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true); // assume reduced until the media query says otherwise
  const [armed, setArmed] = useState(false);

  // The other three pictures (about 200 KB) are not requested until the page has
  // finished loading and a moment has passed, so they never compete with the first
  // picture, the text and the scripts that decide how fast the page feels.
  useEffect(() => {
    const arm = () => window.setTimeout(() => setArmed(true), 1200);
    if (document.readyState === "complete") {
      const t = arm();
      return () => window.clearTimeout(t);
    }
    let t: number | undefined;
    const onLoad = () => {
      t = arm();
    };
    window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.removeEventListener("load", onLoad);
      if (t) window.clearTimeout(t);
    };
  }, []);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!armed || paused || reduced || slides.length < 2) return;
    timer.current = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [armed, paused, reduced, slides.length, index]);

  // A visitor who picks a slide before the pictures are armed gets them straight away.
  const go = useCallback((i: number) => {
    setArmed(true);
    setIndex(i);
  }, []);

  return (
    <SliderContext.Provider value={{ slides, index, armed, go, setPaused }}>
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {children}
      </div>
    </SliderContext.Provider>
  );
}

function useSlider() {
  const ctx = useContext(SliderContext);
  if (!ctx) throw new Error("HeroSlides and HeroSlideTabs must be used inside <HeroSlider>");
  return ctx;
}

/** The pictures, filling the nearest positioned ancestor. Decorative. */
export function HeroSlides() {
  const { slides, index, armed } = useSlider();
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {slides.map((slide, i) => (
        <div
          key={slide.src}
          className={cx(
            "absolute inset-0 transition-opacity duration-1000 ease-in-out",
            i === index ? "opacity-100" : "opacity-0",
          )}
        >
          {(i === 0 || armed) && (
            <Image
              src={slide.src}
              alt={slide.alt}
              {...boxProps(slide.src)}
              sizes="100vw"
              priority={i === 0}
              fetchPriority={i === 0 ? "high" : "auto"}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          )}
        </div>
      ))}
    </div>
  );
}

/** The labelled buttons, one per slide, with a progress line on the current one. */
export function HeroSlideTabs({ className }: { className?: string }) {
  const { slides, index, go } = useSlider();
  return (
    <div className={className}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-steel-300">
        Forms we supply <span className="ml-1 font-normal normal-case tracking-normal text-steel-300">· Illustrative images</span>
      </p>
      <ul className="flex flex-wrap gap-2">
        {slides.map((slide, i) => (
          <li key={slide.src}>
            <button
              type="button"
              onClick={() => go(i)}
              aria-pressed={i === index}
              className={cx(
                "relative overflow-hidden rounded-full border px-4 py-1.5 text-sm font-medium backdrop-blur-sm transition-colors",
                i === index
                  ? "border-white/60 bg-white/15 text-white"
                  : "border-white/20 bg-white/5 text-steel-200 hover:border-white/40 hover:text-white",
              )}
            >
              {slide.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
