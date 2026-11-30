"use client";

import { useState } from "react";
import { Plus, RotateCcw, X } from "lucide-react";
import { Answer, Bench, Field, Figures, NumberInput, Waiting, fixed, fmt, num, smallBtn, useStoredState } from "./kit";

type Row = { id: number; gpa: string; credits: string };
const blank = (id: number): Row => ({ id, gpa: "", credits: "" });
const START: Row[] = [1, 2].map(blank);

export default function CgpaCalculator() {
  const [rows, setRows] = useStoredState<Row[]>("cgpa", START);
  const [target, setTarget] = useState("");
  const [nextCredits, setNextCredits] = useState("");

  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const add = () => setRows((rs) => [...rs, blank(Math.max(0, ...rs.map((r) => r.id)) + 1)]);
  const remove = (id: number) => setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.id !== id) : rs));

  let credits = 0;
  let quality = 0;
  let counted = 0;
  let bad = false;
  for (const r of rows) {
    const g = num(r.gpa);
    const c = num(r.credits);
    if (g === null || c === null || c <= 0) continue;
    if (g < 0 || g > 4) {
      bad = true;
      continue;
    }
    credits += c;
    quality += g * c;
    counted += 1;
  }
  const cgpa = counted ? quality / credits : null;

  // What GPA next semester would bring the CGPA up (or down) to the target?
  const t = num(target);
  const nc = num(nextCredits);
  let plan: string | null = null;
  if (cgpa !== null && t !== null && nc !== null && nc > 0) {
    const need = (t * (credits + nc) - quality) / nc;
    if (t < 0 || t > 4) plan = "The target must be between 0 and 4.";
    else if (need > 4) plan = `Out of reach in one semester: you'd need ${fixed(need)}, more than 4.00. Spread it over two or more semesters.`;
    else if (need <= 0) plan = "You're already above that target. Any passing GPA keeps you there.";
    else plan = `You need a GPA of at least ${fixed(need)} in those ${fmt(nc)} credit hours.`;
  }

  const readout = bad ? (
    <Waiting>Each semester&apos;s GPA must be between 0 and 4.</Waiting>
  ) : cgpa === null ? (
    <Waiting>Enter each semester&apos;s GPA and credit hours to see your CGPA.</Waiting>
  ) : (
    <>
      <Answer label="CGPA" value={fixed(cgpa)} note={`Across ${counted} ${counted === 1 ? "semester" : "semesters"}`} />
      <Figures rows={[["Total credit hours", fmt(credits)], ["Total quality points", fmt(quality)]]} />
      {plan ? (
        <div className="mt-6 rounded-2xl border border-signal/30 bg-signal/[0.07] p-4 text-sm leading-relaxed text-ink/80 dark:text-white/80">
          <p className="font-semibold text-ink dark:text-white">To reach {fixed(t ?? 0)}</p>
          <p className="mt-1">{plan}</p>
        </div>
      ) : null}
    </>
  );

  return (
    <Bench readout={readout}>
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-ink/80 dark:text-white/75">Your semesters</p>
          <button type="button" onClick={() => setRows(START)} className={smallBtn}>
            <RotateCcw size={14} aria-hidden="true" /> Clear all
          </button>
        </div>
        <div className="mt-3 grid grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,1fr)_2.5rem] gap-2 pb-2 text-xs font-medium text-ink/55 dark:text-white/50">
          <span />
          <span>GPA</span>
          <span>Credit hours</span>
          <span />
        </div>
        <ul className="space-y-2">
          {rows.map((r, i) => (
            <li key={r.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,1fr)_2.5rem] items-center gap-2">
              <span className="text-sm text-ink/60 dark:text-white/55">Sem {i + 1}</span>
              <NumberInput value={r.gpa} onChange={(v) => update(r.id, { gpa: v })} ariaLabel={`Semester ${i + 1} GPA`} placeholder="3.25" />
              <NumberInput value={r.credits} onChange={(v) => update(r.id, { credits: v })} ariaLabel={`Semester ${i + 1} credit hours`} placeholder="18" />
              <button
                type="button"
                onClick={() => remove(r.id)}
                disabled={rows.length === 1}
                aria-label={`Remove semester ${i + 1}`}
                className="focus-ring flex h-12 w-10 items-center justify-center rounded-xl text-ink/45 transition hover:bg-black/5 hover:text-ink disabled:opacity-30 dark:text-white/45 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={add} className={`${smallBtn} mt-4`}>
          <Plus size={14} aria-hidden="true" /> Add a semester
        </button>
      </div>

      <div className="border-t border-black/10 pt-5 dark:border-white/10">
        <p className="text-sm font-medium text-ink/80 dark:text-white/75">Planning ahead (optional)</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Field label="CGPA you're aiming for" htmlFor="cg-target">
            <NumberInput id="cg-target" value={target} onChange={setTarget} placeholder="3.50" />
          </Field>
          <Field label="Credit hours next semester" htmlFor="cg-next">
            <NumberInput id="cg-next" value={nextCredits} onChange={setNextCredits} placeholder="18" />
          </Field>
        </div>
      </div>
    </Bench>
  );
}
