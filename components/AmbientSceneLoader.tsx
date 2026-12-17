"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// three.js is large (several hundred KB), so it's only downloaded when the 3D
// background will actually show: a wide screen, no "reduce motion", no data
// saver, and only once the page has finished loading and the browser is idle.
const AmbientScene = dynamic(() => import("./AmbientScene"), { ssr: false });

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };

export default function AmbientSceneLoader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const ok =
      window.matchMedia("(min-width: 1024px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!ok) return;
    let cancelled = false;
    const start = () => {
      const w = window as IdleWindow;
      const go = () => !cancelled && setShow(true);
      if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 4000 });
      else window.setTimeout(go, 1500);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
    };
  }, []);

  return show ? <AmbientScene /> : null;
}
