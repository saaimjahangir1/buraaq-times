"use client";

import { useEffect, useState } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import { baseName, pagesLabel } from "@/lib/pdf/engine";
import { rotatePdf } from "@/lib/pdf/ops";
import { ChooseOne, Desk, FileName, Finish, PagePicture, quietBtn, useJob, useOnePdf } from "./kit";

export default function RotatePdf() {
  const pdf = useOnePdf();
  const job = useJob();
  // How far each page has been turned, in total. It can pass 360 so the picture always turns the way you asked.
  const [turns, setTurns] = useState<number[]>([]);
  const { doc, file } = pdf;
  useEffect(() => setTurns(doc ? Array(doc.numPages).fill(0) : []), [doc]);

  if (!doc || !file) return <ChooseOne pdf={pdf} hint="Drop your PDF here" />;
  const real = turns.map((t) => ((t % 360) + 360) % 360);
  const changed = real.filter(Boolean).length;
  const turnAll = (by: number) => {
    job.clear();
    setTurns((t) => t.map((x) => x + by));
  };
  const reset = () => {
    job.clear();
    pdf.close();
  };

  return (
    <Desk
      side={
        <>
          <p className="mb-2.5 text-sm font-semibold text-ink/80 dark:text-white/80">Turn every page</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={`${quietBtn} !rounded-xl !py-3`} onClick={() => turnAll(-90)}>
              <RotateCcw size={17} aria-hidden="true" /> Left
            </button>
            <button type="button" className={`${quietBtn} !rounded-xl !py-3`} onClick={() => turnAll(90)}>
              <RotateCw size={17} aria-hidden="true" /> Right
            </button>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink/65 dark:text-white/60" aria-live="polite">
            {changed ? `${pagesLabel(changed)} turned.` : "Or tap a page to turn just that one to the right."}
          </p>
          <Finish
            job={job}
            label="Save the PDF"
            disabled={!changed}
            onReset={reset}
            onRun={() =>
              job.run(
                async () => ({
                  title: "Your pages are the right way up",
                  note: "Your original file hasn't changed.",
                  files: [{ name: `${baseName(file.name)} rotated.pdf`, blob: await rotatePdf(file, real) }],
                }),
                "Saving"
              )
            }
          />
        </>
      }
    >
      <FileName file={file} pages={doc.numPages} onClear={reset} />
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 xl:grid-cols-4">
        {turns.map((t, i) => (
          <li key={i}>
            <button
              type="button"
              aria-label={`Turn page ${i + 1} right${real[i] ? `. Turned ${real[i]} degrees` : ""}`}
              onClick={() => {
                job.clear();
                setTurns((all) => all.map((x, k) => (k === i ? x + 90 : x)));
              }}
              className={`focus-ring group relative block w-full rounded-2xl border-2 pb-2 transition-colors ${
                real[i] ? "border-gold bg-gold/[0.12]" : "border-transparent bg-ink/[0.045] hover:border-ink/25 dark:bg-white/[0.05] dark:hover:border-white/30"
              }`}
            >
              <PagePicture doc={doc} page={i + 1} turn={t} />
              <span className="flex items-center justify-center gap-1.5 text-sm font-semibold tabular-nums text-ink/80 dark:text-white/80">
                {i + 1} <RotateCw size={14} className="text-signal" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Desk>
  );
}
