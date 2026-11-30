"use client";

import { useState } from "react";
import { Answer, Bench, Field, Figures, NumberInput, Segmented, Waiting, fmt, num, rupees } from "./kit";

// Salaried individuals, tax year 2027 (1 July 2026 to 30 June 2027), as set
// by the Finance Act 2026. The 9% surcharge above Rs 10 million was removed
// in this budget. Update this table (and TAX_YEAR) when a new budget passes.
export const TAX_YEAR = "2026-27";
export const SALARY_SLABS: { from: number; to: number | null; fixed: number; rate: number }[] = [
  { from: 0, to: 600_000, fixed: 0, rate: 0 },
  { from: 600_000, to: 1_200_000, fixed: 0, rate: 0.01 },
  { from: 1_200_000, to: 2_200_000, fixed: 6_000, rate: 0.11 },
  { from: 2_200_000, to: 3_200_000, fixed: 116_000, rate: 0.2 },
  { from: 3_200_000, to: 4_100_000, fixed: 316_000, rate: 0.25 },
  { from: 4_100_000, to: 5_600_000, fixed: 541_000, rate: 0.29 },
  { from: 5_600_000, to: 7_000_000, fixed: 976_000, rate: 0.32 },
  { from: 7_000_000, to: null, fixed: 1_424_000, rate: 0.35 },
];

export function annualTax(income: number): { tax: number; slab: number } {
  for (let i = SALARY_SLABS.length - 1; i >= 0; i--) {
    const s = SALARY_SLABS[i];
    if (income > s.from) return { tax: s.fixed + (income - s.from) * s.rate, slab: i };
  }
  return { tax: 0, slab: 0 };
}

const short = (n: number) => (n >= 1_000_000 ? `${fmt(n / 1_000_000)}m` : `${fmt(n / 1000)}k`);

export default function SalaryCalculator() {
  const [period, setPeriod] = useState<"month" | "year">("month");
  const [amount, setAmount] = useState("");

  const a = num(amount);
  const annual = a === null ? null : period === "month" ? a * 12 : a;
  let readout: React.ReactNode = <Waiting>Enter your taxable salary to see your income tax and take-home pay.</Waiting>;
  let slab = -1;

  if (annual !== null) {
    if (annual < 0) readout = <Waiting>The salary can&apos;t be negative.</Waiting>;
    else {
      const r = annualTax(annual);
      slab = r.slab;
      const tax = Math.round(r.tax);
      readout = (
        <>
          <Answer label="Take-home pay each month" value={rupees(Math.round((annual - tax) / 12))} note={tax ? `After ${rupees(Math.round(tax / 12))} income tax a month` : "No income tax at this salary"} />
          <Figures
            rows={[
              ["Monthly salary", rupees(Math.round(annual / 12))],
              ["Monthly income tax", rupees(Math.round(tax / 12))],
              ["Yearly salary", rupees(annual)],
              ["Yearly income tax", rupees(tax)],
              ["Yearly take-home pay", rupees(annual - tax)],
              ["Share of salary paid as tax", `${fmt(annual ? (tax / annual) * 100 : 0)}%`],
            ]}
          />
        </>
      );
    }
  }

  return (
    <Bench readout={readout}>
      <div className="space-y-3">
        <Segmented
          label="Salary period"
          value={period}
          onChange={setPeriod}
          options={[
            { value: "month", label: "Monthly" },
            { value: "year", label: "Yearly" },
          ]}
        />
        <Field
          label={period === "month" ? "Monthly taxable salary" : "Yearly taxable salary"}
          htmlFor="sal-amount"
          hint="Your gross salary minus anything that isn't taxed, such as the employer's provident fund contribution."
        >
          <NumberInput id="sal-amount" value={amount} onChange={setAmount} prefix="Rs" placeholder={period === "month" ? "e.g. 150,000" : "e.g. 1,800,000"} />
        </Field>
      </div>

      <div>
        <p className="text-sm font-medium text-ink/80 dark:text-white/75">Tax rates for salaried people, {TAX_YEAR}</p>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-ink/55 dark:text-white/50">
              <th className="pb-2 font-medium">Yearly salary</th>
              <th className="pb-2 font-medium">Tax</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10 dark:divide-white/10">
            {SALARY_SLABS.map((s, i) => (
              <tr key={s.from} className={i === slab ? "font-semibold text-ink dark:text-white" : "text-ink/70 dark:text-white/65"}>
                <td className="py-2 pr-3 tabular-nums">
                  {i === slab ? <span className="mr-2 inline-block h-2 w-2 rounded-full bg-signal align-middle" aria-label="Your bracket" /> : null}
                  {s.to === null ? `Above Rs ${short(s.from)}` : s.from === 0 ? `Up to Rs ${short(s.to)}` : `Rs ${short(s.from)} to ${short(s.to)}`}
                </td>
                <td className="py-2 tabular-nums">
                  {s.rate === 0 ? "None" : s.fixed ? `Rs ${fmt(s.fixed)} + ${fmt(s.rate * 100)}% above ${short(s.from)}` : `${fmt(s.rate * 100)}% above ${short(s.from)}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs leading-relaxed text-ink/50 dark:text-white/45">
          Federal income tax only. Your actual deduction can differ because of tax credits (for example on donations or pension funds), Zakat or advance tax already paid. Check with your employer or a tax adviser before filing.
        </p>
      </div>
    </Bench>
  );
}
