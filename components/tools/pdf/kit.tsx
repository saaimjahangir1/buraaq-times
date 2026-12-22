"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, FilePlus2, Loader2, RotateCcw, TriangleAlert, X } from "lucide-react";
import { explain, freeCanvas, openPdf, pagesLabel, size, type OutFile, type PdfDoc } from "@/lib/pdf/engine";

// Shared pieces of the PDF tools: the place to drop files, the work table with
// its options, page pictures, and the finished file.

export const PDF = { accept: "application/pdf,.pdf", test: (f: File) => f.type === "application/pdf" || /\.pdf$/i.test(f.name), wrong: "Choose a PDF file." };
export const PICTURES = {
  accept: "image/jpeg,image/png,image/webp,image/heic,image/heif,image/gif,image/bmp,.heic",
  test: (f: File) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|hei[cf]|gif|bmp)$/i.test(f.name),
  wrong: "Choose pictures: JPG, PNG or WebP.",
};
type Kind = typeof PDF;

/** Files larger than this are likely to crash a phone's browser. */
const TOO_BIG = 300 * 1024 * 1024;

export const mainBtn =
  "focus-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-signal px-6 py-3.5 font-semibold text-onsignal transition hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45";
export const quietBtn =
  "focus-ring inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold text-ink/80 transition-colors hover:border-ink/50 hover:text-ink disabled:pointer-events-none disabled:opacity-40 dark:border-white/20 dark:text-white/80 dark:hover:border-white/50 dark:hover:text-white";
export const iconBtn =
  "focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/65 transition-colors hover:bg-ink/[0.07] hover:text-ink disabled:pointer-events-none disabled:opacity-25 dark:text-white/65 dark:hover:bg-white/10 dark:hover:text-white";
export const field =
  "w-full rounded-xl border border-ink/20 bg-white px-3.5 py-3 text-base text-ink outline-none transition placeholder:text-ink/50 focus:border-signal focus:ring-2 focus:ring-signal/25 dark:border-white/20 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-white/50";

function useDrop(kind: Kind, many: boolean, onFiles: (f: File[]) => void) {
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const good = files.filter(kind.test);
    if (!good.length) return setProblem(kind.wrong);
    if (good.reduce((n, f) => n + f.size, 0) > TOO_BIG) return setProblem("That's more than 300 MB, too much to handle in a browser. Try fewer or smaller files.");
    setProblem(good.length < files.length ? `Some files were left out. ${kind.wrong}` : null);
    onFiles(many ? good : good.slice(0, 1));
  };
  const zone = {
    onDragOver: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false);
    },
    onDrop: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      setOver(false);
      take(e.dataTransfer.files);
    },
  };
  return { over, problem, take, zone };
}

function Picker({ kind, many, onTake, className, children }: { kind: Kind; many: boolean; onTake: (l: FileList | null) => void; className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" onClick={() => ref.current?.click()} className={className}>
        {children}
      </button>
      <input
        ref={ref}
        type="file"
        accept={kind.accept}
        multiple={many}
        hidden
        onChange={(e) => {
          onTake(e.target.files);
          e.target.value = ""; // so the same file can be chosen again
        }}
      />
    </>
  );
}

/** The first thing every PDF tool shows: a sheet of paper waiting for a file. */
export function DropZone({ kind, many = false, button, hint, onFiles }: { kind: Kind; many?: boolean; button: string; hint: string; onFiles: (f: File[]) => void }) {
  const { over, problem, take, zone } = useDrop(kind, many, onFiles);
  return (
    <div
      {...zone}
      className={`matte grid items-center gap-x-14 gap-y-8 rounded-[2rem] p-7 transition-colors duration-300 sm:p-12 md:grid-cols-[auto_minmax(0,1fr)] ${over ? "!border-gold" : ""}`}
    >
      <div aria-hidden="true" className="relative mx-auto h-44 w-36 md:mx-6 md:h-60 md:w-48">
        <div className={`absolute inset-0 rounded-2xl bg-ink/10 transition-transform duration-500 ease-out dark:bg-white/10 ${over ? "rotate-[9deg]" : "rotate-[5deg]"}`} />
        <div
          className={`absolute inset-0 flex items-center justify-center rounded-2xl border-2 border-dashed bg-white transition-[transform,border-color] duration-500 ease-out dark:bg-charcoal ${
            over ? "-translate-y-2 border-gold" : "border-ink/25 dark:border-white/25"
          }`}
        >
          <FilePlus2 size={44} strokeWidth={1.4} className="text-signal" />
        </div>
      </div>
      <div className="text-center md:text-left">
        <p className="headline text-[1.8rem] leading-tight text-ink dark:text-white sm:text-[2.4rem]">{over ? "Let go to add it" : hint}</p>
        <Picker kind={kind} many={many} onTake={take} className={`${mainBtn} mt-6 sm:w-auto sm:px-9`}>
          {button}
        </Picker>
        <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-ink/70 dark:text-white/65">
          Your {kind === PDF ? "PDF" : "pictures"} never {kind === PDF ? "leaves" : "leave"} this device. The work happens in your browser, and nothing is uploaded.
        </p>
        <Problem text={problem} />
      </div>
    </div>
  );
}

export function AddMore({ kind, onFiles, children }: { kind: Kind; onFiles: (f: File[]) => void; children: React.ReactNode }) {
  const { problem, take } = useDrop(kind, true, onFiles);
  return (
    <div>
      <Picker kind={kind} many onTake={take} className={quietBtn}>
        <FilePlus2 size={16} aria-hidden="true" /> {children}
      </Picker>
      <Problem text={problem} />
    </div>
  );
}

export function Problem({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <p role="alert" className="mt-4 flex items-start gap-2 text-left text-[0.95rem] leading-relaxed text-red-700 dark:text-red-300">
      <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      {text}
    </p>
  );
}

/** The work table: the files or pages on the left, the choices and the button on the right. */
export function Desk({ children, side, onFiles, kind = PDF }: { children: React.ReactNode; side: React.ReactNode; onFiles?: (f: File[]) => void; kind?: Kind }) {
  const { over, problem, zone } = useDrop(kind, true, onFiles ?? (() => {}));
  return (
    <div {...(onFiles ? zone : {})} className={`matte grid rounded-[2rem] transition-colors lg:grid-cols-[minmax(0,1fr)_22rem] ${over ? "!border-gold" : ""}`}>
      {/* On phones a long PDF scrolls in its own area, so the choices stay close. */}
      <div className="min-w-0 p-4 max-lg:max-h-[62svh] max-lg:overflow-y-auto sm:p-8">
        {children}
        <Problem text={problem} />
      </div>
      <div className="border-t border-ink/10 p-5 dark:border-white/10 sm:p-8 lg:border-l lg:border-t-0">
        <div className="lg:sticky lg:top-28">{side}</div>
      </div>
    </div>
  );
}

export function FileName({ file, pages, onClear }: { file: File; pages?: number; onClear: () => void }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-lg font-bold text-ink dark:text-white">{file.name}</p>
        <p className="text-sm text-ink/65 dark:text-white/60">
          {pages ? `${pagesLabel(pages)}, ` : ""}
          {size(file.size)}
        </p>
      </div>
      <button type="button" onClick={onClear} className={iconBtn} aria-label={`Remove ${file.name}`} title="Choose another file">
        <X size={19} />
      </button>
    </div>
  );
}

/** Pick one of a few choices, each with a line saying what it means. */
export function Choices<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string; note?: string }[] }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-sm font-semibold text-ink/80 dark:text-white/80">{label}</legend>
      <div className="space-y-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors focus-within:ring-2 focus-within:ring-signal/40 ${
                on ? "border-gold bg-gold/[0.09]" : "border-ink/15 hover:border-ink/40 dark:border-white/15 dark:hover:border-white/40"
              }`}
            >
              <input type="radio" name={label} checked={on} onChange={() => onChange(o.value)} className="mt-1 h-4 w-4 shrink-0 accent-[rgb(var(--gold))] dark:[color-scheme:dark]" />
              <span>
                <span className="block text-[0.95rem] font-semibold text-ink dark:text-white">{o.label}</span>
                {o.note ? <span className="mt-0.5 block text-sm leading-snug text-ink/65 dark:text-white/60">{o.note}</span> : null}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ---- Running a job -------------------------------------------------------- */

export interface Result {
  files: OutFile[];
  /** What to say about it, e.g. how much smaller it got. */
  title: string;
  note?: React.ReactNode;
}

/** Runs a job with a progress line, keeps its result, and turns failures into plain sentences. */
export function useJob() {
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const turn = useRef(0);

  const run = useCallback(async (job: (say: (s: string) => void) => Promise<Result>, starting: string) => {
    const mine = ++turn.current;
    setProblem(null);
    setResult(null);
    setBusy(starting);
    try {
      const r = await job((s) => mine === turn.current && setBusy(s));
      if (mine === turn.current) setResult(r);
    } catch (e) {
      if (mine === turn.current) setProblem(explain(e));
    } finally {
      if (mine === turn.current) setBusy(null);
    }
  }, []);
  /** Forget the result, for example because an option changed. */
  const clear = useCallback(() => {
    turn.current++;
    setBusy(null);
    setResult(null);
    setProblem(null);
  }, []);
  return { busy, result, problem, run, clear };
}
export type Job = ReturnType<typeof useJob>;

/** The button that does the work, its progress, and then the finished file. */
export function Finish({ job, label, onRun, disabled, onReset }: { job: Job; label: string; onRun: () => void; disabled?: boolean; onReset: () => void }) {
  if (job.result) return <Finished result={job.result} onReset={onReset} />;
  return (
    <div className="mt-6">
      <button type="button" onClick={onRun} disabled={disabled || Boolean(job.busy)} className={mainBtn}>
        {job.busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : null}
        {job.busy ?? label}
      </button>
      <span className="sr-only" role="status">{job.busy ?? ""}</span>
      <Problem text={job.problem} />
    </div>
  );
}

function DownloadLink({ file, className, children }: { file: OutFile; className: string; children: React.ReactNode }) {
  const [href, setHref] = useState<string>();
  useEffect(() => {
    const url = URL.createObjectURL(file.blob);
    setHref(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <a href={href} download={file.name} className={className}>
      {children}
    </a>
  );
}

function Finished({ result, onReset }: { result: Result; onReset: () => void }) {
  const [first] = result.files;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // On phones the result appears below the fold; bring it into view.
    ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);
  return (
    <div ref={ref} className="mt-6 scroll-mb-6 animate-[fade-in_0.35s_ease-out] rounded-2xl bg-navy p-5 text-white ring-1 ring-white/10" role="status">
      <p className="headline text-[1.45rem] leading-tight">{result.title}</p>
      {result.note ? <div className="mt-2 text-[0.95rem] leading-relaxed text-white/75">{result.note}</div> : null}
      <DownloadLink file={first} className="focus-ring mt-4 flex items-center justify-center gap-2 rounded-full bg-gold px-5 py-3.5 font-semibold text-ink transition hover:brightness-110 active:scale-[0.98]">
        <Download size={18} aria-hidden="true" /> Download {/\.zip$/.test(first.name) ? "ZIP" : /\.pdf$/.test(first.name) ? "PDF" : "picture"}
      </DownloadLink>
      <p className="mt-2 truncate text-center text-sm text-white/65">
        {first.name}, {size(first.blob.size)}
      </p>
      {result.files.length > 1 ? (
        <details className="mt-3 border-t border-white/15 pt-3">
          <summary className="focus-ring cursor-pointer rounded text-sm font-semibold text-white/85">Download one by one</summary>
          <ul className="mt-2 max-h-56 space-y-1 overflow-y-auto">
            {result.files.slice(1).map((f) => (
              <li key={f.name}>
                <DownloadLink file={f} className="focus-ring flex justify-between gap-3 rounded py-1.5 text-sm text-white/80 hover:text-gold">
                  <span className="truncate">{f.name}</span>
                  <span className="shrink-0 tabular-nums text-white/60">{size(f.blob.size)}</span>
                </DownloadLink>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <button type="button" onClick={onReset} className="focus-ring mx-auto mt-3 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-white/75 hover:text-white">
        <RotateCcw size={14} aria-hidden="true" /> Start again
      </button>
    </div>
  );
}

/* ---- One open PDF --------------------------------------------------------- */

/** The PDF being worked on, opened so its pages can be shown. */
export function useOnePdf() {
  const [file, setFile] = useState<File | null>(null);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [opening, setOpening] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const open = useRef<PdfDoc | null>(null);
  const turn = useRef(0);

  const close = useCallback(() => {
    turn.current++;
    void open.current?.destroy();
    open.current = null;
    setDoc(null);
    setFile(null);
    setOpening(false);
    setProblem(null);
  }, []);

  const choose = useCallback(
    async (f: File) => {
      close();
      const mine = turn.current;
      setOpening(true);
      try {
        const d = await openPdf(f);
        if (mine !== turn.current) return void d.destroy();
        open.current = d;
        setFile(f);
        setDoc(d);
      } catch (e) {
        if (mine === turn.current) setProblem(explain(e, f.name));
      } finally {
        if (mine === turn.current) setOpening(false);
      }
    },
    [close]
  );
  useEffect(
    () => () => {
      void open.current?.destroy();
    },
    []
  );
  return { file, doc, opening, problem, choose, close };
}

/** The drop zone for tools that take one PDF, with what happened when opening it. */
export function ChooseOne({ pdf, hint }: { pdf: ReturnType<typeof useOnePdf>; hint: string }) {
  if (pdf.opening) {
    return (
      <div className="matte flex min-h-[20rem] items-center justify-center gap-3 rounded-[2rem] text-lg font-semibold text-ink dark:text-white" role="status">
        <Loader2 size={22} className="animate-spin text-signal" aria-hidden="true" /> Opening your PDF
      </div>
    );
  }
  return (
    <>
      <DropZone kind={PDF} button="Choose a PDF" hint={hint} onFiles={([f]) => void pdf.choose(f)} />
      <Problem text={pdf.problem} />
    </>
  );
}

/* ---- Page pictures -------------------------------------------------------- */

/** One page as a small picture, drawn when it scrolls into view. */
export function PagePicture({ doc, page, turn = 0 }: { doc: PdfDoc; page: number; turn?: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shape, setShape] = useState(1.414);

  useEffect(() => {
    let stop = false;
    let task: { cancel: () => void } | null = null;
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        void (async () => {
          try {
            const p = await doc.getPage(page);
            const c = canvas.current;
            if (stop || !c) return;
            const base = p.getViewport({ scale: 1 });
            const viewport = p.getViewport({ scale: 260 / Math.max(base.width, base.height) });
            c.width = Math.round(viewport.width);
            c.height = Math.round(viewport.height);
            setShape(base.height / base.width);
            const t = p.render({ canvas: c, viewport, background: "#ffffff" });
            task = t;
            await t.promise;
          } catch {
            /* a page that can't be drawn keeps its blank sheet */
          }
        })();
      },
      { rootMargin: "300px" }
    );
    io.observe(el);
    const c = canvas.current;
    return () => {
      stop = true;
      io.disconnect();
      task?.cancel();
      if (c) freeCanvas(c);
    };
  }, [doc, page]);

  // A turned page has to fit the same square.
  const sideways = turn % 180 !== 0;
  const wide = shape < 1;
  return (
    <span ref={box} className="flex aspect-square w-full items-center justify-center p-2">
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="bg-white shadow-[0_2px_10px_rgb(0_0_0/0.18)] ring-1 ring-black/10 transition-transform duration-300 ease-out"
        style={{ [wide ? "width" : "height"]: "100%", aspectRatio: `1 / ${shape}`, transform: `rotate(${turn}deg)` + (sideways ? " scale(0.98)" : "") }}
      />
    </span>
  );
}
