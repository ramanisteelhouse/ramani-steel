"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

/**
 * Loader boundary for the 3D scene.
 *
 * A client component purely because `ssr: false` is not allowed in a server
 * component. Keeping it separate means the hero itself stays server-rendered, so
 * the <h1> and CTAs never wait on WebGL.
 *
 * The scene is ~250 KB of script, so it waits: until the page has loaded, then until
 * the browser is idle, and never on a narrow screen, a slow or data-saving
 * connection, or for a visitor who prefers reduced motion. The headline, photos
 * and links are all usable before it arrives, and the gradient underneath is the
 * design where it does not.
 */
const HeroScene = dynamic(() => import("@/components/hero-scene"), {
  ssr: false,
  loading: () => null,
});

/** Below this width the scene is not worth its bytes. Matches Tailwind's `md`. */
const MIN_WIDTH = 768;

export function HeroCanvas() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (window.innerWidth < MIN_WIDTH) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "")) return;

    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      const idle = (window as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
        .requestIdleCallback;
      if (idle) idle(() => !cancelled && setShow(true), { timeout: 4000 });
      else setShow(true);
    };
    // After the load event, plus a beat for the page to settle.
    const handle = window.setTimeout(
      () => (document.readyState === "complete" ? start() : window.addEventListener("load", start, { once: true })),
      1200,
    );
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
      window.removeEventListener("load", start);
    };
  }, []);

  if (!show) return null;

  return (
    <div className="pointer-events-none absolute inset-0 opacity-90">
      <HeroScene />
    </div>
  );
}
