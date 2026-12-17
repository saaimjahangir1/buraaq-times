"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Clock } from "lucide-react";
import PostCard from "@/components/PostCard";
import { CATEGORIES, ContentType, Post, postHref } from "@/lib/types";

export default function PostIndex({ type, initialPosts }: { type: ContentType; initialPosts: Post[] }) {
  // The list is part of the page's HTML, so it shows before any JavaScript runs.
  // A ?category= link narrows it once the page is live (reading the address with
  // useSearchParams would instead leave the list out of the HTML entirely).
  const [active, setActive] = useState<string | null>(null);
  const [switched, setSwitched] = useState(false); // fade only when the reader changes section
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("category");
    if (wanted) setActive(CATEGORIES.find((c) => c.toLowerCase() === wanted.toLowerCase()) ?? null);
  }, []);

  const ofType = useMemo(() => initialPosts.filter((p) => p.type === type), [initialPosts, type]);
  const posts = useMemo(() => ofType.filter((p) => !active || p.category === active), [ofType, active]);
  // Only offer categories that have something in them.
  const cats = CATEGORIES.filter((c) => ofType.some((p) => p.category === c));
  const [lead, ...rest] = posts;

  const select = (c: string | null) => {
    setActive(c);
    setSwitched(true);
    const url = new URL(window.location.href);
    if (c) url.searchParams.set("category", c.toLowerCase());
    else url.searchParams.delete("category");
    window.history.replaceState(null, "", url.toString());
  };

  const chip = (on: boolean) =>
    `focus-ring shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
      on ? "bg-signal text-onsignal shadow-sm" : "bg-ink/[0.05] text-ink/65 hover:bg-ink/10 hover:text-ink dark:bg-white/[0.07] dark:text-white/65 dark:hover:bg-white/15 dark:hover:text-white"
    }`;

  return (
    <div className="mx-4 mb-20 md:mx-8">
      <header className="border-b border-ink/10 pb-6 dark:border-white/10">
        <h1 className="font-display text-[2.4rem] font-extrabold leading-none tracking-[-0.03em] text-ink dark:text-white sm:text-5xl">
          {active ?? (type === "news" ? "News" : "Articles")}
        </h1>
        <p className="mt-3 max-w-2xl font-serif text-[1.05rem] leading-relaxed text-ink/65 dark:text-white/60">
          {type === "news"
            ? "The latest reporting from Pakistan and around the world, newest first."
            : "Long reads, analysis and explainers from our writers."}
        </p>
      </header>

      <div role="tablist" aria-label="Filter by section" className="scrollbar-thin -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2 md:-mx-8 md:px-8">
        <button role="tab" aria-selected={!active} onClick={() => select(null)} className={chip(!active)}>
          All
        </button>
        {cats.map((c) => (
          <button key={c} role="tab" aria-selected={active === c} onClick={() => select(c)} className={chip(active === c)}>
            {c}
          </button>
        ))}
      </div>

      <div key={active ?? "all"} className={`mt-8 ${switched ? "animate-[fade-in_0.35s_ease-out]" : ""}`}>
        {lead ? (
          <Link
            href={postHref(lead)}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-strong focus-ring group grid overflow-hidden rounded-[1.75rem] md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-center"
          >
            <div className="relative aspect-video overflow-hidden bg-ink/5 dark:bg-white/5">
              <Image
                src={lead.heroImage}
                alt=""
                fill
                priority
                className="object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
                sizes="(max-width: 768px) 100vw, 55vw"
              />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <p className="kicker">{lead.category}</p>
              <h2 className="headline mt-2 text-2xl leading-tight text-ink dark:text-white sm:text-[2rem]">
                <span className="headline-link">{lead.title}</span>
              </h2>
              <p className="mt-3 line-clamp-3 font-serif text-[1.02rem] leading-relaxed text-ink/65 dark:text-white/60">{lead.summary}</p>
              <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink/50 dark:text-white/45">
                <span className="font-semibold text-ink/70 dark:text-white/70">{lead.author}</span>
                <span>{lead.date}</span>
                <span className="flex items-center gap-1">
                  <Clock size={11} aria-hidden="true" /> {lead.readTime}
                </span>
              </p>
            </div>
          </Link>
        ) : (
          <p className="py-20 text-center text-ink/50 dark:text-white/45">Nothing in this section yet. Check back soon.</p>
        )}

        {rest.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
