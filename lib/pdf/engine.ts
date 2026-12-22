"use client";

// Shared helpers for the PDF tools. Everything here runs in the visitor's
// browser: files are read, changed and saved on their own device and are never
// sent to the server.
//
//  - pdf-lib writes PDFs (merge, split, rotate…): see lib/pdf/ops.ts
//  - pdf.js (Mozilla) draws pages as pictures. It's loaded from /pdfjs only when
//    a tool needs it; scripts/copy-pdfjs.mjs puts it there.

import type { PDFDocumentProxy } from "pdfjs-dist";

export type PdfDoc = PDFDocumentProxy;

/** Must match the pdfjs-dist version in package.json (the build checks). */
export const PDFJS_VERSION = "5.4.624";

type PdfJs = typeof import("pdfjs-dist");
let pdfjs: Promise<PdfJs> | null = null;

function loadPdfJs(): Promise<PdfJs> {
  pdfjs ??= (async () => {
    const address = `/pdfjs/pdf.min.mjs?v=${PDFJS_VERSION}`;
    const lib = (await import(/* webpackIgnore: true */ address)) as PdfJs;
    lib.GlobalWorkerOptions.workerSrc = `/pdfjs/pdf.worker.min.mjs?v=${PDFJS_VERSION}`;
    return lib;
  })().catch((e) => {
    pdfjs = null; // let the visitor try again
    throw e;
  });
  return pdfjs;
}

/** Open a PDF for looking at. Call `doc.destroy()` when finished with it. */
export async function openPdf(file: Blob): Promise<PdfDoc> {
  const lib = await loadPdfJs();
  return lib.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    cMapUrl: "/pdfjs/cmaps/",
    cMapPacked: true,
    standardFontDataUrl: "/pdfjs/standard_fonts/",
    wasmUrl: "/pdfjs/wasm/",
    iccUrl: "/pdfjs/iccs/",
    isEvalSupported: false,
  }).promise;
}

/** A problem the visitor can understand and act on. */
export class PdfProblem extends Error {}

/** Turns whatever went wrong into a sentence for the visitor. */
export function explain(e: unknown, fileName?: string): string {
  if (e instanceof PdfProblem) return e.message;
  const which = fileName ? `“${fileName}”` : "This PDF";
  const name = e instanceof Error ? e.name : "";
  const text = e instanceof Error ? e.message : String(e);
  if (name === "PasswordException" || /encrypt|password/i.test(text)) {
    return `${which} is protected with a password, so it can't be opened here. Save a copy without the password first, then try again.`;
  }
  if (name === "InvalidPDFException" || /invalid pdf|no pdf header|failed to parse|missing pdf|Expected instance/i.test(text)) {
    return `${which} can't be read. It may be damaged, or not really a PDF.`;
  }
  if (/memory|allocation|array buffer|Invalid array length/i.test(text)) {
    return "This is too much for your device's memory. Try fewer or smaller files, or use a computer.";
  }
  if (/import|fetch|network|module script/i.test(text)) {
    return "The PDF reader couldn't be loaded. Check your internet connection and try again.";
  }
  console.error("[pdf tools]", e);
  return "Something went wrong with this file. Please try again, or try a different PDF.";
}

/** Let the page redraw between heavy steps, so the progress text moves. */
export const breathe = () => new Promise<void>((r) => setTimeout(r, 0));

export function size(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 2 : 1)} MB`;
}

/** "Report May.pdf" → "Report May" */
export const baseName = (name: string) => name.replace(/\.[^.]+$/, "") || "document";

export const pagesLabel = (n: number) => `${n} ${n === 1 ? "page" : "pages"}`;

/**
 * Reads page ranges the way people type them: "1-3, 5, 8-" gives
 * [[1,2,3],[5],[8,9,10]] for a 10-page file. Throws PdfProblem with the reason
 * when something doesn't fit.
 */
export function parseRanges(text: string, count: number): number[][] {
  const parts = text
    .replace(/[–—−]/g, "-")
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (!parts.length) throw new PdfProblem("Type the pages you want, for example 1-3, 5.");
  return parts.map((part) => {
    const m = part.match(/^(\d+)?\s*(-)?\s*(\d+)?$/);
    if (!m || (!m[1] && !m[3])) throw new PdfProblem(`“${part}” isn't a page or a range. Use numbers like 5 or 1-3.`);
    const from = m[1] ? Number(m[1]) : 1;
    const to = m[2] ? (m[3] ? Number(m[3]) : count) : from;
    for (const n of [from, to]) {
      if (n < 1 || n > count) throw new PdfProblem(`There is no page ${n}. This PDF has ${pagesLabel(count)}.`);
    }
    const step = to >= from ? 1 : -1;
    return Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from + i * step);
  });
}

/** [1,2,3,5] → "1-3, 5" */
export function toRanges(pages: number[]): string {
  const out: string[] = [];
  for (let i = 0; i < pages.length; ) {
    let j = i;
    while (j + 1 < pages.length && pages[j + 1] === pages[j] + 1) j++;
    out.push(j > i ? `${pages[i]}-${pages[j]}` : `${pages[i]}`);
    i = j + 1;
  }
  return out.join(", ");
}

export interface OutFile {
  name: string;
  blob: Blob;
}

/** Put several files into one ZIP. PDFs and pictures are already compressed, so they're only stored. */
export async function zip(files: OutFile[], name: string): Promise<OutFile> {
  const { zipSync } = await import("fflate");
  const entries: Record<string, Uint8Array> = {};
  for (const f of files) entries[f.name] = new Uint8Array(await f.blob.arrayBuffer());
  return { name, blob: new Blob([zipSync(entries, { level: 0 }) as BlobPart], { type: "application/zip" }) };
}

// Safari on iPhone refuses larger canvases.
const MAX_PIXELS = 16_000_000;

/** Draw one page as a picture, at so many dots per inch. */
export async function pageToCanvas(doc: PdfDoc, pageNumber: number, dpi: number): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  let scale = dpi / 72;
  const pixels = base.width * scale * base.height * scale;
  if (pixels > MAX_PIXELS) scale *= Math.sqrt(MAX_PIXELS / pixels);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  await page.render({ canvas, viewport, background: "#ffffff" }).promise;
  page.cleanup();
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: "image/jpeg" | "image/png", quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("canvas memory"))), type, quality)
  );
}

/** Free a canvas's memory straight away (phones run out quickly otherwise). */
export function freeCanvas(c: HTMLCanvasElement) {
  c.width = 0;
  c.height = 0;
}
