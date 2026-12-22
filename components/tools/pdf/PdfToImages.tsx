"use client";

import { useEffect, useState } from "react";
import { baseName, breathe, canvasToBlob, freeCanvas, pageToCanvas, pagesLabel, zip, type OutFile } from "@/lib/pdf/engine";
import { ChooseOne, Choices, Desk, FileName, Finish, quietBtn, useJob, useOnePdf } from "./kit";
import PagePicker from "./PagePicker";

type Format = "jpg" | "png";
type Detail = "screen" | "good" | "print";
const DPI: Record<Detail, number> = { screen: 96, good: 150, print: 300 };

export default function PdfToImages() {
  const pdf = useOnePdf();
  const job = useJob();
  const [format, setFormat] = useState<Format>("jpg");
  const [detail, setDetail] = useState<Detail>("good");
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const { doc, file } = pdf;
  const all = (n: number) => new Set(Array.from({ length: n }, (_, i) => i + 1));
  useEffect(() => setPicked(doc ? all(doc.numPages) : new Set()), [doc]);

  if (!doc || !file) return <ChooseOne pdf={pdf} hint="Drop your PDF here" />;
  const pages = [...picked].sort((a, b) => a - b);
  const choose = (next: Set<number>) => {
    job.clear();
    setPicked(next);
  };
  const reset = () => {
    job.clear();
    pdf.close();
  };

  return (
    <Desk
      side={
        <>
          <Choices<Format>
            label="Save as"
            value={format}
            onChange={(v) => {
              setFormat(v);
              job.clear();
            }}
            options={[
              { value: "jpg", label: "JPG", note: "Smaller files, good for photos and sharing." },
              { value: "png", label: "PNG", note: "Sharpest text, larger files." },
            ]}
          />
          <div className="mt-5">
            <Choices<Detail>
              label="Detail"
              value={detail}
              onChange={(v) => {
                setDetail(v);
                job.clear();
              }}
              options={[
                { value: "screen", label: "For screens" },
                { value: "good", label: "Good" },
                { value: "print", label: "For printing" },
              ]}
            />
          </div>
          <div className="mt-5 flex items-center gap-2">
            <button type="button" className={quietBtn} onClick={() => choose(all(doc.numPages))}>
              All pages
            </button>
            <button type="button" className={quietBtn} disabled={!picked.size} onClick={() => choose(new Set())}>
              None
            </button>
          </div>
          <Finish
            job={job}
            label={pages.length ? `Save ${pagesLabel(pages.length)} as ${format.toUpperCase()}` : "Choose a page first"}
            disabled={!pages.length}
            onReset={reset}
            onRun={() =>
              job.run(async (say) => {
                const base = baseName(file.name);
                const width = String(doc.numPages).length;
                const out: OutFile[] = [];
                for (let i = 0; i < pages.length; i++) {
                  say(`Page ${i + 1} of ${pages.length}`);
                  await breathe();
                  const canvas = await pageToCanvas(doc, pages[i], DPI[detail]);
                  const blob = await canvasToBlob(canvas, format === "jpg" ? "image/jpeg" : "image/png", 0.9);
                  freeCanvas(canvas);
                  out.push({ name: `${base} page ${String(pages[i]).padStart(width, "0")}.${format}`, blob });
                }
                if (out.length === 1) return { title: "Your picture is ready", files: out };
                say("Finishing");
                return { title: `${out.length} pictures ready`, note: "They're together in one ZIP file.", files: [await zip(out, `${base} pictures.zip`), ...out] };
              }, "Starting")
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
