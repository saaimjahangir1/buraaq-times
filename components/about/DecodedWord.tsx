"use client";

import { useEffect, useRef, useState } from "react";

// The TBT Decoded panel: a difficult subject arrives as a jumble of letters and
// settles into a readable word, then the next one does the same.

const LETTERS = "ABCDEFGHIKLMNOPRSTUVWXYZ0123456789#%&";

export default function DecodedWord({ words }: { words: string[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let index = 0;
    let timer = 0;

    const decode = (word: string, step: number) => {
      const solved = Math.floor(step / 2);
      if (solved >= word.length) {
        setText(word);
        index = (index + 1) % words.length;
        timer = window.setTimeout(() => decode(words[index], 0), 2600);
        return;
      }
      setText(
        word
          .split("")
          .map((c, i) => (i < solved || c === " " ? c : LETTERS[Math.floor(Math.random() * LETTERS.length)]))
          .join("")
      );
      timer = window.setTimeout(() => decode(word, step + 1), 38);
    };

    // Only while the panel is on screen.
    const io = new IntersectionObserver(([e]) => {
      window.clearTimeout(timer);
      if (e.isIntersecting) decode(words[index], 0);
      else setText(words[index]);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [words]);

  return (
    <span ref={ref} className="block">
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true" className="block min-h-[2.2em] font-mono font-medium leading-[1.1]">
        {text}
      </span>
    </span>
  );
}
