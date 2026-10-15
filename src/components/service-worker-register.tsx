"use client";

import { useEffect } from "react";

import { STATIC_EXPORT, assetPath } from "@/lib/build-mode";

/**
 * Registers public/sw.js, which caches scripts and images for returning visitors.
 * Only on the static build, where the host's fixed ten-minute cache is the
 * problem it solves; it waits for the page to finish loading so it never competes
 * with it.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!STATIC_EXPORT || !("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register(assetPath("/sw.js")).catch(() => {
        /* a browser that refuses it just keeps the normal HTTP cache */
      });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return null;
}
