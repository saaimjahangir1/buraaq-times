"use client";

import { useState } from "react";
import { baseName, size } from "@/lib/pdf/engine";
import { compressPdf, flattenPdf, type Strength } from "@/lib/pdf/ops";
import { ChooseOne, Choices, Desk, FileName, Finish, PagePicture, useJob, useOnePdf } from "./kit";

type Way = "pictures" | "pages";

export default function CompressPdf() {
  const pdf = useOnePdf();
  const job = useJob();
  const [strength, setStrength] = useState<Strength>("balanced");
  const [way, setWay] = useState<Way>("pictures");
  const { doc, file } = pdf;
  if (!doc || !file) return <ChooseOne pdf={pdf} hint="Drop your PDF here" />;

  const reset = () => {
    job.clear();
    pdf.close();
    setWay("pictures");
  };

  return (
    <Desk
      side={
        <>
          <Choices<Strength>
            label="How small"
            value={strength}
            onChange={(v) => {
              setStrength(v);
              job.clear();
            }}
            options={[
              { value: "light", label: "A little smaller", note: "Pictures stay sharp enough to print." },
              { value: "balanced", label: "Smaller", note: "Good for email and online forms." },
              { value: "strong", label: "Smallest", note: "Pictures look softer." },
            ]}
          />
          <label className="mt-4 flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={way === "pages"}
              onChange={(e) => {
                setWay(e.target.checked ? "pages" : "pictures");
                job.clear();
              }}
              className="mt-1 h-4 w-4 shrink-0 accent-[rgb(var(--gold))] dark:[color-scheme:dark]"
            />
            <span className="text-sm leading-snug text-ink/70 dark:text-white/65">
              <span className="block font-semibold text-ink dark:text-white">Turn each page into a picture</span>
              Often smaller for scans, but text can&apos;t be selected or searched afterwards.
            </span>
          </label>
          <Finish
            job={job}
            label="Compress the PDF"
            onReset={reset}
            onRun={() =>
              job.run(async (say) => {
                const blob =
                  way === "pages"
                    ? await flattenPdf(doc, strength, (n, all) => say(n < all ? `Page ${n + 1} of ${all}` : "Finishing"))
                    : await compressPdf(file, strength, (n, all) => say(n < all ? `Picture ${n + 1} of ${all}` : "Finishing"));
                const saved = 1 - blob.size / file.size;
                const name = `${baseName(file.name)} smaller.pdf`;
                // Never hand back a file that's larger, or call a tiny change a success.
                if (saved < 0.03) {
                  return {
                    title: "This PDF is already small",
                    note:
                      way === "pages"
                        ? "Turning its pages into pictures doesn't make it smaller, so here is your original file."
                        : "It's mostly text, or its pictures are already compressed, so here is your original file. If it's a scan, try turning pages into pictures.",
                    files: [{ name: file.name, blob: file }],
                  };
                }
                return {
                  title: `${Math.round(saved * 100)}% smaller`,
                  note: `From ${size(file.size)} to ${size(blob.size)}. Open it and check it looks right before you send it.`,
                  files: [{ name, blob }],
                };
              }, "Starting")
            }
          />
        </>
      }
    >
      <FileName file={file} pages={doc.numPages} onClear={reset} />
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
        {Array.from({ length: Math.min(doc.numPages, 12) }, (_, i) => (
          <li key={i} className="rounded-2xl bg-ink/[0.045] dark:bg-white/[0.05]">
            <PagePicture doc={doc} page={i + 1} />
          </li>
        ))}
      </ul>
      {doc.numPages > 12 ? <p className="mt-3 text-sm text-ink/65 dark:text-white/60">And {doc.numPages - 12} more. All pages are included.</p> : null}
    </Desk>
  );
}
