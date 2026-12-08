"use client";

import { Fragment } from "react";
import type { ArticleBlock, Inline, Mark } from "@/lib/article-blocks";
import { blockText, inlineText } from "@/lib/article-blocks";
import { pickDifficultWords } from "@/lib/vocab";
import DifficultWord from "./DifficultWord";

// Draws an article from its blocks (see lib/article-blocks.ts) with the
// formatting the writer chose in the CMS: headings, bold, italic, alignment,
// lists, quotes, links, images and tables. Difficult-word help still works
// inside formatted text, but not inside links or code.

const ALIGN: Record<string, string> = {
  center: "text-center",
  right: "text-right",
  // Justified text leaves wide gaps on narrow phone screens, so it only
  // applies from tablet width up.
  justify: "sm:text-justify sm:hyphens-auto",
};

function withVocab(text: string, difficult: Set<string>, sentence: string, key: string) {
  if (difficult.size === 0) return text;
  const pattern = new RegExp(`\\b(${[...difficult].map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "gi");
  return text.split(pattern).map((part, i) =>
    difficult.has(part.toLowerCase()) ? <DifficultWord key={`${key}-${i}`} word={part} sentence={sentence} /> : <Fragment key={`${key}-${i}`}>{part}</Fragment>
  );
}

function wrapMarks(node: React.ReactNode, marks: Mark[] | undefined, key: string): React.ReactNode {
  let out = node;
  for (const m of marks ?? []) {
    if (m === "b") out = <strong key={key} className="font-bold text-ink dark:text-white">{out}</strong>;
    else if (m === "i") out = <em key={key}>{out}</em>;
    else if (m === "u") out = <u key={key} className="underline decoration-1 underline-offset-[3px]">{out}</u>;
    else if (m === "s") out = <s key={key}>{out}</s>;
    else if (m === "mark") out = <mark key={key} className="rounded-sm bg-gold/30 px-0.5 text-inherit">{out}</mark>;
    else if (m === "code")
      out = (
        <code key={key} className="rounded bg-ink/[0.06] px-1.5 py-0.5 font-mono text-[0.86em] dark:bg-white/10">
          {out}
        </code>
      );
  }
  return out;
}

function Runs({ runs, vocab }: { runs: Inline[]; vocab: boolean }) {
  const sentence = inlineText(runs);
  const difficult = vocab ? pickDifficultWords(sentence) : new Set<string>();
  return (
    <>
      {runs.map((r, i) => {
        const key = String(i);
        if (r.t === "br") return <br key={key} />;
        if (r.href) {
          const external = /^https?:/i.test(r.href);
          return (
            <a
              key={key}
              href={r.href}
              title={r.label ? r.href : undefined}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="font-medium text-signal underline decoration-gold/50 decoration-1 underline-offset-[3px] transition [overflow-wrap:anywhere] hover:decoration-2"
            >
              {wrapMarks(r.label ?? r.text, r.marks, `${key}m`)}
            </a>
          );
        }
        const inCode = r.marks?.includes("code");
        return <Fragment key={key}>{wrapMarks(inCode ? r.text : withVocab(r.text, difficult, sentence, key), r.marks, `${key}m`)}</Fragment>;
      })}
    </>
  );
}

export function Block({ block, id }: { block: ArticleBlock; id?: string }) {
  switch (block.type) {
    case "p":
      return (
        <p id={id} className={`scroll-mt-28 ${block.align ? ALIGN[block.align] : ""}`}>
          <Runs runs={block.content} vocab />
        </p>
      );
    case "h2":
    case "h3":
    case "h4": {
      const Tag = block.type;
      const size = block.type === "h2" ? "text-[1.45em]" : block.type === "h3" ? "text-[1.22em]" : "text-[1.08em]";
      return (
        <Tag id={id} className={`headline scroll-mt-28 !mt-10 leading-snug text-ink dark:text-white ${size} ${block.align ? ALIGN[block.align] : ""}`}>
          <Runs runs={block.content} vocab={false} />
        </Tag>
      );
    }
    case "quote":
      return (
        <blockquote id={id} className="scroll-mt-28 border-l-4 border-gold py-1 pl-5 font-serif text-[1.08em] italic text-ink/80 dark:text-white/80">
          {block.paragraphs.map((p, i) => (
            <p key={i} className={i ? "mt-3" : ""}>
              <Runs runs={p} vocab />
            </p>
          ))}
        </blockquote>
      );
    case "ul":
    case "ol": {
      const Tag = block.type;
      return (
        <Tag
          id={id}
          {...(block.type === "ol" && block.start !== undefined ? { start: block.start } : {})}
          className={`scroll-mt-28 space-y-2 pl-6 marker:text-signal ${Tag === "ol" ? "list-decimal marker:font-bold" : "list-disc"}`}
        >
          {block.items.map((it, i) => (
            <li key={i} className="pl-1">
              <Runs runs={it} vocab />
            </li>
          ))}
        </Tag>
      );
    }
    case "hr":
      return <hr className="!my-10 mx-auto w-20 border-0 border-t-2 border-gold/60" />;
    case "img":
      return (
        <figure id={id} className="scroll-mt-28 !my-8">
          {/* Writers' images come from any host, so a plain <img> (next/image
              only optimises approved hosts). Lazy so long pieces load fast. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src} alt={block.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-2xl bg-ink/5 dark:bg-white/5" />
          {block.alt ? <figcaption className="mt-2 text-center text-[0.8em] text-ink/55 dark:text-white/50">{block.alt}</figcaption> : null}
        </figure>
      );
    case "table":
      return (
        <div id={id} className="scroll-mt-28 overflow-x-auto overscroll-x-contain rounded-2xl border border-ink/10 dark:border-white/10">
          <table className="w-full min-w-[28rem] border-collapse text-left text-[0.88em]">
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri} className={ri ? "border-t border-ink/10 dark:border-white/10" : ""}>
                  {row.cells.map((cell, ci) => {
                    const Cell = row.header ? "th" : "td";
                    return (
                      <Cell
                        key={ci}
                        className={`px-4 py-2.5 align-top ${row.header ? "bg-ink/[0.04] font-semibold text-ink dark:bg-white/[0.06] dark:text-white" : ""}`}
                      >
                        <Runs runs={cell} vocab={false} />
                      </Cell>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "pre":
      return (
        <pre id={id} className="scroll-mt-28 overflow-x-auto rounded-2xl bg-ink/[0.05] p-4 font-mono text-[0.82em] leading-relaxed dark:bg-white/[0.06]">
          <code>{block.text}</code>
        </pre>
      );
  }
}

/** "On this page": the article's headings, or (with no headings) its first paragraphs. */
export function tableOfContents(blocks: ArticleBlock[]): { index: number; label: string }[] {
  const headings = blocks.map((b, index) => ({ b, index })).filter(({ b }) => b.type === "h2" || b.type === "h3");
  if (headings.length >= 2) return headings.slice(0, 10).map(({ b, index }) => ({ index, label: blockText(b) }));
  return blocks
    .map((b, index) => ({ b, index }))
    .filter(({ b }) => b.type === "p")
    .slice(0, 8)
    .map(({ b, index }) => {
      const words = blockText(b).split(/\s+/).filter(Boolean);
      return { index, label: words.length > 4 ? `${words.slice(0, 4).join(" ")}…` : words.join(" ") || "Section" };
    });
}

/** Fallback for posts without blocks: plain paragraphs as blocks. */
export function paragraphsToBlocks(paragraphs: string[]): ArticleBlock[] {
  return paragraphs.map((p) => ({ type: "p", content: [{ t: "text", text: p }] }));
}
