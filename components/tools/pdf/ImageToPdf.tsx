"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImageOff, X } from "lucide-react";
import { baseName, pagesLabel } from "@/lib/pdf/engine";
import { imagesToPdf, type ImageOptions } from "@/lib/pdf/ops";
import { AddMore, Choices, Desk, DropZone, Finish, PICTURES, iconBtn, useJob } from "./kit";

interface Item {
  id: number;
  file: File;
  url: string;
  broken?: boolean;
}
let nextId = 1;

export default function ImageToPdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [paper, setPaper] = useState<ImageOptions["paper"]>("a4");
  const [margin, setMargin] = useState<ImageOptions["margin"]>("small");
  const job = useJob();
  const latest = useRef(items);
  latest.current = items;
  useEffect(() => () => latest.current.forEach((i) => URL.revokeObjectURL(i.url)), []);

  const change = (next: Item[]) => {
    job.clear();
    items.filter((i) => !next.includes(i)).forEach((i) => URL.revokeObjectURL(i.url));
    setItems(next);
  };
  const add = (files: File[]) => {
    job.clear();
    setItems((prev) => [...prev, ...files.map((file) => ({ id: nextId++, file, url: URL.createObjectURL(file) }))]);
  };
  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    change(next);
  };

  if (!items.length) return <DropZone kind={PICTURES} many button="Choose pictures" hint="Drop your photos or scans here" onFiles={add} />;

  return (
    <Desk
      kind={PICTURES}
      onFiles={add}
      side={
        <>
          <Choices<ImageOptions["paper"]>
            label="Page size"
            value={paper}
            onChange={(v) => {
              setPaper(v);
              job.clear();
            }}
            options={[
              { value: "a4", label: "A4", note: "Best for printing in Pakistan." },
              { value: "letter", label: "Letter" },
              { value: "fit", label: "Same shape as the picture" },
            ]}
          />
          <div className="mt-5">
            <Choices<ImageOptions["margin"]>
              label="White border"
              value={margin}
              onChange={(v) => {
                setMargin(v);
                job.clear();
              }}
              options={[
                { value: "none", label: "None" },
                { value: "small", label: "Small" },
                { value: "wide", label: "Wide" },
              ]}
            />
          </div>
          <Finish
            job={job}
            label="Make the PDF"
            onReset={() => change([])}
            onRun={() =>
              job.run(async (say) => {
                const blob = await imagesToPdf(items.map((i) => i.file), { paper, margin }, (n, all) => say(n < all ? `Picture ${n + 1} of ${all}` : "Finishing"));
                return { title: `A PDF with ${pagesLabel(items.length)}`, files: [{ name: `${items.length === 1 ? baseName(items[0].file.name) : "pictures"}.pdf`, blob }] };
              }, "Starting")
            }
          />
        </>
      }
    >
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {items.map((it, i) => (
          <li key={it.id} className="rounded-2xl bg-ink/[0.045] p-2 dark:bg-white/[0.05]">
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl">
              {it.broken ? (
                <ImageOff size={28} className="text-ink/45 dark:text-white/45" aria-label="No preview" />
              ) : (
                // A local file: next/image has nothing to add here.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.url} alt={it.file.name} className="max-h-full max-w-full object-contain" onError={() => setItems((all) => all.map((x) => (x.id === it.id ? { ...x, broken: true } : x)))} />
              )}
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="pl-2 text-sm font-semibold tabular-nums text-ink/80 dark:text-white/80">{i + 1}</span>
              <span className="flex">
                <button type="button" className={iconBtn} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move picture ${i + 1} earlier`}>
                  <ArrowLeft size={17} />
                </button>
                <button type="button" className={iconBtn} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move picture ${i + 1} later`}>
                  <ArrowRight size={17} />
                </button>
                <button type="button" className={iconBtn} onClick={() => change(items.filter((x) => x !== it))} aria-label={`Remove picture ${i + 1}`}>
                  <X size={17} />
                </button>
              </span>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-4">
        <AddMore kind={PICTURES} onFiles={add}>
          Add more pictures
        </AddMore>
      </div>
    </Desk>
  );
}
