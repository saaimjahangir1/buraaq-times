"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

/**
 * Custom styled dropdown replacing native <select>, since browsers render
 * the OPEN option list using OS/system styling that ignores site CSS
 * entirely — this is the same fix applied to the CMS a while back, now
 * shared so the public site's Search filters get it too.
 */
export default function Select({
  value,
  onChange,
  options,
  placeholder = "Select...",
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  // The list is as wide as its longest option; near the right edge of the
  // screen it lines up with the right side of the field instead.
  const [alignRight, setAlignRight] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !ref.current || !listRef.current) return;
    const field = ref.current.getBoundingClientRect();
    setAlignRight(field.left + listRef.current.offsetWidth > window.innerWidth - 12);
  }, [open]);

  // When the list opens inside a scrolling panel, bring it into view.
  useEffect(() => {
    if (open) listRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onClick);
    return () => document.removeEventListener("pointerdown", onClick);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="focus-ring flex w-full items-center justify-between rounded-xl border border-black/10 bg-white/70 px-3 py-2.5 text-sm text-ink outline-none transition hover:border-black/20 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-white/20"
      >
        <span className={`truncate ${selected ? "text-ink dark:text-white" : "text-ink/40 dark:text-white/40"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={15} className={`shrink-0 text-ink/40 transition-transform dark:text-white/40 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          ref={listRef}
          data-lenis-prevent
          role="listbox"
          className={`select-menu absolute top-full z-50 mt-1.5 max-h-72 w-max min-w-full max-w-[min(20rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain p-1 ${alignRight ? "right-0 origin-top-right" : "left-0 origin-top-left"}`}
        >
          {options.length === 0 && (
            <p className="px-3 py-2 text-sm text-ink/40 dark:text-white/40">No options available.</p>
          )}
          {options.map((opt) => (
            <button
              key={opt.value || "__empty__"}
              type="button"
              role="option"
              aria-selected={opt.value === value}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between gap-6 whitespace-nowrap rounded-[0.6rem] px-3 py-2 text-left text-sm transition-colors hover:bg-black/[0.05] focus-visible:bg-black/[0.05] focus-visible:outline-none dark:hover:bg-white/[0.07] dark:focus-visible:bg-white/[0.07] ${
                opt.value === value ? "font-medium text-signal" : "text-ink/80 dark:text-white/80"
              }`}
            >
              {opt.label}
              <Check size={14} className={`shrink-0 ${opt.value === value ? "" : "invisible"}`} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
