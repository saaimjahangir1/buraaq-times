"use client";

// Shared pieces for the calculators and converters. Every calculator is a
// "bench": the inputs on the left and a readout on the right that updates
// as you type (no Calculate button). Everything runs in the browser.

import { useEffect, useId, useState } from "react";

/* ---- Numbers ------------------------------------------------------------ */

/** Parse what someone typed ("1,250.5", " 30 ") into a number, or null. */
export function num(v: string): number | null {
  const t = v.replace(/,/g, "").trim();
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function fmt(n: number, maxDigits = 2): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: maxDigits, minimumFractionDigits: 0 });
}

export function fixed(n: number, digits = 2): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

export function rupees(n: number, digits = 0): string {
  const sign = n < 0 ? "−" : "";
  return `${sign}Rs ${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })}`;
}

/** Keep a value in the browser so a refresh doesn't wipe a long list. */
export function useStoredState<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`bt-tools:${key}`);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      /* private mode or bad data: start fresh */
    }
    setLoaded(true);
  }, [key]);
  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(`bt-tools:${key}`, JSON.stringify(value));
    } catch {
      /* storage full or blocked: the tool still works */
    }
  }, [key, value, loaded]);
  return [value, setValue];
}

/* ---- Layout ------------------------------------------------------------- */

export function Bench({ children, readout }: { children: React.ReactNode; readout: React.ReactNode }) {
  return (
    <div className="glass-strong grid overflow-hidden rounded-[2rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
      <div className="space-y-5 p-5 sm:p-8">{children}</div>
      <div
        aria-live="polite"
        className="border-t border-black/10 bg-black/[0.025] p-5 dark:border-white/10 dark:bg-white/[0.03] sm:p-8 lg:border-l lg:border-t-0"
      >
        {readout}
      </div>
    </div>
  );
}

const inputBase =
  "w-full rounded-xl border border-black/10 bg-white/75 text-base text-ink outline-none transition placeholder:text-ink/35 focus:border-signal focus:ring-2 focus:ring-signal/25 dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:[color-scheme:dark] dark:placeholder:text-white/30";

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink/80 dark:text-white/75">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-xs text-ink/50 dark:text-white/45">{hint}</p> : null}
    </div>
  );
}

export function NumberInput({
  id,
  value,
  onChange,
  prefix,
  suffix,
  placeholder,
  ariaLabel,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  ariaLabel?: string;
}) {
  return (
    <div className="relative">
      {prefix ? (
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink/45 dark:text-white/40">{prefix}</span>
      ) : null}
      <input
        id={id}
        aria-label={ariaLabel}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,\-]/g, ""))}
        className={`${inputBase} py-3 ${prefix ? "pl-11" : "pl-3.5"} ${suffix ? "pr-14" : "pr-3.5"}`}
      />
      {suffix ? (
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-ink/45 dark:text-white/40">{suffix}</span>
      ) : null}
    </div>
  );
}

export function DateInput({ id, value, onChange }: { id?: string; value: string; onChange: (v: string) => void }) {
  return <input id={id} type="date" value={value} onChange={(e) => onChange(e.target.value)} className={`${inputBase} px-3.5 py-3`} />;
}

export function TextInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}) {
  return (
    <input
      type="text"
      aria-label={ariaLabel}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`${inputBase} px-3.5 py-3`}
    />
  );
}

/** A row of choices where exactly one is picked (modes, units of time…). */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-2xl border border-black/10 bg-black/[0.03] p-1 dark:border-white/10 dark:bg-white/[0.04]">
      {options.map((o) => (
        <label
          key={o.value}
          className={`cursor-pointer rounded-xl px-3.5 py-2 text-sm font-medium transition focus-within:ring-2 focus-within:ring-signal/40 ${
            value === o.value
              ? "bg-white text-ink shadow-sm dark:bg-white/15 dark:text-white"
              : "text-ink/60 hover:text-ink dark:text-white/55 dark:hover:text-white"
          }`}
        >
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
          {o.label}
        </label>
      ))}
    </div>
  );
}

/* ---- Readout ------------------------------------------------------------ */

/** The main answer: a large figure with what it means underneath. */
export function Answer({ label, value, note, tone }: { label: string; value: string; note?: string; tone?: "good" | "bad" }) {
  const color = tone === "good" ? "text-emerald-700 dark:text-emerald-400" : tone === "bad" ? "text-red-700 dark:text-red-400" : "text-ink dark:text-white";
  return (
    <div>
      <p className="text-sm text-ink/60 dark:text-white/55">{label}</p>
      <p className={`mt-1 break-words font-display text-[clamp(2.25rem,5vw,3.25rem)] font-extrabold leading-none tracking-[-0.03em] tabular-nums ${color}`}>{value}</p>
      {note ? <p className="mt-2 text-sm text-ink/60 dark:text-white/55">{note}</p> : null}
    </div>
  );
}

export function Figures({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-6 divide-y divide-black/10 border-t border-black/10 text-sm dark:divide-white/10 dark:border-white/10">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-ink/60 dark:text-white/55">{k}</dt>
          <dd className="text-right font-semibold tabular-nums text-ink dark:text-white">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Waiting({ children }: { children: React.ReactNode }) {
  return <p className="text-sm leading-relaxed text-ink/55 dark:text-white/50">{children}</p>;
}

export const smallBtn =
  "focus-ring inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3.5 py-2 text-sm font-medium text-ink/75 transition hover:border-black/25 hover:text-ink dark:border-white/15 dark:text-white/75 dark:hover:border-white/30 dark:hover:text-white";
