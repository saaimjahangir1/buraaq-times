"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search as SearchIcon, X } from "lucide-react";
import { ToolList, AccessBadge, type ToolCardData } from "./ToolCard";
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
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);

  // The featured tool: the first one an admin starred, else the most used, else the first.
  const lead = bySlug.get(featured[0] ?? "") ?? bySlug.get(popular[0] ?? "") ?? tools[0];
  const rest = tools.filter((t) => t.slug !== lead?.slug);
  const sections = categories
    .map((c) => ({ ...c, tools: rest.filter((t) => t.categorySlug === c.slug) }))
    .filter((c) => c.tools.length);
  const suggestions = [...popular.map((s) => bySlug.get(s)).filter((t): t is ToolCardData => Boolean(t)), ...tools]
    .filter((t, i, all) => all.findIndex((x) => x.slug === t.slug) === i)
    .slice(0, 4);

  const q = query.trim().toLowerCase();
  const results = q
    ? tools.filter((t) => `${t.name} ${t.description} ${t.categoryName}`.toLowerCase().includes(q))
    : [];

  return (
    <>
      {/* Opening: the question, and the search that answers it */}
      <section className="grid gap-x-12 gap-y-8 pt-4 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
        <div>
        <h1 className="font-display text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-ink dark:text-white">
          What do you need
          <br className="hidden sm:block" /> to get done?
        </h1>
        <div className="mt-8 max-w-3xl">
          <label className="flex items-center gap-3 border-b-2 border-ink/15 pb-3 transition-colors focus-within:border-signal dark:border-white/15">
            <SearchIcon size={26} className="shrink-0 text-ink/35 dark:text-white/35" aria-hidden="true" />
            <span className="sr-only">Search Buraaq Tools</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, e.g. resume or PDF"
              className="w-full min-w-0 bg-transparent font-display text-xl font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink/30 dark:text-white dark:placeholder:text-white/30 sm:text-3xl"
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="focus-ring rounded-full p-1.5 text-ink/40 hover:bg-black/5 dark:text-white/40 dark:hover:bg-white/10">
                <X size={20} />
              </button>
            ) : null}
          </label>
          {suggestions.length > 1 ? (
            <p className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2 text-sm text-ink/55 dark:text-white/50">
              <span className="mr-1">Try</span>
              {suggestions.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => setQuery(t.name)}
                  className="focus-ring rounded-full border border-black/10 px-3 py-1 text-ink/75 transition-colors hover:border-signal hover:text-signal dark:border-white/15 dark:text-white/75"
                >
                  {t.name}
                </button>
              ))}
            </p>
          ) : null}
        </div>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink/60 dark:text-white/55 lg:pb-3">
          Free tools from the Buraaq Times newsroom for everyday work: writing, documents, sums and study. Most of them work without an account.
        </p>
      </section>

      {q ? (
        <section className="mt-10" aria-live="polite">
          <h2 className="mb-4 font-display text-xl font-bold text-ink dark:text-white">
            {results.length ? `${results.length} ${results.length === 1 ? "tool matches" : "tools match"} “${query.trim()}”` : `Nothing matches “${query.trim()}” yet`}
          </h2>
          {results.length ? (
            <ToolList tools={results} />
          ) : (
            <p className="max-w-xl text-ink/60 dark:text-white/55">
              Try a shorter word, like “PDF” or “resume”. {comingSoon.length ? "More tools are on the way, listed at the bottom of this page." : ""}
            </p>
          )}
        </section>
      ) : (
        <>
          {/* The featured tool, with a picture of what it makes */}
          {lead ? (
            <section className="glass-strong mt-12 grid items-center gap-8 rounded-[2rem] p-6 sm:p-10 md:grid-cols-[1.15fr_1fr]">
              <div>
                <p className="text-sm font-semibold text-signal">{lead.categoryName}</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.02em] text-ink dark:text-white sm:text-4xl">{lead.name}</h2>
                <p className="mt-3 max-w-md text-lg leading-relaxed text-ink/65 dark:text-white/65">{lead.description}</p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <Link href={lead.href} className="focus-ring inline-flex items-center rounded-full bg-signal px-6 py-3 font-semibold text-white shadow-glow transition hover:brightness-110 dark:text-black">
                    Open {lead.name}
                  </Link>
                  <AccessBadge access={lead.access} />
                </div>
              </div>
              <LeadPreview slug={lead.slug} icon={lead.icon} />
            </section>
          ) : null}

          {/* Everything else, grouped by what people are doing */}
          {sections.map((c) => (
            <section key={c.slug} className="mt-14">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-[-0.01em] text-ink dark:text-white">{c.name}</h2>
                  <p className="mt-1 max-w-xl text-sm text-ink/55 dark:text-white/50">{c.description}</p>
                </div>
                {c.tools.length + (lead?.categorySlug === c.slug ? 1 : 0) > 1 ? (
                  <Link href={`/tools/category/${c.slug}`} className="focus-ring rounded-full text-sm font-medium text-signal hover:underline">
                    All {c.tools.length + (lead?.categorySlug === c.slug ? 1 : 0)} tools
                  </Link>
                ) : null}
              </div>
              <ToolList tools={c.tools} />
            </section>
          ))}

          {comingSoon.length ? (
            <section className="mt-14 border-t border-black/10 pt-6 dark:border-white/10">
              <h2 className="font-display text-lg font-bold text-ink dark:text-white">More on the way</h2>
              <p className="mt-1 max-w-2xl text-ink/60 dark:text-white/55">
                We&apos;re building new tools for {comingSoon.length > 1 ? `${comingSoon.slice(0, -1).join(", ")} and ${comingSoon.at(-1)}` : comingSoon[0]}. Each one appears on this page when it&apos;s ready.
              </p>
            </section>
          ) : null}
        </>
      )}
    </>
  );
}
