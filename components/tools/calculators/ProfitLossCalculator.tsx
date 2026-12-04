"use client";

import { useState } from "react";
import { Answer, Bench, Field, Figures, NumberInput, Waiting, fmt, num, rupees } from "./kit";

export default function ProfitLossCalculator() {
  const [cost, setCost] = useState("");
  const [sell, setSell] = useState("");
  const [qty, setQty] = useState("1");

  const c = num(cost);
  const s = num(sell);
  const q = num(qty) ?? 1;
  let readout: React.ReactNode = <Waiting>Enter what it cost you and what you sell it for.</Waiting>;

  if (c !== null && s !== null) {
    if (c <= 0 || s < 0 || q <= 0) readout = <Waiting>Cost and quantity must be more than zero.</Waiting>;
    else {
      const each = s - c;
      const total = each * q;
      const d = (n: number) => (Math.abs(n) % 1 ? 2 : 0);
      readout = (
        <>
          <Answer
            label={total > 0 ? "Profit" : total < 0 ? "Loss" : "No profit, no loss"}
            value={rupees(Math.abs(total), d(total))}
            tone={total > 0 ? "good" : total < 0 ? "bad" : undefined}
            note={q !== 1 ? `${rupees(Math.abs(each), d(each))} on each of ${fmt(q)} items` : undefined}
          />
          <Figures
            rows={[
              [total < 0 ? "Loss as % of cost" : "Markup (on cost)", `${fmt((Math.abs(each) / c) * 100)}%`],
              ["Margin (on selling price)", s > 0 ? `${fmt((each / s) * 100)}%` : "–"],
              ["Total cost", rupees(c * q, d(c * q))],
              ["Total sales", rupees(s * q, d(s * q))],
              ["Break-even price", rupees(c, d(c))],
            ]}
          />
          <p className="mt-6 text-xs leading-relaxed text-ink/50 dark:text-white/45">
            Markup compares the profit with what you paid; margin compares it with what the customer pays. A 25% markup is a 20% margin.
          </p>
        </>
      );
    }
  }

  return (
    <Bench readout={readout}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cost price (each)" htmlFor="pl-cost">
          <NumberInput id="pl-cost" value={cost} onChange={setCost} prefix="Rs" placeholder="e.g. 800" />
        </Field>
        <Field label="Selling price (each)" htmlFor="pl-sell">
          <NumberInput id="pl-sell" value={sell} onChange={setSell} prefix="Rs" placeholder="e.g. 1,000" />
        </Field>
      </div>
      <Field label="Quantity" htmlFor="pl-qty" hint="How many you bought and sold. Leave it at 1 for a single item.">
        <NumberInput id="pl-qty" value={qty} onChange={setQty} placeholder="1" />
      </Field>
    </Bench>
  );
}
