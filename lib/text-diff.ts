/** One piece of a comparison: kept, added or removed. */
export interface Piece {
  kind: "same" | "added" | "removed";
  text: string;
}

/** Compares two texts word by word. Returns null when they're too long to compare quickly. */
export function compareWords(before: string, after: string): Piece[] | null {
  const a = before.match(/\s+|[^\s]+/g) ?? [];
  const b = after.match(/\s+|[^\s]+/g) ?? [];
  if (a.length * b.length > 6_000_000) return null;
  // Longest run of words both texts share, worked out from the end.
  const w = b.length + 1;
  const best = new Uint16Array((a.length + 1) * w);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      best[i * w + j] = a[i] === b[j] ? best[(i + 1) * w + j + 1] + 1 : Math.max(best[(i + 1) * w + j], best[i * w + j + 1]);
    }
  }
  const out: Piece[] = [];
  const push = (kind: Piece["kind"], text: string) => {
    const last = out[out.length - 1];
    if (last?.kind === kind) last.text += text;
    else out.push({ kind, text });
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      push("same", a[i++]);
      j++;
    } else if (i < a.length && (j >= b.length || best[(i + 1) * w + j] >= best[i * w + j + 1])) push("removed", a[i++]);
    else push("added", b[j++]);
  }
  return out;
}
