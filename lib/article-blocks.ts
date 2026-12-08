// Turns the HTML the CMS editor saves (TipTap) into a small, typed list of
// blocks that the article page renders with React.
//
// Why not show the HTML directly? Rendering React elements from a fixed set
// of block and text styles means nothing a writer pastes (scripts, inline
// event handlers, odd styles, iframes) can ever reach a reader's browser, and
// the reading tools (difficult-word help, read aloud) keep working inside
// bold, italic, headings and lists.
//
// Kept: paragraphs and their alignment, headings, bold, italic, underline,
// strike-through, highlight, inline code, links, line breaks, bulleted and
// numbered lists, quotes, dividers, images, tables and code blocks.
// Everything else is reduced to its text.

export type Mark = "b" | "i" | "u" | "s" | "code" | "mark";
export type Align = "center" | "right" | "justify";

export type Inline =
  | { t: "text"; text: string; marks?: Mark[]; href?: string; /** shown instead of a long bare URL */ label?: string }
  | { t: "br" };

export type ArticleBlock =
  | { type: "p"; align?: Align; content: Inline[] }
  | { type: "h2" | "h3" | "h4"; align?: Align; content: Inline[] }
  | { type: "quote"; paragraphs: Inline[][] }
  | { type: "ul" | "ol"; items: Inline[][]; /** first number of a numbered list that continues an earlier one */ start?: number }
  | { type: "hr" }
  | { type: "img"; src: string; alt: string }
  | { type: "table"; rows: { header: boolean; cells: Inline[][] }[] }
  | { type: "pre"; text: string };

/* ---- A tiny HTML tree builder (TipTap output is regular, small HTML) ---- */

type Node = { tag: string; attrs: Record<string, string>; children: Node[] } | { text: string };
const isText = (n: Node): n is { text: string } => "text" in n;

const VOID = new Set(["br", "hr", "img", "input", "meta", "link", "col", "source", "wbr"]);
const DROP = new Set(["script", "style", "iframe", "object", "embed", "noscript", "template", "svg", "math", "form", "button", "select", "textarea"]);

const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", bull: "•", middot: "·", copy: "©", reg: "®", trade: "™",
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

function parseAttrs(src: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "");
  return attrs;
}

function buildTree(html: string): Node[] {
  const root: { tag: string; attrs: Record<string, string>; children: Node[] } = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  let dropDepth = 0; // inside <script> etc.
  const re = /<!--[\s\S]*?-->|<\/\s*([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)|</g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const [all, closeTag, openTag, attrSrc, text] = m;
    if (all.startsWith("<!--")) continue;
    if (closeTag) {
      const tag = closeTag.toLowerCase();
      if (DROP.has(tag)) {
        dropDepth = Math.max(0, dropDepth - 1);
        continue;
      }
      if (dropDepth) continue;
      const at = stack.map((n) => n.tag).lastIndexOf(tag);
      if (at > 0) stack.length = at; // close it and anything left open inside
      continue;
    }
    if (openTag) {
      const tag = openTag.toLowerCase();
      if (DROP.has(tag)) {
        if (!/\/\s*$/.test(attrSrc)) dropDepth++;
        continue;
      }
      if (dropDepth) continue;
      const node = { tag, attrs: parseAttrs(attrSrc), children: [] as Node[] };
      stack[stack.length - 1].children.push(node);
      if (!VOID.has(tag) && !/\/\s*$/.test(attrSrc)) stack.push(node);
      continue;
    }
    if (dropDepth) continue;
    const t = text ?? all; // a stray "<" is kept as text
    stack[stack.length - 1].children.push({ text: decodeEntities(t) });
  }
  return root.children;
}

/* ---- Links ---------------------------------------------------------------- */

/** Only web, mail and on-site links. Anything else (javascript:, data:) is dropped. */
export function safeHref(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const href = raw.trim();
  if (/^(https?:|mailto:)/i.test(href)) return unwrapRedirect(href);
  if (/^(\/(?!\/)|#)/.test(href)) return href;
  if (/^www\./i.test(href)) return `https://${href}`;
  return undefined;
}

/** Google's "google.com/url?q=…" redirect links point at the real page in q= or url=. */
function unwrapRedirect(href: string): string {
  try {
    const u = new URL(href);
    if (/(^|\.)google\.[a-z.]+$/i.test(u.hostname) && u.pathname === "/url") {
      const target = u.searchParams.get("q") || u.searchParams.get("url");
      if (target && /^https?:\/\//i.test(target)) return target;
    }
  } catch {
    /* not a full URL */
  }
  return href;
}

/** "https://www.example.com/quizzes/love-language?x=1" → "example.com/quizzes/love-language" */
export function shortLinkLabel(href: string, max = 44): string {
  let label = href;
  try {
    const u = new URL(href);
    label = u.hostname.replace(/^www\./, "") + (u.pathname === "/" ? "" : u.pathname.replace(/\/$/, ""));
  } catch {
    label = href.replace(/^https?:\/\//i, "");
  }
  return label.length > max ? `${label.slice(0, max - 1)}…` : label;
}

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi;

/** Turn bare URLs in plain text into links with short labels. */
function autolink(run: Extract<Inline, { t: "text" }>): Inline[] {
  if (run.href || !URL_RE.test(run.text)) return [run];
  URL_RE.lastIndex = 0;
  const out: Inline[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = URL_RE.exec(run.text))) {
    let url = m[0];
    const trail = /[.,;:!?)\]'"]+$/.exec(url); // keep sentence punctuation outside the link
    if (trail) url = url.slice(0, -trail[0].length);
    const href = safeHref(url);
    if (!href) continue;
    if (m.index > last) out.push({ ...run, text: run.text.slice(last, m.index) });
    out.push({ ...run, text: url, href, label: shortLinkLabel(href) });
    last = m.index + url.length;
  }
  if (last < run.text.length) out.push({ ...run, text: run.text.slice(last) });
  return out;
}

/* ---- Inline content ------------------------------------------------------- */

const MARK_OF: Record<string, Mark> = { strong: "b", b: "b", em: "i", i: "i", u: "u", s: "s", strike: "s", del: "s", code: "code", mark: "mark" };

function inlines(nodes: Node[], marks: Mark[] = [], href?: string, out: Inline[] = []): Inline[] {
  for (const n of nodes) {
    if (isText(n)) {
      if (n.text) out.push({ t: "text", text: n.text, ...(marks.length ? { marks } : {}), ...(href ? { href } : {}) });
      continue;
    }
    if (n.tag === "br") {
      out.push({ t: "br" });
      continue;
    }
    if (n.tag === "img" || n.tag === "hr") continue;
    const mark = MARK_OF[n.tag];
    const nextMarks = mark && !marks.includes(mark) ? [...marks, mark] : marks;
    // Some editors write bold/italic as inline styles.
    const style = (n.attrs.style || "").toLowerCase();
    const styled = [...nextMarks];
    if (/font-weight\s*:\s*(bold|[6-9]00)/.test(style) && !styled.includes("b")) styled.push("b");
    if (/font-style\s*:\s*italic/.test(style) && !styled.includes("i")) styled.push("i");
    const nextHref = n.tag === "a" ? safeHref(n.attrs.href) ?? href : href;
    inlines(n.children, styled, nextHref, out);
  }
  return out;
}

const sameMarks = (a?: Mark[], b?: Mark[]) => (a ?? []).join() === (b ?? []).join();

/** Collapse whitespace like a browser, merge neighbouring runs, link bare URLs, trim the ends. */
function tidy(runs: Inline[]): Inline[] {
  const merged: Inline[] = [];
  for (const r of runs) {
    if (r.t === "text") {
      const text = r.text.replace(/[\s ]+/g, " ");
      const prev = merged[merged.length - 1];
      if (prev && prev.t === "text" && prev.href === r.href && sameMarks(prev.marks, r.marks) && !prev.label) {
        prev.text += text;
        continue;
      }
      merged.push({ ...r, text });
    } else merged.push(r);
  }
  // No double spaces across run boundaries, no spaces around line breaks.
  for (let i = 1; i < merged.length; i++) {
    const a = merged[i - 1];
    const b = merged[i];
    if (a.t === "text" && b.t === "text" && a.text.endsWith(" ") && b.text.startsWith(" ")) b.text = b.text.slice(1);
    if (a.t === "br" && b.t === "text") b.text = b.text.replace(/^ /, "");
    if (a.t === "text" && b.t === "br") a.text = a.text.replace(/ $/, "");
  }
  while (merged.length && merged[0].t === "br") merged.shift();
  while (merged.length && merged[merged.length - 1].t === "br") merged.pop();
  const first = merged[0];
  const last = merged[merged.length - 1];
  if (first?.t === "text") first.text = first.text.replace(/^ /, "");
  if (last?.t === "text") last.text = last.text.replace(/ $/, "");
  return merged
    .filter((r) => r.t === "br" || r.text.length > 0)
    .flatMap((r) => (r.t === "text" ? autolink(r) : [r]))
    .map((r) =>
      // A link whose visible text is the address itself gets a short label.
      r.t === "text" && r.href && !r.label && /^\s*(https?:\/\/|www\.)\S+\s*$/i.test(r.text) ? { ...r, label: shortLinkLabel(r.href) } : r
    );
}

export function inlineText(runs: Inline[]): string {
  return runs.map((r) => (r.t === "br" ? " " : r.text)).join("").replace(/\s+/g, " ").trim();
}

/* ---- Blocks --------------------------------------------------------------- */

function alignOf(attrs: Record<string, string>): Align | undefined {
  const m = /text-align\s*:\s*(center|right|justify)/i.exec(attrs.style || "") || /^(center|right|justify)$/i.exec(attrs.align || "");
  return m ? (m[1].toLowerCase() as Align) : undefined;
}

const BLOCK_TAGS = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "blockquote", "hr", "img", "table", "pre", "div", "section", "article", "figure", "figcaption", "header", "footer", "main", "aside", "thead", "tbody", "tfoot", "tr", "td", "th"]);
const isBlockNode = (n: Node) => !isText(n) && BLOCK_TAGS.has(n.tag);

function listItems(list: { children: Node[] }): Inline[][] {
  const items: Inline[][] = [];
  for (const li of list.children) {
    if (isText(li)) {
      const runs = tidy(inlines([li]));
      if (runs.length) items.push(runs);
      continue;
    }
    if (li.tag === "ul" || li.tag === "ol") {
      items.push(...listItems(li)); // nested lists are flattened into the same list
      continue;
    }
    const own: Node[] = [];
    const nested: Node[] = [];
    for (const c of li.children) (!isText(c) && (c.tag === "ul" || c.tag === "ol") ? nested : own).push(c);
    // <li><p>a</p><p>b</p></li> → "a", line break, "b"
    const parts: Inline[] = [];
    for (const c of own) {
      const runs = tidy(inlines([c]));
      if (!runs.length) continue;
      if (parts.length && !isText(c) && isBlockNode(c)) parts.push({ t: "br" });
      parts.push(...runs);
    }
    if (parts.length) items.push(tidy(parts));
    for (const n of nested) if (!isText(n)) items.push(...listItems(n));
  }
  return items;
}

function tableRows(table: { children: Node[] }): { header: boolean; cells: Inline[][] }[] {
  const rows: { header: boolean; cells: Inline[][] }[] = [];
  const visit = (nodes: Node[], inHead: boolean) => {
    for (const n of nodes) {
      if (isText(n)) continue;
      if (n.tag === "thead") visit(n.children, true);
      else if (n.tag === "tbody" || n.tag === "tfoot") visit(n.children, false);
      else if (n.tag === "tr") {
        const cells = n.children.filter((c): c is Exclude<Node, { text: string }> => !isText(c) && (c.tag === "td" || c.tag === "th"));
        if (!cells.length) continue;
        rows.push({ header: inHead || cells.every((c) => c.tag === "th"), cells: cells.map((c) => tidy(inlines(c.children))) });
      }
    }
  };
  visit(table.children, false);
  return rows;
}

function toBlocks(nodes: Node[], out: ArticleBlock[] = []): ArticleBlock[] {
  let pending: Node[] = []; // loose inline content between blocks
  const flush = () => {
    const runs = tidy(inlines(pending));
    if (runs.length) out.push({ type: "p", content: runs });
    pending = [];
  };

  for (const n of nodes) {
    if (isText(n) || !isBlockNode(n)) {
      pending.push(n);
      continue;
    }
    flush();
    const tag = n.tag;
    if (tag === "p") {
      // A paragraph that only holds an image is shown as the image.
      const only = n.children.filter((c) => !(isText(c) && !c.text.trim()));
      if (only.length === 1 && !isText(only[0]) && only[0].tag === "img") {
        toBlocks(only, out);
        continue;
      }
      const runs = tidy(inlines(n.children));
      if (runs.length) out.push({ type: "p", align: alignOf(n.attrs), content: runs });
    } else if (/^h[1-6]$/.test(tag)) {
      const runs = tidy(inlines(n.children));
      if (!runs.length) continue;
      const level = Number(tag[1]);
      // The page title is the only <h1>, so the body starts at h2.
      const type = level <= 2 ? "h2" : level === 3 ? "h3" : "h4";
      out.push({ type, align: alignOf(n.attrs), content: runs });
    } else if (tag === "ul" || tag === "ol") {
      const items = listItems(n);
      // Numbered points split up by paragraphs are saved as separate lists
      // with start="2", start="3"…, so keep counting from there.
      const start = tag === "ol" ? parseInt(n.attrs.start ?? "", 10) : NaN;
      if (items.length) out.push({ type: tag, items, ...(Number.isFinite(start) && start !== 1 ? { start } : {}) });
    } else if (tag === "blockquote") {
      const inner = toBlocks(n.children, []);
      const paragraphs = inner
        .map((b) => ("content" in b ? b.content : b.type === "ul" || b.type === "ol" ? b.items.flatMap((it, i) => (i ? [{ t: "br" } as Inline, ...it] : it)) : []))
        .filter((p) => p.length);
      if (paragraphs.length) out.push({ type: "quote", paragraphs });
    } else if (tag === "hr") {
      out.push({ type: "hr" });
    } else if (tag === "img") {
      const src = safeHref(n.attrs.src);
      if (src && !src.startsWith("#") && !src.startsWith("mailto:")) out.push({ type: "img", src, alt: n.attrs.alt || "" });
    } else if (tag === "table") {
      const rows = tableRows(n);
      if (rows.length) out.push({ type: "table", rows });
    } else if (tag === "pre") {
      const text = inlineTextRaw(n.children).replace(/\n+$/, "");
      if (text.trim()) out.push({ type: "pre", text });
    } else {
      // div, section, figure, li/tr outside their parents…: look inside.
      toBlocks(n.children, out);
    }
  }
  flush();
  return out;
}

function inlineTextRaw(nodes: Node[]): string {
  return nodes.map((n) => (isText(n) ? n.text : n.tag === "br" ? "\n" : inlineTextRaw(n.children))).join("");
}

/** The article body as typed blocks. Empty paragraphs (spacers) are dropped. */
export function htmlToBlocks(html: string): ArticleBlock[] {
  if (!html) return [];
  return toBlocks(buildTree(html));
}

/** Plain text of a block, for the "On this page" list and labels. */
export function blockText(b: ArticleBlock): string {
  if ("content" in b) return inlineText(b.content);
  if (b.type === "quote") return b.paragraphs.map(inlineText).join(" ");
  if (b.type === "ul" || b.type === "ol") return b.items.map(inlineText).join(" ");
  if (b.type === "table") return b.rows.map((r) => r.cells.map(inlineText).join(" ")).join(" ");
  if (b.type === "pre") return b.text;
  return "";
}
