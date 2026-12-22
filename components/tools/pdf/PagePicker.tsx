"use client";

import { useRef } from "react";
import { Check } from "lucide-react";
import type { PdfDoc } from "@/lib/pdf/engine";
import { PagePicture } from "./kit";

/** Every page of a PDF as a picture to tap. Hold Shift to pick a run of pages. */
export default function PagePicker({ doc, picked, onChange }: { doc: PdfDoc; picked: Set<number>; onChange: (next: Set<number>) => void }) {
  const last = useRef<number | null>(null);
  const toggle = (n: number, run: boolean) => {
    const next = new Set(picked);
    const on = !picked.has(n);
    const from = run && last.current ? Math.min(last.current, n) : n;
    const to = run && last.current ? Math.max(last.current, n) : n;
    for (let i = from; i <= to; i++) on ? next.add(i) : next.delete(i);
    last.current = n;
    onChange(next);
  };
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 xl:grid-cols-5">
      {Array.from({ length: doc.numPages }, (_, i) => i + 1).map((n) => {
        const on = picked.has(n);
        return (
          <li key={n}>
            <button
              type="button"
              aria-pressed={on}
              aria-label={`Page ${n}`}
              onClick={(e) => toggle(n, e.shiftKey)}
              className={`focus-ring relative block w-full select-none rounded-2xl border-2 pb-2 transition-colors ${
                on ? "border-gold bg-gold/[0.12]" : "border-transparent bg-ink/[0.045] hover:border-ink/25 dark:bg-white/[0.05] dark:hover:border-white/30"
              }`}
            >
              <PagePicture doc={doc} page={n} />
              <span className={`text-sm font-semibold tabular-nums ${on ? "text-ink dark:text-white" : "text-ink/70 dark:text-white/65"}`}>{n}</span>
              {on ? (
                <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-ink" aria-hidden="true">
                  <Check size={14} strokeWidth={3} />
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
