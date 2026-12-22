"use client";

import type { PDFDict as Dict, PDFDocument as PdfLibDoc, PDFRawStream as RawStream, PDFRef } from "pdf-lib";
import { PdfProblem, breathe, canvasToBlob, freeCanvas, pageToCanvas, type OutFile, type PdfDoc } from "./engine";

// What the PDF tools do to files. All of it happens in the browser.

const lib = () => import("pdf-lib");
export type Progress = (done: number, total: number) => void;

const MADE_BY = "Buraaq Tools (buraaqtimes.com)";

async function load(file: Blob): Promise<PdfLibDoc> {
  const { PDFDocument } = await lib();
  return PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
}

async function save(doc: PdfLibDoc): Promise<Blob> {
  doc.setProducer(MADE_BY);
  return new Blob([(await doc.save()) as BlobPart], { type: "application/pdf" });
}

/** A new PDF holding these pages (numbered from 1), in this order. */
async function pick(source: PdfLibDoc, pages: number[]): Promise<Blob> {
  const { PDFDocument } = await lib();
  const out = await PDFDocument.create();
  const copied = await out.copyPages(source, pages.map((p) => p - 1));
  copied.forEach((p) => out.addPage(p));
  const title = source.getTitle();
  if (title) out.setTitle(title);
  return save(out);
}

export async function mergePdfs(files: File[], onStep: Progress): Promise<Blob> {
  const { PDFDocument } = await lib();
  const out = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    onStep(i, files.length);
    await breathe();
    try {
      const src = await load(files[i]);
      (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
    } catch (e) {
      // Say which of the files is the problem.
      const { explain } = await import("./engine");
      throw new PdfProblem(explain(e, files[i].name));
    }
  }
  onStep(files.length, files.length);
  return save(out);
}

export async function extractPages(file: File, pages: number[]): Promise<Blob> {
  return pick(await load(file), pages);
}

export async function splitPdf(file: File, groups: { pages: number[]; name: string }[], onStep: Progress): Promise<OutFile[]> {
  const src = await load(file);
  const out: OutFile[] = [];
  for (let i = 0; i < groups.length; i++) {
    onStep(i, groups.length);
    await breathe();
    out.push({ name: groups[i].name, blob: await pick(src, groups[i].pages) });
  }
  onStep(groups.length, groups.length);
  return out;
}

/** `turns` holds, for each page, how far to turn it: 0, 90, 180 or 270 degrees clockwise. */
export async function rotatePdf(file: File, turns: number[]): Promise<Blob> {
  const { degrees } = await lib();
  const doc = await load(file);
  doc.getPages().forEach((p, i) => {
    if (turns[i]) p.setRotation(degrees((p.getRotation().angle + turns[i]) % 360));
  });
  return save(doc);
}

/* ---- Pictures to PDF ----------------------------------------------------- */

export interface ImageOptions {
  paper: "a4" | "letter" | "fit";
  margin: "none" | "small" | "wide";
}

const PAPER = { a4: [595.28, 841.89], letter: [612, 792] } as const;
const MARGIN = { none: 0, small: 24, wide: 54 } as const;
const MAX_SIDE = 3000;

/** Phone photos carry a "turn me" note that PDFs ignore. 1 means no turn is needed. */
function jpegTurn(bytes: Uint8Array): number {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return 1;
  let at = 2;
  while (at + 10 < v.byteLength) {
    const marker = v.getUint16(at);
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) return 1;
    const length = v.getUint16(at + 2);
    if (marker === 0xffe1 && v.getUint32(at + 4) === 0x45786966) {
      const tiff = at + 10;
      if (tiff + 8 > v.byteLength) return 1;
      const little = v.getUint16(tiff) === 0x4949;
      const dir = tiff + v.getUint32(tiff + 4, little);
      if (dir + 2 > v.byteLength) return 1;
      const entries = v.getUint16(dir, little);
      for (let i = 0; i < entries && dir + 14 + i * 12 <= v.byteLength; i++) {
        if (v.getUint16(dir + 2 + i * 12, little) === 0x0112) return v.getUint16(dir + 10 + i * 12, little);
      }
      return 1;
    }
    at += 2 + length;
  }
  return 1;
}

/** Any picture the browser can open, the right way up, as a JPEG on white. */
async function redraw(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await canvasToBlob(canvas, "image/jpeg", 0.9);
  freeCanvas(canvas);
  return blob;
}

export async function imagesToPdf(files: File[], opts: ImageOptions, onStep: Progress): Promise<Blob> {
  const { PDFDocument } = await lib();
  const doc = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    onStep(i, files.length);
    await breathe();
    const file = files[i];
    let image;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
      const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
      // Put the original in untouched when possible, so nothing loses quality.
      if (isJpeg && jpegTurn(bytes) === 1 && bytes.length < 4_000_000) image = await doc.embedJpg(bytes);
      else if (isPng && bytes.length < 3_000_000) image = await doc.embedPng(bytes);
      else image = await doc.embedJpg(await (await redraw(file)).arrayBuffer());
    } catch {
      throw new PdfProblem(
        /\.hei[cf]$/i.test(file.name)
          ? `Your browser can't open “${file.name}” (an iPhone HEIC photo). Open this page in Safari, or save the photo as JPG first.`
          : `“${file.name}” couldn't be opened as a picture. Use JPG, PNG or WebP files.`
      );
    }
    const gap = MARGIN[opts.margin];
    let w: number;
    let h: number;
    if (opts.paper === "fit") {
      // About 150 dots per inch.
      w = image.width * 0.48 + gap * 2;
      h = image.height * 0.48 + gap * 2;
    } else {
      const [short, long] = PAPER[opts.paper];
      [w, h] = image.width > image.height ? [long, short] : [short, long];
    }
    const page = doc.addPage([w, h]);
    const fit = Math.min((w - gap * 2) / image.width, (h - gap * 2) / image.height);
    const iw = image.width * fit;
    const ih = image.height * fit;
    page.drawImage(image, { x: (w - iw) / 2, y: (h - ih) / 2, width: iw, height: ih });
  }
  onStep(files.length, files.length);
  return save(doc);
}

/* ---- Compress ------------------------------------------------------------ */

export type Strength = "light" | "balanced" | "strong";
const PICTURES = {
  light: { side: 2400, quality: 0.82 },
  balanced: { side: 1600, quality: 0.68 },
  strong: { side: 1100, quality: 0.5 },
} as const;
const PAGES = {
  light: { dpi: 170, quality: 0.75 },
  balanced: { dpi: 130, quality: 0.62 },
  strong: { dpi: 100, quality: 0.5 },
} as const;

/** Undo the PNG-style row filters many programs use before compressing a picture. */
function unfilter(data: Uint8Array, width: number, height: number, channels: number): Uint8Array | null {
  const row = width * channels;
  if (data.length < (row + 1) * height) return null;
  const out = new Uint8Array(row * height);
  for (let y = 0; y < height; y++) {
    const kind = data[y * (row + 1)];
    const from = y * (row + 1) + 1;
    const to = y * row;
    for (let x = 0; x < row; x++) {
      const left = x >= channels ? out[to + x - channels] : 0;
      const up = y ? out[to + x - row] : 0;
      let add = 0;
      if (kind === 1) add = left;
      else if (kind === 2) add = up;
      else if (kind === 3) add = (left + up) >> 1;
      else if (kind === 4) {
        const corner = y && x >= channels ? out[to + x - row - channels] : 0;
        const p = left + up - corner;
        const a = Math.abs(p - left);
        const b = Math.abs(p - up);
        const c = Math.abs(p - corner);
        add = a <= b && a <= c ? left : b <= c ? up : corner;
      } else if (kind !== 0) return null;
      out[to + x] = data[from + x] + add;
    }
  }
  return out;
}

/**
 * Makes a PDF smaller by shrinking the pictures inside it. Text, links and
 * layout stay exactly as they are. Pictures in unusual formats are left alone.
 */
export async function compressPdf(file: File, strength: Strength, onStep: Progress): Promise<Blob> {
  const { PDFName, PDFNumber, PDFArray, PDFDict, PDFRawStream, PDFBool, decodePDFRawStream } = await lib();
  const doc = await load(file);
  const ctx = doc.context;
  const N = (s: string) => PDFName.of(s);
  const { side, quality } = PICTURES[strength];

  const all = ctx.enumerateIndirectObjects();
  // Transparency masks must keep their exact values, so they're not touched.
  const masks = new Set<string>();
  for (const [, o] of all) {
    if (!(o instanceof PDFRawStream)) continue;
    for (const k of ["SMask", "Mask"]) {
      const ref = o.dict.get(N(k));
      if (ref && !(ref instanceof PDFArray)) masks.add(ref.toString());
    }
  }

  /** How many colours each dot has: 3 (RGB), 1 (grey) or 0 when it's something we leave alone. */
  const channelsOf = (dict: Dict): number => {
    const cs = ctx.lookup(dict.get(N("ColorSpace")));
    if (cs === N("DeviceRGB") || cs === N("CalRGB")) return 3;
    if (cs === N("DeviceGray") || cs === N("CalGray")) return 1;
    if (cs instanceof PDFArray) {
      const kind = ctx.lookup(cs.get(0));
      if (kind === N("CalRGB")) return 3;
      if (kind === N("CalGray")) return 1;
      if (kind === N("ICCBased")) {
        const profile = ctx.lookup(cs.get(1));
        const n = profile instanceof PDFRawStream ? ctx.lookup(profile.dict.get(N("N"))) : undefined;
        const count = n instanceof PDFNumber ? n.asNumber() : 0;
        return count === 3 || count === 1 ? count : 0;
      }
    }
    return 0;
  };

  const pictures = all.filter(
    (x): x is [PDFRef, RawStream] =>
      x[1] instanceof PDFRawStream && x[1].dict.get(N("Subtype")) === N("Image") && !masks.has(x[0].toString())
  );

  for (let i = 0; i < pictures.length; i++) {
    onStep(i, pictures.length);
    await breathe();
    const [ref, img] = pictures[i];
    const d = img.dict;
    const num = (k: string) => {
      const v = ctx.lookup(d.get(N(k)));
      return v instanceof PDFNumber ? v.asNumber() : 0;
    };
    const w = num("Width");
    const h = num("Height");
    if (w * h < 10_000 || img.contents.length < 8_000) continue;
    if (d.get(N("Decode")) || ctx.lookup(d.get(N("Mask"))) instanceof PDFArray || ctx.lookup(d.get(N("ImageMask"))) === PDFBool.True) continue;
    const channels = channelsOf(d);
    if (!channels || num("BitsPerComponent") !== 8) continue;
    let filter = ctx.lookup(d.get(N("Filter")));
    if (filter instanceof PDFArray) filter = filter.size() === 1 ? ctx.lookup(filter.get(0)) : undefined;

    try {
      let bitmap: ImageBitmap | null = null;
      if (filter === N("DCTDecode")) {
        bitmap = await createImageBitmap(new Blob([img.contents as BlobPart], { type: "image/jpeg" }), { imageOrientation: "none" });
      } else if (filter === N("FlateDecode")) {
        let raw: Uint8Array | null = decodePDFRawStream(img).decode();
        let parms = ctx.lookup(d.get(N("DecodeParms")));
        if (parms instanceof PDFArray) parms = ctx.lookup(parms.get(0));
        const pred = parms instanceof PDFDict ? ctx.lookup(parms.get(N("Predictor"))) : undefined;
        const predictor = pred instanceof PDFNumber ? pred.asNumber() : 1;
        if (predictor >= 10) raw = unfilter(raw, w, h, channels);
        else if (predictor !== 1) raw = null;
        if (!raw || raw.length < w * h * channels) continue;
        const rgba = new ImageData(w, h);
        for (let p = 0, q = 0; q < rgba.data.length; q += 4) {
          const a = raw[p++];
          rgba.data[q] = a;
          rgba.data[q + 1] = channels === 3 ? raw[p++] : a;
          rgba.data[q + 2] = channels === 3 ? raw[p++] : a;
          rgba.data[q + 3] = 255;
        }
        bitmap = await createImageBitmap(rgba);
      }
      if (!bitmap) continue;

      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const c = canvas.getContext("2d")!;
      c.imageSmoothingQuality = "high";
      c.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const jpeg = new Uint8Array(await (await canvasToBlob(canvas, "image/jpeg", quality)).arrayBuffer());
      // Only worth it when clearly smaller.
      if (jpeg.length < img.contents.length * 0.92) {
        const dict = d.clone(ctx);
        dict.delete(N("DecodeParms"));
        dict.set(N("Filter"), N("DCTDecode"));
        dict.set(N("ColorSpace"), N("DeviceRGB"));
        dict.set(N("BitsPerComponent"), PDFNumber.of(8));
        dict.set(N("Width"), PDFNumber.of(canvas.width));
        dict.set(N("Height"), PDFNumber.of(canvas.height));
        dict.set(N("Length"), PDFNumber.of(jpeg.length));
        ctx.assign(ref, PDFRawStream.of(dict, jpeg));
      }
      freeCanvas(canvas);
    } catch {
      // A picture the browser can't read: keep the original.
    }
  }
  onStep(pictures.length, pictures.length);

  // Page instructions some programs leave uncompressed.
  for (const [ref, o] of all) {
    if (o instanceof PDFRawStream && !o.dict.get(N("Filter")) && !o.dict.get(N("Subtype")) && o.contents.length > 500) {
      ctx.assign(ref, ctx.flateStream(o.contents, Object.fromEntries(o.dict.entries().filter(([k]) => k !== N("Length")).map(([k, v]) => [k.decodeText(), v]))));
    }
  }
  return save(doc);
}

/** The strongest way to shrink a PDF: every page becomes one picture. Text can't be selected afterwards. */
export async function flattenPdf(source: PdfDoc, strength: Strength, onStep: Progress): Promise<Blob> {
  const { PDFDocument } = await lib();
  const { dpi, quality } = PAGES[strength];
  const out = await PDFDocument.create();
  for (let n = 1; n <= source.numPages; n++) {
    onStep(n - 1, source.numPages);
    await breathe();
    const canvas = await pageToCanvas(source, n, dpi);
    const view = (await source.getPage(n)).getViewport({ scale: 1 });
    const jpg = await out.embedJpg(await (await canvasToBlob(canvas, "image/jpeg", quality)).arrayBuffer());
    freeCanvas(canvas);
    out.addPage([view.width, view.height]).drawImage(jpg, { x: 0, y: 0, width: view.width, height: view.height });
  }
  onStep(source.numPages, source.numPages);
  return save(out);
}
