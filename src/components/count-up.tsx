"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A number that counts up when it first comes into view.
 *
 * Three things this deliberately does not do:
 *
 * 1. It never renders an empty or wrong number to a crawler. The server renders
 *    the final value, and the animation only ever starts in an effect — so the
 *    HTML says "53 years" whether or not JavaScript runs, and the layout never
 *    shifts as digits are added.
 * 2. It does not animate off-screen. The stats sit below the fold on a phone; a
 *    counter that has already finished by the time you scroll to it is just a
 *    number, so it waits for the element to be visible.
 * 3. It does not animate at all under prefers-reduced-motion. Counting digits is
 *    exactly the kind of motion that setting exists to suppress.
 *
 * The easing decelerates: numbers that sprint and then ease into place read as
 * deliberate, where a linear count reads as a loading spinner.
 */
export function CountUp({
  value,
  suffix = "",
  durationMs = 1100,
  className,
}: {
  value: number;
  /** Rendered after the number, e.g. "+" in "94+". Never animated. */
  suffix?: string;
  durationMs?: number;
  className?: string;
}) {
  // Starts at the final value so server-rendered HTML and the first paint are
  // both correct; the effect rewinds it only when it is actually going to run.
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const hasRun = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || hasRun.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const start = () => {
      if (hasRun.current) return;
      hasRun.current = true;

      const from = value > 12 ? Math.max(0, Math.round(value * 0.6)) : 0;
      const began = performance.now();
      setDisplay(from);

      const tick = (now: number) => {
        const elapsed = now - began;
        const progress = Math.min(1, elapsed / durationMs);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(from + (value - from) * eased));
        if (progress < 1) requestAnimationFrame(tick);
        else setDisplay(value);
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [value, durationMs]);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}
