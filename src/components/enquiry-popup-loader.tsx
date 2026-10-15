"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

/**
 * Loads the enquiry popup after the page is up.
 *
 * The popup is never needed for the first paint — it opens after ten seconds at
 * the earliest — so its code stays out of the scripts the page must download and
 * run before it is usable. It is fetched once the browser is idle.
 */
const EnquiryPopup = dynamic(
  () => import("@/components/enquiry-popup").then((m) => m.EnquiryPopup),
  { ssr: false },
);

export function EnquiryPopupLoader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const start = () => setReady(true);
    // Safari has no requestIdleCallback; a short timer stands in for it.
    const idle = (window as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    if (idle) {
      const id = idle(start, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 2000);
    return () => window.clearTimeout(id);
  }, []);

  return ready ? <EnquiryPopup /> : null;
}
