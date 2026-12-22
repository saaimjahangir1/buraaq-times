// Copies the PDF reader (pdf.js, by Mozilla) from node_modules into
// public/pdfjs, where the PDF tools load it from. It isn't bundled with the
// site's own code because it is large and only those tools need it, and it isn't
// kept in Git because it's a copy. Runs on "npm install" and "npm run build".
import { cpSync, mkdirSync, readFileSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "node_modules/pdfjs-dist");
const to = join(root, "public/pdfjs");

if (!existsSync(from)) {
  console.error('copy-pdfjs: pdfjs-dist is not installed. Run "npm install" first.');
  process.exit(1);
}

// The address of the files carries the version, so browsers never mix an old
// cached part with a new one. It must match what is installed.
const installed = JSON.parse(readFileSync(join(from, "package.json"), "utf8")).version;
const used = readFileSync(join(root, "lib/pdf/engine.ts"), "utf8").match(/PDFJS_VERSION = "([^"]+)"/)?.[1];
if (installed !== used) {
  console.error(`copy-pdfjs: pdfjs-dist ${installed} is installed but lib/pdf/engine.ts says ${used}. Update PDFJS_VERSION.`);
  process.exit(1);
}

rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
// The "legacy" build also works on older phones.
for (const f of ["pdf.min.mjs", "pdf.worker.min.mjs"]) cpSync(join(from, "legacy/build", f), join(to, f));
// Extra data some PDFs need: Asian text, standard fonts, scanned-image formats.
for (const d of ["cmaps", "standard_fonts", "wasm", "iccs"]) cpSync(join(from, d), join(to, d), { recursive: true });
cpSync(join(from, "LICENSE"), join(to, "LICENSE"));
console.log(`copy-pdfjs: PDF reader ${installed} ready in public/pdfjs`);
