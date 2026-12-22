"use client";

import { useEffect, useState } from "react";
import { baseName, explain, pagesLabel, parseRanges, toRanges } from "@/lib/pdf/engine";
import { extractPages } from "@/lib/pdf/ops";
import { ChooseOne, Desk, FileName, Finish, field, quietBtn, useJob, useOnePdf } from "./kit";
import PagePicker from "./PagePicker";

export default function ExtractPages() {
  const pdf = useOnePdf();
  const job = useJob();
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [typed, setTyped] = useState("");
  const [typo, setTypo] = useState<string | null>(null);
  const { doc, file } = pdf;

  useEffect(() => {
    setPicked(new Set());
    setTyped("");
    setTypo(null);
  }, [doc]);

  if (!doc || !file) return <ChooseOne pdf={pdf} hint="Drop your PDF here" />;

  const sorted = [...picked].sort((a, b) => a - b);
  const choose = (next: Set<number>) => {
    job.clear();
    setPicked(next);
    setTyped(toRanges([...next].sort((a, b) => a - b)));
    setTypo(null);
  };
  const type = (text: string) => {
    job.clear();
    setTyped(text);
    if (!text.trim()) {
      setPicked(new Set());
      return setTypo(null);
    }
    try {
      setPicked(new Set(parseRanges(text, doc.numPages).flat()));
      setTypo(null);
    } catch (e) {
      setTypo(explain(e));
    }
  };
  const reset = () => {
    job.clear();
    pdf.close();
  };

  return (
    <Desk
      side={
        <>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink/80 dark:text-white/80">Pages to keep</span>
            <input className={field} value={typed} onChange={(e) => type(e.target.value)} placeholder="e.g. 1-3, 5" inputMode="text" aria-invalid={Boolean(typo)} />
          </label>
          <p className={`mt-2 min-h-[2.6em] text-sm leading-snug ${typo ? "text-red-700 dark:text-red-300" : "text-ink/65 dark:text-white/60"}`} aria-live="polite">
            {typo ?? (picked.size ? `${pagesLabel(picked.size)} chosen of ${doc.numPages}.` : "Tap the pages you want, or type their numbers.")}
          </p>
          <div className="mt-2 flex gap-2">
            <button type="button" className={quietBtn} onClick={() => choose(new Set(Array.from({ length: doc.numPages }, (_, i) => i + 1)))}>
              All
            </button>
            <button type="button" className={quietBtn} disabled={!picked.size} onClick={() => choose(new Set())}>
              None
            </button>
          </div>
          <Finish
            job={job}
            label="Save these pages"
            disabled={!picked.size || Boolean(typo)}
            onReset={reset}
            onRun={() =>
              job.run(async () => {
                const blob = await extractPages(file, sorted);
                return { title: `A new PDF with ${pagesLabel(sorted.length)}`, note: "Your original file hasn't changed.", files: [{ name: `${baseName(file.name)} pages ${toRanges(sorted)}.pdf`.slice(0, 120), blob }] };
              }, "Saving the pages")
            }
          />
        </>
      }
    >
      <FileName file={file} pages={doc.numPages} onClear={reset} />
      <PagePicker doc={doc} picked={picked} onChange={choose} />
    </Desk>
  );
}
