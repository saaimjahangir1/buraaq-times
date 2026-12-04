"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";

type Theme = "light" | "dark";

const ThemeContext = createContext<{
  theme: Theme;
  /** Switch themes. Pass where the click happened to grow the new theme from there. */
  toggle: (origin?: { x: number; y: number }) => void;
}>({ theme: "light", toggle: () => {} });

export function useTheme() {
  return useContext(ThemeContext);
}

/** Runs in <head> before the page paints, so a dark-mode reader never sees a light flash. */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("buraaq-theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => unknown };

function apply(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    window.localStorage.setItem("buraaq-theme", theme);
  } catch {
    /* private mode */
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const toggle = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: Theme = theme === "light" ? "dark" : "light";
      const doc = document as ViewTransitionDoc;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!doc.startViewTransition || reduced) {
        apply(next);
        setTheme(next);
        return;
      }
      const root = document.documentElement;
      root.style.setProperty("--vt-x", `${origin?.x ?? window.innerWidth - 80}px`);
      root.style.setProperty("--vt-y", `${origin?.y ?? 40}px`);
      root.classList.add("theme-switching");
      const t = doc.startViewTransition(() => {
        flushSync(() => setTheme(next));
        apply(next);
      }) as { finished?: Promise<unknown> } | undefined;
      Promise.resolve(t?.finished).finally(() => root.classList.remove("theme-switching"));
    },
    [theme]
  );

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}
