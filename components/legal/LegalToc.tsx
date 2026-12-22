"use client";

import { useEffect, useState } from "react";

/** The contents list beside a legal page, marking the section being read. */
export default function LegalToc({ items }: { items: { id: string; number: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        const first = items.find((i) => seen.get(i.id));
        if (first) setActive(first.id);
      },
      // The strip of screen a reader's eyes are on: below the header, above the middle.
      { rootMargin: "-120px 0px -55% 0px" }
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);

  return (
    <ol className="space-y-0.5 text-[0.92rem]">
      {items.map((i) => {
        const on = i.id === active;
        return (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={on ? "location" : undefined}
              className={`focus-ring relative flex gap-3 rounded-lg py-1.5 pl-4 pr-2 leading-snug transition-colors ${
                on ? "font-semibold text-ink dark:text-white" : "text-ink/60 hover:text-ink dark:text-white/55 dark:hover:text-white"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-y-1.5 left-0 w-[3px] origin-center rounded-full bg-gold transition-transform duration-300 ${on ? "scale-y-100" : "scale-y-0"}`}
              />
              <span className={`w-5 shrink-0 tabular-nums ${on ? "text-signal" : ""}`}>{i.number}</span>
              {i.title}
            </a>
          </li>
        );
      })}
    </ol>
  );
}
