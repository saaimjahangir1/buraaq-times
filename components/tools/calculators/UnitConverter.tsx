"use client";

import { useState } from "react";
import { ArrowDownUp } from "lucide-react";
import Select from "@/components/Select";
import { Answer, Bench, Field, NumberInput, Waiting, num } from "./kit";

export interface Unit {
  id: string;
  label: string;
  /** Short name shown after numbers. */
  short: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

/** A unit that is a fixed multiple of the base unit. */
export const scale = (id: string, label: string, short: string, factor: number): Unit => ({
  id,
  label,
  short,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

export function show(n: number): string {
  if (n === 0) return "0";
  const a = Math.abs(n);
  if (a < 1e-6 || a >= 1e15) return n.toExponential(4).replace("e+", " × 10^").replace("e-", " × 10^-");
  // Big numbers in full (64 GB is 68,719,476,736 bytes, not 68,719,477,000).
  if (a >= 1e8) return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return n.toLocaleString("en-US", { maximumSignificantDigits: 8 });
}

export default function UnitConverter({
  units,
  from: initialFrom,
  to: initialTo,
  placeholder = "e.g. 10",
  extra,
  allowNegative = false,
  minBase,
  minMessage,
}: {
  units: Unit[];
  from: string;
  to: string;
  placeholder?: string;
  /** Optional controls shown under the units (e.g. 1000 vs 1024). */
  extra?: React.ReactNode;
  allowNegative?: boolean;
  /** Lowest possible value, in the base unit (e.g. absolute zero). */
  minBase?: number;
  minMessage?: string;
}) {
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);

  const f = units.find((u) => u.id === from) ?? units[0];
  const t = units.find((u) => u.id === to) ?? units[1];
  const v = num(value);
  const options = units.map((u) => ({ value: u.id, label: u.label }));

  let readout: React.ReactNode = <Waiting>Type a number to convert it.</Waiting>;
  if (v !== null) {
    if (v < 0 && !allowNegative) readout = <Waiting>This measurement can&apos;t be negative.</Waiting>;
    else if (minBase !== undefined && f.toBase(v) < minBase - 1e-9) readout = <Waiting>{minMessage}</Waiting>;
    else {
      const base = f.toBase(v);
      readout = (
        <>
          <Answer label={`${show(v)} ${f.short} is`} value={show(t.fromBase(base))} note={t.label} />
          <dl className="mt-6 divide-y divide-black/10 border-t border-black/10 text-sm dark:divide-white/10 dark:border-white/10">
            {units
              .filter((u) => u.id !== f.id && u.id !== t.id)
              .map((u) => (
                <div key={u.id} className="flex items-baseline justify-between gap-4 py-2">
                  <dt className="text-ink/60 dark:text-white/55">{u.label}</dt>
                  <dd className="text-right font-semibold tabular-nums text-ink dark:text-white">
                    {show(u.fromBase(base))} <span className="font-normal text-ink/50 dark:text-white/45">{u.short}</span>
                  </dd>
                </div>
              ))}
          </dl>
        </>
      );
    }
  }

  return (
    <Bench readout={readout}>
      <Field label="Value" htmlFor="uc-value">
        <NumberInput id="uc-value" value={value} onChange={setValue} placeholder={placeholder} />
      </Field>
      <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <Field label="From">
          <Select value={from} onChange={setFrom} options={options} className="[&>button]:py-3 [&>button]:text-base" />
        </Field>
        <button
          type="button"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          aria-label="Swap the units"
          title="Swap the units"
          className="focus-ring mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-black/10 text-ink/70 transition hover:border-signal hover:text-signal dark:border-white/15 dark:text-white/70 sm:mb-0 sm:rotate-90"
        >
          <ArrowDownUp size={18} />
        </button>
        <Field label="To">
          <Select value={to} onChange={setTo} options={options} className="[&>button]:py-3 [&>button]:text-base" />
        </Field>
      </div>
      {extra}
    </Bench>
  );
}
