"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Copy, CornerUpLeft, Loader2, TriangleAlert, Undo2 } from "lucide-react";
import { compareWords } from "@/lib/text-diff";
import { MAX_WRITING_CHARS, TONES, WRITING_ACTIONS, type Tone, type WritingAction } from "@/lib/tools/writing";

const quiet =
  "focus-ring inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold text-ink/80 transition-colors hover:border-ink/50 hover:text-ink dark:border-white/20 dark:text-white/80 dark:hover:border-white/50 dark:hover:text-white";
const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

interface Answer {
  from: string;
  text: string;
  action: WritingAction;
}

export default function WritingAssistant({ slug }: { slug: string }) {
  const [text, setText] = useState("");
  const [action, setAction] = useState<WritingAction>("improve");
  const [tone, setTone] = useState<Tone>("formal");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [before, setBefore] = useState<string | null>(null);
  const [changes, setChanges] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [left, setLeft] = useState<{ used: number; limit: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const result = useRef<HTMLDivElement>(null);

  const pieces = useMemo(() => (answer && changes ? compareWords(answer.from, answer.text) : null), [answer, changes]);
  const tooLong = text.length > MAX_WRITING_CHARS;
  const chosen = WRITING_ACTIONS.find((a) => a.value === action)!;

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      const res = await fetch(`/api/tools/${slug}/run`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, action, ...(action === "tone" ? { tone } : {}) }),
      });
      const data = (await res.json().catch(() => ({}))) as { result?: string; error?: string; usage?: { used: number; limit: number } };
      if (data.usage) setLeft(data.usage);
      if (!res.ok || !data.result) throw new Error(data.error || "Something went wrong. Please try again.");
      setAnswer({ from: text.trim(), text: data.result, action });
      setChanges(action === "correct");
      setCopied(false);
      // On phones the answer is below the text; bring it into view.
      if (window.innerWidth < 1024) requestAnimationFrame(() => result.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
    } catch (e) {
      setProblem(e instanceof TypeError ? "Couldn't reach the server. Check your internet connection and try again." : (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!answer) return;
    try {
      await navigator.clipboard.writeText(answer.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setProblem("Your browser didn't allow copying. Select the text and copy it yourself.");
    }
  };

  return (
    <div className="matte overflow-hidden rounded-[2rem]">
      {/* What to do with the text */}
      <div className="border-b border-ink/10 p-4 dark:border-white/10 sm:px-8 sm:py-6">
        <div role="radiogroup" aria-label="What to do with your text" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {WRITING_ACTIONS.map((a) => (
            <button
              key={a.value}
              type="button"
              role="radio"
              aria-checked={action === a.value}
              onClick={() => setAction(a.value)}
              className={`focus-ring shrink-0 rounded-full border px-5 py-2.5 text-[0.95rem] font-semibold transition-colors ${
                action === a.value ? "border-gold bg-gold text-ink" : "border-ink/20 text-ink/75 hover:border-ink/50 dark:border-white/20 dark:text-white/75 dark:hover:border-white/50"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className="text-[0.95rem] text-ink/70 dark:text-white/65">{chosen.note}.</p>
          {action === "tone" ? (
            <div role="radiogroup" aria-label="Tone" className="flex flex-wrap gap-1.5">
              {TONES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={tone === t.value}
                  onClick={() => setTone(t.value)}
                  className={`focus-ring rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                    tone === t.value ? "bg-ink text-white dark:bg-white dark:text-ink" : "bg-ink/[0.06] text-ink/75 hover:bg-ink/[0.12] dark:bg-white/[0.08] dark:text-white/75 dark:hover:bg-white/15"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid lg:grid-cols-2">
        {/* The writer's text */}
        <div className="flex flex-col p-4 sm:p-8">
          <label htmlFor="wa-text" className="font-display text-lg font-bold text-ink dark:text-white">
            Your text
          </label>
          <textarea
            id="wa-text"
            dir="auto"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && text.trim() && !tooLong) void run();
            }}
            placeholder="Paste or write anything: an email, an application, a paragraph for an assignment. English, Urdu and Roman Urdu all work."
            className="mt-3 min-h-[17rem] w-full flex-1 resize-y bg-transparent font-serif text-[1.12rem] leading-[1.75] text-ink outline-none placeholder:text-ink/50 dark:text-white dark:placeholder:text-white/50 lg:min-h-[23rem]"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className={`text-sm tabular-nums ${tooLong ? "font-semibold text-red-700 dark:text-red-300" : "text-ink/65 dark:text-white/60"}`}>
              {tooLong
                ? `${(text.length - MAX_WRITING_CHARS).toLocaleString("en-US")} characters too long`
                : `${words(text).toLocaleString("en-US")} ${words(text) === 1 ? "word" : "words"}`}
            </p>
            {before !== null ? (
              <button
                type="button"
                className={quiet}
                onClick={() => {
                  setText(before);
                  setBefore(null);
                }}
              >
                <Undo2 size={15} aria-hidden="true" /> Bring back my text
              </button>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => void run()}
            disabled={busy || !text.trim() || tooLong}
            className="focus-ring mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-signal px-6 py-3.5 font-semibold text-onsignal transition hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45"
          >
            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : null}
            {busy ? "Working on it" : chosen.value === "tone" ? `Make it ${TONES.find((t) => t.value === tone)!.label.toLowerCase()}` : chosen.label}
          </button>
          {problem ? (
            <p role="alert" className="mt-4 flex items-start gap-2 text-[0.95rem] leading-relaxed text-red-700 dark:text-red-300">
              <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> {problem}
            </p>
          ) : null}
          {left && left.limit > 0 ? (
            <p className="mt-3 text-sm text-ink/65 dark:text-white/60">
              {Math.max(0, left.limit - left.used)} of {left.limit} free runs left today.
            </p>
          ) : null}
        </div>

        {/* The edited text */}
        <div
          ref={result}
          aria-live="polite"
          aria-busy={busy}
          className="flex scroll-mt-24 flex-col border-t border-ink/10 bg-ink/[0.025] p-4 dark:border-white/10 dark:bg-white/[0.025] sm:p-8 lg:border-l lg:border-t-0"
        >
          <div className="flex min-h-[1.75rem] flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-ink dark:text-white">Edited text</h2>
            {answer ? (
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink/75 dark:text-white/75">
                <input type="checkbox" checked={changes} onChange={(e) => setChanges(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--gold))] dark:[color-scheme:dark]" />
                Show changes
              </label>
            ) : null}
          </div>
          {answer ? (
            <>
              <div dir="auto" className={`mt-3 flex-1 whitespace-pre-wrap break-words font-serif text-[1.12rem] leading-[1.75] text-ink transition-opacity dark:text-white ${busy ? "opacity-40" : ""}`}>
                {changes && pieces
                  ? pieces.map((p, i) =>
                      p.kind === "same" ? (
                        <span key={i}>{p.text}</span>
                      ) : p.kind === "added" ? (
                        <ins key={i} className="rounded bg-gold/30 px-0.5 no-underline">
                          {p.text}
                        </ins>
                      ) : (
                        <del key={i} className="text-ink/55 decoration-red-600 dark:text-white/50 dark:decoration-red-400">
                          {p.text}
                        </del>
                      )
                    )
                  : answer.text}
              </div>
              {changes && !pieces ? <p className="mt-3 text-sm text-ink/65 dark:text-white/60">This text is too long to compare word by word.</p> : null}
              {answer.from === answer.text ? <p className="mt-3 text-sm font-semibold text-signal">Nothing needed changing.</p> : null}
              <p className="mt-4 text-sm tabular-nums text-ink/65 dark:text-white/60">
                {words(answer.text).toLocaleString("en-US")} words, from {words(answer.from).toLocaleString("en-US")}. Read it before you use it: AI can get things wrong.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => void copy()} className="focus-ring inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110">
                  {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  className={quiet}
                  onClick={() => {
                    setBefore(text);
                    setText(answer.text);
                    setAnswer(null);
                  }}
                >
                  <CornerUpLeft size={15} aria-hidden="true" /> Keep editing this
                </button>
              </div>
            </>
          ) : (
            <div className="mt-3 flex flex-1 flex-col justify-between gap-8">
              <p className="font-serif text-[1.12rem] leading-[1.75] text-ink/65 dark:text-white/60">{busy ? "Reading your text." : "The new version appears here, next to yours, so you can compare them."}</p>
              <p className="text-sm leading-relaxed text-ink/65 dark:text-white/60">
                Your text is sent to Google&apos;s Gemini AI to be edited, and Buraaq Times doesn&apos;t keep a copy. Please leave out passwords, ID card numbers and bank details.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
