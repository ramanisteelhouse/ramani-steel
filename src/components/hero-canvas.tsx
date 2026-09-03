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
 * The scene mounts on a short timer after hydration rather than immediately, so
 * three.js does not compete with the LCP text. On narrow viewports it is skipped
 * altogether: the canvas would sit behind the headline while still costing a
 * mobile connection ~600KB, and the gradient underneath is the design there.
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

    const handle = window.setTimeout(() => setShow(true), 300);
    return () => window.clearTimeout(handle);
  }, []);

  if (!show) return null;

  return (
    <div className="pointer-events-none absolute inset-0 opacity-90">
      <HeroScene />
    </div>
  );
}
