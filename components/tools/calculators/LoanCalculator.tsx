"use client";

import { useState } from "react";
import { Answer, Bench, Field, Figures, NumberInput, Segmented, Waiting, fmt, num, rupees } from "./kit";

/** Equal monthly installment for a reducing-balance loan. */
export function installment(principal: number, yearlyRatePct: number, months: number): number {
  const r = yearlyRatePct / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
}

export default function LoanCalculator() {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [term, setTerm] = useState("");
  const [unit, setUnit] = useState<"years" | "months">("years");
  const [showAll, setShowAll] = useState(false);

  const P = num(amount);
  const R = num(rate);
  const T = num(term);
  const months = T === null ? null : Math.round(unit === "years" ? T * 12 : T);
  let readout: React.ReactNode = <Waiting>Enter the loan amount, interest rate and time to repay.</Waiting>;
  let schedule: { year: number; principal: number; interest: number; balance: number }[] = [];

  if (P !== null && R !== null && months !== null) {
    if (P <= 0 || R < 0 || months <= 0) readout = <Waiting>The amount and time must be more than zero, and the rate can&apos;t be negative.</Waiting>;
    else if (R > 100 || months > 600) readout = <Waiting>Check the rate (yearly, in %) and the time (up to 50 years).</Waiting>;
    else {
      const emi = installment(P, R, months);
      const total = emi * months;
      const r = R / 100 / 12;
      let bal = P;
      const byYear = new Map<number, { principal: number; interest: number; balance: number }>();
      for (let m = 1; m <= months; m++) {
        const interest = bal * r;
        const principal = Math.min(bal, emi - interest);
        bal = Math.max(0, bal - principal);
        const y = Math.ceil(m / 12);
        const row = byYear.get(y) ?? { principal: 0, interest: 0, balance: 0 };
        row.principal += principal;
        row.interest += interest;
        row.balance = bal;
        byYear.set(y, row);
      }
      schedule = [...byYear.entries()].map(([year, v]) => ({ year, ...v }));
      readout = (
        <>
          <Answer label="Monthly installment" value={rupees(Math.round(emi))} note={`For ${fmt(months)} months`} />
          <Figures
            rows={[
              ["Loan amount", rupees(P)],
              ["Total interest", rupees(Math.round(total - P))],
              ["Total you repay", rupees(Math.round(total))],
              ["Interest as % of the loan", `${fmt(((total - P) / P) * 100)}%`],
            ]}
          />
          <p className="mt-6 text-xs leading-relaxed text-ink/50 dark:text-white/45">
            Assumes a fixed yearly rate on the reducing balance, which is how most bank and car loans work. Processing fees, insurance and rate changes (for loans linked to KIBOR) aren&apos;t included.
          </p>
        </>
      );
    }
  }

  const visible = showAll ? schedule : schedule.slice(0, 5);

  return (
    <div className="space-y-6">
      <Bench readout={readout}>
        <Field label="Loan amount" htmlFor="ln-amount">
          <NumberInput id="ln-amount" value={amount} onChange={setAmount} prefix="Rs" placeholder="e.g. 2,500,000" />
        </Field>
        <Field label="Interest rate per year" htmlFor="ln-rate" hint="Use 0 for an interest-free loan.">
          <NumberInput id="ln-rate" value={rate} onChange={setRate} suffix="%" placeholder="e.g. 14.5" />
        </Field>
        <div className="space-y-3">
          <Segmented
            label="Repay over"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "years", label: "Years" },
              { value: "months", label: "Months" },
            ]}
          />
          <Field label={unit === "years" ? "Number of years" : "Number of months"} htmlFor="ln-term">
            <NumberInput id="ln-term" value={term} onChange={setTerm} suffix={unit === "years" ? "years" : "months"} placeholder={unit === "years" ? "e.g. 5" : "e.g. 36"} />
          </Field>
        </div>
      </Bench>

      {schedule.length ? (
        <section>
          <h2 className="font-display text-lg font-bold text-ink dark:text-white">Year by year</h2>
          <div className="mt-3 overflow-x-auto overscroll-x-contain">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-black/10 text-left text-xs text-ink/55 dark:border-white/10 dark:text-white/50">
                  <th className="py-2 pr-3 font-medium">Year</th>
                  <th className="py-2 pr-3 text-right font-medium">Paid off</th>
                  <th className="py-2 pr-3 text-right font-medium">Interest</th>
                  <th className="py-2 text-right font-medium">Still owed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 tabular-nums dark:divide-white/10">
                {visible.map((r) => (
                  <tr key={r.year} className="text-ink/80 dark:text-white/75">
                    <td className="py-2 pr-3">{r.year}</td>
                    <td className="py-2 pr-3 text-right">{rupees(Math.round(r.principal))}</td>
                    <td className="py-2 pr-3 text-right">{rupees(Math.round(r.interest))}</td>
                    <td className="py-2 text-right">{rupees(Math.round(r.balance))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {schedule.length > 5 ? (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="focus-ring mt-3 rounded text-sm font-semibold text-signal hover:underline">
              {showAll ? "Show the first 5 years" : `Show all ${schedule.length} years`}
            </button>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
