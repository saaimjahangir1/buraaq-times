"use client";

import { Plus, RotateCcw, X } from "lucide-react";
import Select from "@/components/Select";
import { Answer, Bench, Figures, NumberInput, Segmented, TextInput, Waiting, fixed, fmt, num, smallBtn, useStoredState } from "./kit";

// The 4.00 scale most Pakistani universities follow (HEC). Some use a
// slightly different table, so people can also type the points from
// their transcript.
export const GRADE_POINTS: { grade: string; points: number }[] = [
  { grade: "A", points: 4.0 },
  { grade: "A-", points: 3.67 },
  { grade: "B+", points: 3.33 },
  { grade: "B", points: 3.0 },
  { grade: "B-", points: 2.67 },
  { grade: "C+", points: 2.33 },
  { grade: "C", points: 2.0 },
  { grade: "C-", points: 1.67 },
  { grade: "D+", points: 1.33 },
  { grade: "D", points: 1.0 },
  { grade: "F", points: 0 },
];

type Row = { id: number; name: string; credits: string; grade: string; points: string };
type State = { mode: "grades" | "points"; rows: Row[] };

const blank = (id: number): Row => ({ id, name: "", credits: "3", grade: "", points: "" });
const START: State = { mode: "grades", rows: [1, 2, 3, 4, 5].map(blank) };

export default function GpaCalculator() {
  const [state, setState] = useStoredState<State>("gpa", START);
  const { mode, rows } = state;

  const update = (id: number, patch: Partial<Row>) =>
    setState((s) => ({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  const add = () => setState((s) => ({ ...s, rows: [...s.rows, blank(Math.max(0, ...s.rows.map((r) => r.id)) + 1)] }));
  const remove = (id: number) => setState((s) => ({ ...s, rows: s.rows.length > 1 ? s.rows.filter((r) => r.id !== id) : s.rows }));

  let credits = 0;
  let quality = 0;
  let counted = 0;
  let bad = false;
  for (const r of rows) {
    const c = num(r.credits);
    const p = mode === "grades" ? GRADE_POINTS.find((g) => g.grade === r.grade)?.points ?? null : num(r.points);
    if (c === null || p === null || c <= 0) continue;
    if (p < 0 || p > 4) {
      bad = true;
      continue;
    }
    credits += c;
    quality += c * p;
    counted += 1;
  }

  const readout = bad ? (
    <Waiting>Grade points must be between 0 and 4. Check the highlighted rows.</Waiting>
  ) : counted === 0 ? (
    <Waiting>Add each course&apos;s credit hours and grade to see your GPA.</Waiting>
  ) : (
    <>
      <Answer label="Semester GPA" value={fixed(quality / credits, 2)} note={`From ${counted} ${counted === 1 ? "course" : "courses"} on a 4.00 scale`} />
      <Figures
        rows={[
          ["Credit hours", fmt(credits)],
          ["Quality points", fmt(quality)],
        ]}
      />
      <p className="mt-6 text-xs leading-relaxed text-ink/50 dark:text-white/45">
        Your list stays in this browser, so you can close the page and come back to it.
      </p>
    </>
  );

  return (
    <Bench readout={readout}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="How your results are shown"
          value={mode}
          onChange={(m) => setState((s) => ({ ...s, mode: m }))}
          options={[
            { value: "grades", label: "Letter grades" },
            { value: "points", label: "Grade points" },
          ]}
        />
        <button type="button" onClick={() => setState(START)} className={smallBtn}>
          <RotateCcw size={14} aria-hidden="true" /> Clear all
        </button>
      </div>

      <div>
        <div className="hidden grid-cols-[minmax(0,1fr)_6.5rem_8rem_2.5rem] gap-2 pb-2 text-xs font-medium text-ink/55 dark:text-white/50 sm:grid">
          <span>Course (optional)</span>
          <span>Credit hours</span>
          <span>{mode === "grades" ? "Grade" : "Grade points"}</span>
          <span />
        </div>
        <ul className="space-y-3 sm:space-y-2">
          {rows.map((r, i) => {
            const p = num(r.points);
            const outOfRange = mode === "points" && p !== null && (p < 0 || p > 4);
            return (
              <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.5rem] gap-2 sm:grid-cols-[minmax(0,1fr)_6.5rem_8rem_2.5rem]">
                <div className="col-span-3 sm:col-span-1">
                  <TextInput value={r.name} onChange={(v) => update(r.id, { name: v })} placeholder={`Course ${i + 1}`} ariaLabel={`Course ${i + 1} name`} />
                </div>
                <NumberInput value={r.credits} onChange={(v) => update(r.id, { credits: v })} ariaLabel={`Course ${i + 1} credit hours`} placeholder="3" />
                {mode === "grades" ? (
                  <Select
                    value={r.grade}
                    onChange={(v) => update(r.id, { grade: v })}
                    placeholder="Grade"
                    options={GRADE_POINTS.map((g) => ({ value: g.grade, label: `${g.grade}  (${fixed(g.points, 2)})` }))}
                    className="[&>button]:py-3 [&>button]:text-base"
                  />
                ) : (
                  <div className={outOfRange ? "rounded-xl ring-2 ring-red-500/60" : ""}>
                    <NumberInput value={r.points} onChange={(v) => update(r.id, { points: v })} ariaLabel={`Course ${i + 1} grade points`} placeholder="3.67" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => remove(r.id)}
                  disabled={rows.length === 1}
                  aria-label={`Remove course ${i + 1}`}
                  className="focus-ring flex h-12 w-10 items-center justify-center rounded-xl text-ink/45 transition hover:bg-black/5 hover:text-ink disabled:opacity-30 dark:text-white/45 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X size={16} />
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={add} className={`${smallBtn} mt-4`}>
          <Plus size={14} aria-hidden="true" /> Add a course
        </button>
      </div>

      {mode === "grades" ? (
        <p className="text-xs leading-relaxed text-ink/50 dark:text-white/45">
          Uses the HEC 4.00 scale (A = 4.00, B = 3.00, C = 2.00, D = 1.00). If your university uses different points, switch to grade points and type them from your result card.
        </p>
      ) : null}
    </Bench>
  );
}
