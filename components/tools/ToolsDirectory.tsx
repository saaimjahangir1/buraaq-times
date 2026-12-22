"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search as SearchIcon, X } from "lucide-react";
import ToolCard, { ToolList, AccessBadge, type ToolCardData } from "./ToolCard";
import { wideCards } from "./ToolDemo";
import LeadPreview from "./LeadPreview";

interface CategoryData {
  slug: string;
  name: string;
  description: string;
}

export default function ToolsDirectory({
  tools,
  categories,
  featured,
  popular,
  comingSoon,
}: {
  tools: ToolCardData[];
  categories: CategoryData[];
  featured: string[];
  popular: string[];
  /** Names of categories whose tools are still being built. */
  comingSoon: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);

  // The featured tool: the first one an admin starred, else the Resume Builder (it
  // has its own picture), else the most used, else the first.
  const lead = bySlug.get(featured[0] ?? "") ?? bySlug.get("resume-builder") ?? bySlug.get(popular[0] ?? "") ?? tools[0];
  const live = categories
    .map((c) => ({ ...c, count: tools.filter((t) => t.categorySlug === c.slug).length }))
    .filter((c) => c.count);

  const q = query.trim().toLowerCase();
  const searching = Boolean(q);
  const shown = searching
    ? tools.filter((t) => `${t.name} ${t.description} ${t.categoryName}`.toLowerCase().includes(q))
    : tools.filter((t) => t.slug !== lead?.slug && (!category || t.categorySlug === category));
  const wide = wideCards(shown.map((t) => t.slug));
  const showLead = Boolean(lead) && !searching && (!category || lead!.categorySlug === category);

  // "/" jumps to the search box, as on many sites.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || el?.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {/* Opening: the question, and the search that answers it */}
      <section className="pt-2 sm:pt-10">
        <h1 className="headline text-[clamp(2.75rem,7.2vw,6.65rem)] leading-[0.98] tracking-[-0.035em] text-ink dark:text-white">
          <span className="block">What do you need</span> <span className="block">to get done?</span>
        </h1>
        <div className="mt-10 grid items-center gap-x-12 gap-y-6 lg:mt-14 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <label className="flex items-center gap-4 rounded-full border-2 border-ink/20 bg-white px-5 py-3.5 transition-colors focus-within:border-gold dark:border-white/20 dark:bg-charcoal dark:focus-within:border-gold sm:px-7 sm:py-5">
            <SearchIcon size={24} className="shrink-0 text-signal" aria-hidden="true" />
            <span className="sr-only">Search Buraaq Tools</span>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, e.g. resume or PDF"
              className="w-full min-w-0 bg-transparent font-display text-base font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink/55 dark:text-white dark:placeholder:text-white/55 sm:text-xl [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="focus-ring rounded-full p-1 text-ink/60 hover:text-ink dark:text-white/60 dark:hover:text-white">
                <X size={20} />
              </button>
            ) : (
              <kbd className="hidden shrink-0 rounded-md border border-ink/20 px-2 py-0.5 font-mono text-sm text-ink/60 dark:border-white/20 dark:text-white/55 lg:block">/</kbd>
            )}
          </label>
          <p className="font-serif text-[1.05rem] leading-relaxed text-ink/75 dark:text-white/70">
            Free tools from the Buraaq Times newsroom for everyday work: writing, documents, sums and study. Most of them work without an account.
          </p>
        </div>
      </section>

      <section className="mt-14 sm:mt-20" aria-label="Tools">
        {searching ? (
          <h2 className="headline mb-6 text-[1.6rem] text-ink dark:text-white" aria-live="polite">
            {shown.length ? `${shown.length} ${shown.length === 1 ? "tool matches" : "tools match"} “${query.trim()}”` : `Nothing matches “${query.trim()}” yet`}
          </h2>
        ) : live.length > 1 ? (
          <div role="group" aria-label="Show tools for" className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
            {[{ slug: null, name: "All tools", count: tools.length }, ...live].map((c) => {
              const on = category === c.slug;
              return (
                <button
                  key={c.slug ?? "all"}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCategory(c.slug)}
                  className={`focus-ring shrink-0 rounded-full border px-5 py-2.5 text-[0.95rem] font-semibold transition-colors ${
                    on
                      ? "border-gold bg-gold text-ink"
                      : "border-ink/20 bg-white/80 text-ink/75 hover:border-ink/50 dark:border-white/20 dark:bg-charcoal dark:text-white/75 dark:hover:border-white/50"
                  }`}
                >
                  {c.name} <span className={`ml-1 tabular-nums ${on ? "text-ink/75" : "text-ink/60 dark:text-white/55"}`}>{c.count}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        {searching && !shown.length ? (
          <p className="max-w-xl text-ink/70 dark:text-white/65">
            Try a shorter word, like “salary” or “resume”. {comingSoon.length ? "More tools are on the way, listed at the bottom of this page." : ""}
          </p>
        ) : searching ? (
          <ToolList tools={shown} />
        ) : (
          <ul key={category ?? "all"} className="grid animate-[fade-in_0.35s_ease-out] grid-flow-dense grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {showLead && lead ? (
              // The featured tool, with a picture of what it makes
              <li className="col-span-2 lg:row-span-2">
                <Link
                  href={lead.href}
                  className="focus-ring group relative flex h-full flex-col overflow-hidden rounded-3xl bg-navy p-6 text-white ring-1 ring-white/10 transition-transform duration-300 ease-out hover:-translate-y-1 sm:p-9"
                >
                  <span aria-hidden="true" className="mb-8 block transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
                    <LeadPreview slug={lead.slug} icon={lead.icon} />
                  </span>
                  <span className="headline mt-auto block text-[2rem] leading-[1.05] sm:text-[2.75rem]">{lead.name}</span>
                  <span className="mt-3 block max-w-md text-[1.02rem] leading-relaxed text-white/70">{lead.description}</span>
                  <span className="mt-6 flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center rounded-full bg-gold px-6 py-3 font-semibold text-ink transition group-hover:brightness-110">
                      Open {lead.name}
                    </span>
                    {lead.access === "PREMIUM" ? <AccessBadge access={lead.access} /> : <span className="text-sm font-medium text-white/70">Free</span>}
                  </span>
                </Link>
              </li>
            ) : null}
            {shown.map((t) => (
              <li key={t.slug} className={showLead && shown.length === 1 ? "col-span-2 lg:row-span-2" : wide.has(t.slug) ? "col-span-2" : ""}>
                <ToolCard tool={t} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Every category: open ones link to their page, the rest say so honestly */}
      <section className="mt-24 sm:mt-32">
        <h2 className="headline text-[2.1rem] leading-tight tracking-[-0.02em] text-ink dark:text-white sm:text-[3rem]">
          {comingSoon.length ? "Browse, and what’s next" : "Browse by category"}
        </h2>
        <ul className="mt-8 border-b border-ink/15 dark:border-white/15">
          {categories
            .map((c) => ({ ...c, count: live.find((l) => l.slug === c.slug)?.count ?? 0, soon: comingSoon.includes(c.name) }))
            .filter((c) => c.count || c.soon)
            .map((c) => {
              const row = (
                <>
                  <span className={`headline text-[1.45rem] leading-tight sm:text-[1.9rem] ${c.count ? "text-ink dark:text-white" : "text-ink/60 dark:text-white/55"}`}>{c.name}</span>
                  <span className="text-[0.97rem] leading-relaxed text-ink/70 dark:text-white/65">{c.description}</span>
                  <span className="flex items-center gap-2 text-sm font-semibold md:justify-end">
                    {c.count ? (
                      <span className="flex items-center gap-2 text-signal">
                        {c.count} {c.count === 1 ? "tool" : "tools"}
                        <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5" />
                      </span>
                    ) : (
                      <span className="text-ink/60 dark:text-white/55">On the way</span>
                    )}
                  </span>
                </>
              );
              const grid = "grid gap-x-10 gap-y-1.5 border-t border-ink/15 py-6 dark:border-white/15 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_8rem] md:items-center";
              return (
                <li key={c.slug}>
                  {c.count ? (
                    <Link href={`/tools/category/${c.slug}`} className={`${grid} focus-ring group transition-colors hover:border-gold dark:hover:border-gold`}>
                      {row}
                    </Link>
                  ) : (
                    <div className={grid}>{row}</div>
                  )}
                </li>
              );
            })}
        </ul>
      </section>
    </>
  );
}
