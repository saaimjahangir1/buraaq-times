"use client";

import { useState } from "react";
import { Answer, Bench, Field, Figures, NumberInput, Segmented, Waiting, fmt, num } from "./kit";

type Mode = "marks" | "of" | "change";

export default function PercentageCalculator() {
  const [mode, setMode] = useState<Mode>("marks");
  const [a, setA] = useState("");
  const [b, setB] = useState("");

  const x = num(a);
  const y = num(b);
  let readout: React.ReactNode = <Waiting>Fill in both numbers to see the answer.</Waiting>;

  if (x !== null && y !== null) {
    if (mode === "marks") {
      if (y === 0) readout = <Waiting>Total marks can&apos;t be zero.</Waiting>;
      else {
        const p = (x / y) * 100;
        readout = (
          <>
            <Answer label="Percentage" value={`${fmt(p)}%`} note={`${fmt(x)} out of ${fmt(y)}`} />
            <Figures
              rows={[
                ["Marks short of full", fmt(Math.max(0, y - x))],
                ["More marks for 80%", y * 0.8 - x > 0 ? fmt(Math.ceil(y * 0.8 - x)) : "Already there"],
                ["More marks for 60%", y * 0.6 - x > 0 ? fmt(Math.ceil(y * 0.6 - x)) : "Already there"],
              ]}
            />
          </>
        );
      }
    } else if (mode === "of") {
      const r = (x / 100) * y;
      readout = (
        <>
          <Answer label={`${fmt(x)}% of ${fmt(y)}`} value={fmt(r, 4)} />
          <Figures rows={[[`${fmt(y)} plus ${fmt(x)}%`, fmt(y + r, 4)], [`${fmt(y)} minus ${fmt(x)}%`, fmt(y - r, 4)]]} />
        </>
      );
    } else {
      if (x === 0) readout = <Waiting>The starting value can&apos;t be zero, because a change from zero has no percentage.</Waiting>;
      else {
        const diff = y - x;
        const p = (diff / Math.abs(x)) * 100;
        readout = (
          <>
            <Answer
              label={diff >= 0 ? "Increase" : "Decrease"}
              value={`${fmt(Math.abs(p))}%`}
              tone={diff > 0 ? "good" : diff < 0 ? "bad" : undefined}
              note={`From ${fmt(x)} to ${fmt(y)}`}
            />
            <Figures rows={[["Difference", fmt(diff, 4)], ["New value as a % of the old", `${fmt((y / x) * 100)}%`]]} />
          </>
        );
      }
    }
  }

  const labels: Record<Mode, [string, string, string?, string?]> = {
    marks: ["Marks obtained", "Total marks"],
    of: ["Percentage", "Of this number", "%"],
    change: ["From (old value)", "To (new value)"],
  };
  const [la, lb, sa, sb] = labels[mode];

  return (
    <Bench readout={readout}>
      <Segmented
        label="What do you want to work out?"
        value={mode}
        onChange={setMode}
        options={[
          { value: "marks", label: "Marks to percentage" },
          { value: "of", label: "Percent of a number" },
          { value: "change", label: "Increase or decrease" },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={la} htmlFor="pc-a">
          <NumberInput id="pc-a" value={a} onChange={setA} suffix={sa} placeholder={mode === "marks" ? "e.g. 845" : mode === "of" ? "e.g. 15" : "e.g. 40,000"} />
        </Field>
        <Field label={lb} htmlFor="pc-b">
          <NumberInput id="pc-b" value={b} onChange={setB} suffix={sb} placeholder={mode === "marks" ? "e.g. 1100" : mode === "of" ? "e.g. 2,500" : "e.g. 46,000"} />
        </Field>
      </div>
    </Bench>
  );
}
