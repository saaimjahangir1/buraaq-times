"use client";

import { useState } from "react";
import { Answer, Bench, Field, Figures, NumberInput, Segmented, Waiting, fmt, num, rupees } from "./kit";

export default function DiscountCalculator() {
  const [price, setPrice] = useState("");
  const [kind, setKind] = useState<"percent" | "amount">("percent");
  const [off, setOff] = useState("");
  const [extra, setExtra] = useState("");

  const p = num(price);
  const o = num(off);
  const e = num(extra) ?? 0;
  let readout: React.ReactNode = <Waiting>Enter the price and the discount to see what you&apos;ll pay.</Waiting>;

  if (p !== null && o !== null) {
    if (p <= 0) readout = <Waiting>The price must be more than zero.</Waiting>;
    else if (kind === "percent" && (o < 0 || o > 100)) readout = <Waiting>A discount is between 0% and 100%.</Waiting>;
    else if (kind === "amount" && (o < 0 || o > p)) readout = <Waiting>The discount can&apos;t be more than the price.</Waiting>;
    else if (e < 0 || e > 100) readout = <Waiting>The extra discount is between 0% and 100%.</Waiting>;
    else {
      const afterFirst = kind === "percent" ? p * (1 - o / 100) : p - o;
      const final = afterFirst * (1 - e / 100);
      const saved = p - final;
      readout = (
        <>
          <Answer label="You pay" value={rupees(final, final % 1 ? 2 : 0)} note={`You save ${rupees(saved, saved % 1 ? 2 : 0)}`} tone="good" />
          <Figures
            rows={[
              ["Original price", rupees(p, p % 1 ? 2 : 0)],
              ...(e > 0 ? ([["After the first discount", rupees(afterFirst, afterFirst % 1 ? 2 : 0)]] as [string, string][]) : []),
              ["Total discount", `${fmt((saved / p) * 100)}%`],
            ]}
          />
          {e > 0 ? (
            <p className="mt-6 text-xs leading-relaxed text-ink/50 dark:text-white/45">
              An extra discount applies to the already reduced price, so {fmt(kind === "percent" ? o : (o / p) * 100)}% plus {fmt(e)}% is {fmt((saved / p) * 100)}% off in total, not {fmt((kind === "percent" ? o : (o / p) * 100) + e)}%.
            </p>
          ) : null}
        </>
      );
    }
  }

  return (
    <Bench readout={readout}>
      <Field label="Original price" htmlFor="dc-price">
        <NumberInput id="dc-price" value={price} onChange={setPrice} prefix="Rs" placeholder="e.g. 4,999" />
      </Field>
      <div className="space-y-3">
        <Segmented
          label="Discount given as"
          value={kind}
          onChange={setKind}
          options={[
            { value: "percent", label: "Percent off" },
            { value: "amount", label: "Rupees off" },
          ]}
        />
        <Field label={kind === "percent" ? "Discount" : "Discount amount"} htmlFor="dc-off">
          <NumberInput id="dc-off" value={off} onChange={setOff} suffix={kind === "percent" ? "%" : undefined} prefix={kind === "amount" ? "Rs" : undefined} placeholder={kind === "percent" ? "e.g. 30" : "e.g. 1,000"} />
        </Field>
      </div>
      <Field label="Extra discount (optional)" htmlFor="dc-extra" hint="For offers like “extra 10% off sale prices” or a card discount at the till.">
        <NumberInput id="dc-extra" value={extra} onChange={setExtra} suffix="%" placeholder="e.g. 10" />
      </Field>
    </Bench>
  );
}
