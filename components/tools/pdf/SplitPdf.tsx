"use client";

import { useState } from "react";
import { baseName, explain, pagesLabel, parseRanges, toRanges, zip } from "@/lib/pdf/engine";
import { splitPdf } from "@/lib/pdf/ops";
import { ChooseOne, Choices, Desk, FileName, Finish, PagePicture, field, useJob, useOnePdf } from "./kit";

type Mode = "each" | "every" | "ranges";
// Turns of colour, so it's clear which pages end up together.
const TINT = ["border-gold bg-gold/[0.12]", "border-ink/35 bg-ink/[0.06] dark:border-white/40 dark:bg-white/[0.08]"];

export default function SplitPdf() {
  const pdf = useOnePdf();
  const job = useJob();
  const [mode, setMode] = useState<Mode>("ranges");
  const [every, setEvery] = useState("2");
  const [ranges, setRanges] = useState("");
  const { doc, file } = pdf;
  if (!doc || !file) return <ChooseOne pdf={pdf} hint="Drop your PDF here" />;

  const count = doc.numPages;
  let groups: number[][] = [];
  let typo: string | null = null;
  if (mode === "each") groups = Array.from({ length: count }, (_, i) => [i + 1]);
  else if (mode === "every") {
    const n = Math.floor(Number(every));
    if (!n || n < 1) typo = "Type how many pages each file should have.";
    else for (let i = 1; i <= count; i += n) groups.push(Array.from({ length: Math.min(n, count - i + 1) }, (_, k) => i + k));
  } else if (ranges.trim()) {
    try {
      groups = parseRanges(ranges, count);
    } catch (e) {
      typo = explain(e);
    }
  }
  const inFile = new Map<number, number>();
  groups.forEach((g, i) => g.forEach((p) => inFile.has(p) || inFile.set(p, i)));

  const reset = () => {
    job.clear();
    pdf.close();
    setRanges("");
  };

  return (
    <Desk
      side={
        <>
          <Choices<Mode>
            label="How to split it"
            value={mode}
            onChange={(m) => {
              setMode(m);
              job.clear();
            }}
            options={[
              { value: "ranges", label: "By page ranges", note: "Each range becomes its own file." },
              { value: "every", label: "Every few pages", note: "For example, a new file every 2 pages." },
              { value: "each", label: "One file per page" },
            ]}
          />
          {mode === "ranges" ? (
            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold text-ink/80 dark:text-white/80">Page ranges</span>
              <input
                className={field}
                value={ranges}
                placeholder={count > 3 ? `e.g. 1-3, 4-${count}` : "e.g. 1, 2"}
                aria-invalid={Boolean(typo)}
                onChange={(e) => {
                  setRanges(e.target.value);
                  job.clear();
                }}
              />
            </label>
          ) : mode === "every" ? (
            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold text-ink/80 dark:text-white/80">Pages in each file</span>
              <input
                className={field}
                inputMode="numeric"
                value={every}
                onChange={(e) => {
                  setEvery(e.target.value.replace(/\D/g, ""));
                  job.clear();
                }}
              />
            </label>
          ) : null}
          <p className={`mt-2 min-h-[1.4em] text-sm leading-snug ${typo ? "text-red-700 dark:text-red-300" : "text-ink/65 dark:text-white/60"}`} aria-live="polite">
            {typo ?? (groups.length ? `Makes ${groups.length} ${groups.length === 1 ? "file" : "files"}.` : "Put a comma between ranges.")}
          </p>
          <Finish
            job={job}
            label="Split the PDF"
            disabled={!groups.length || Boolean(typo)}
            onReset={reset}
            onRun={() =>
              job.run(async (say) => {
                const base = baseName(file.name);
                const width = String(groups.length).length;
                const parts = await splitPdf(
                  file,
                  groups.map((pages, i) => ({
                    pages,
                    name: groups.length === 1 ? `${base} pages ${toRanges(pages)}.pdf` : `${base} ${String(i + 1).padStart(width, "0")} (${pages.length > 1 ? "pages" : "page"} ${toRanges(pages)}).pdf`,
                  })),
                  (n, all) => say(n < all ? `Making file ${n + 1} of ${all}` : "Finishing")
                );
                if (parts.length === 1) return { title: `A new PDF with ${pagesLabel(groups[0].length)}`, files: parts };
                return { title: `Split into ${parts.length} files`, note: "They're together in one ZIP file.", files: [await zip(parts, `${base} split.zip`), ...parts] };
              }, "Starting")
            }
          />
        </>
      }
    >
      <FileName file={file} pages={count} onClear={reset} />
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 xl:grid-cols-5">
        {Array.from({ length: count }, (_, i) => i + 1).map((n) => {
          const f = inFile.get(n);
          return (
            <li key={n} className={`rounded-2xl border-2 pb-2 text-center transition-colors ${!groups.length ? "border-transparent bg-ink/[0.045] dark:bg-white/[0.05]" : f === undefined ? "border-transparent bg-ink/[0.03] opacity-60 dark:bg-white/[0.03]" : TINT[f % 2]}`}>
              <PagePicture doc={doc} page={n} />
              <span className="block text-sm font-semibold tabular-nums text-ink dark:text-white">{n}</span>
              {groups.length ? <span className="block text-xs text-ink/70 dark:text-white/65">{f === undefined ? "Not used" : `File ${f + 1}`}</span> : null}
            </li>
          );
        })}
      </ul>
    </Desk>
  );
}
