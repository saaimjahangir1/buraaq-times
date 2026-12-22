"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, X } from "lucide-react";
import { explain, openPdf, pagesLabel, size } from "@/lib/pdf/engine";
import { mergePdfs } from "@/lib/pdf/ops";
import { AddMore, Desk, DropZone, Finish, PDF, field, iconBtn, useJob } from "./kit";

interface Item {
  id: number;
  file: File;
  /** null while it's being counted. */
  pages: number | null;
  problem?: string;
}

let nextId = 1;

export default function MergePdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState("merged");
  const [dragging, setDragging] = useState<number | null>(null);
  const job = useJob();
  const list = useRef<HTMLOListElement>(null);

  const change = (next: Item[]) => {
    job.clear();
    setItems(next);
  };
  const add = (files: File[]) => {
    const fresh = files.map((file) => ({ id: nextId++, file, pages: null }));
    job.clear();
    setItems((prev) => [...prev, ...fresh]);
    // Count pages one file at a time, and find out early if one can't be opened.
    void (async () => {
      for (const it of fresh) {
        let done: Partial<Item>;
        try {
          const doc = await openPdf(it.file);
          done = { pages: doc.numPages };
          void doc.destroy();
        } catch (e) {
          done = { pages: 0, problem: explain(e, it.file.name) };
        }
        setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, ...done } : x)));
      }
    })();
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
  };

  // Dragging works with a mouse and with a finger: the row follows its handle.
  useEffect(() => {
    if (dragging === null) return;
    const onMove = (e: PointerEvent) => {
      const rows = Array.from(list.current?.children ?? []) as HTMLElement[];
      const at = rows.findIndex((r) => {
        const b = r.getBoundingClientRect();
        return e.clientY < b.top + b.height / 2;
      });
      const from = items.findIndex((x) => x.id === dragging);
      let to = at === -1 ? items.length - 1 : at;
      if (at !== -1 && at > from) to = at - 1;
      if (to !== from) move(from, to);
    };
    const onUp = () => setDragging(null);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  });

  if (!items.length) return <DropZone kind={PDF} many button="Choose PDFs" hint="Drop your PDFs here" onFiles={add} />;

  const bad = items.some((i) => i.problem);
  const counting = items.some((i) => i.pages === null);
  const total = items.reduce((n, i) => n + (i.pages ?? 0), 0);
  const out = `${name.trim().replace(/[\\/:*?"<>|]+/g, "-").replace(/\.pdf$/i, "") || "merged"}.pdf`;

  return (
    <Desk
      onFiles={add}
      side={
        <>
          <p className="text-[1.05rem] leading-relaxed text-ink/80 dark:text-white/80">
            {items.length < 2 ? "Add at least one more PDF to combine." : `${items.length} files become one PDF${counting ? "." : ` with ${pagesLabel(total)}.`}`}
          </p>
          <label className="mt-5 block">
            <span className="mb-1.5 block text-sm font-semibold text-ink/80 dark:text-white/80">Name of the new file</span>
            <input
              className={field}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                job.clear();
              }}
            />
          </label>
          <Finish
            job={job}
            label="Merge into one PDF"
            disabled={items.length < 2 || bad || counting}
            onReset={() => change([])}
            onRun={() =>
              job.run(async (say) => {
                const blob = await mergePdfs(items.map((i) => i.file), (n, all) => say(n < all ? `Adding file ${n + 1} of ${all}` : "Finishing"));
                return { title: "Your PDFs are one file now", files: [{ name: out, blob }] };
              }, "Starting")
            }
          />
        </>
      }
    >
      <ol ref={list} className="space-y-2">
        {items.map((it, i) => (
          <li
            key={it.id}
            className={`flex items-center gap-1 rounded-2xl border py-2 pl-1 pr-1 transition-[border-color,box-shadow] sm:gap-2 sm:pr-2 ${
              it.problem ? "border-red-500/60" : dragging === it.id ? "border-gold shadow-lg" : "border-ink/15 dark:border-white/15"
            }`}
          >
            <span
              onPointerDown={(e) => {
                e.preventDefault();
                setDragging(it.id);
              }}
              title="Drag to change the order"
              className="flex h-11 w-9 shrink-0 cursor-grab touch-none items-center justify-center text-ink/45 active:cursor-grabbing dark:text-white/45"
            >
              <GripVertical size={19} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 py-1">
              <span className="block truncate font-semibold text-ink dark:text-white">{it.file.name}</span>
              <span className={`block text-sm ${it.problem ? "text-red-700 dark:text-red-300" : "text-ink/65 dark:text-white/60"}`}>
                {it.problem ?? `${it.pages === null ? "Counting pages" : pagesLabel(it.pages)}, ${size(it.file.size)}`}
              </span>
            </span>
            <button type="button" className={iconBtn} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${it.file.name} up`}>
              <ArrowUp size={18} />
            </button>
            <button type="button" className={iconBtn} disabled={i === items.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${it.file.name} down`}>
              <ArrowDown size={18} />
            </button>
            <button type="button" className={iconBtn} onClick={() => change(items.filter((x) => x.id !== it.id))} aria-label={`Remove ${it.file.name}`}>
              <X size={18} />
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-4">
        <AddMore kind={PDF} onFiles={add}>
          Add more PDFs
        </AddMore>
      </div>
    </Desk>
  );
}
