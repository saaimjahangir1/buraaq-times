"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search as SearchIcon, X } from "lucide-react";
import ToolCard, { type ToolCardData } from "./ToolCard";

interface CategoryData {
  slug: string;
  name: string;
  description: string;
}

/** Below this many tools, the featured / popular / recent rows would only repeat the same cards. */
const SECTIONS_FROM = 6;

function Grid({ tools }: { tools: ToolCardData[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((t) => (
        <ToolCard key={t.slug} tool={t} />
      ))}
    </div>
  );
}

function Section({ eyebrow, title, children, action }: { eyebrow: string; title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="mt-12">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">{eyebrow}</span>
          <h2 className="font-display text-2xl font-bold text-ink dark:text-white">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function ToolsDirectory({
  tools,
  categories,
  featured,
  popular,
  recent,
  initialCategory = "",
}: {
  tools: ToolCardData[];
  categories: CategoryData[];
  featured: string[];
  popular: string[];
  recent: string[];
  initialCategory?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const pick = (slugs: string[]) => slugs.map((s) => bySlug.get(s)).filter((t): t is ToolCardData => Boolean(t));

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      if (category && t.categorySlug !== category) return false;
      if (!q) return true;
      return t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.categoryName.toLowerCase().includes(q);
    });
  }, [tools, query, category]);

  const filtering = Boolean(query.trim() || category);
  const usedCategories = categories.filter((c) => tools.some((t) => t.categorySlug === c.slug));
  const showSections = !filtering && tools.length >= SECTIONS_FROM;

  return (
    <>
      {/* Search + category filters */}
      <div className="mt-8">
        <label className="glass-strong flex items-center gap-3 rounded-full px-5 py-3.5">
          <SearchIcon size={18} className="shrink-0 text-ink/40 dark:text-white/40" aria-hidden="true" />
          <span className="sr-only">Search tools</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools, e.g. PDF, GPA, resume…"
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink/40 dark:text-white dark:placeholder:text-white/40"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="focus-ring rounded-full p-1 text-ink/40 hover:bg-black/5 dark:text-white/40 dark:hover:bg-white/10">
              <X size={16} />
            </button>
          ) : null}
        </label>
        {usedCategories.length > 1 ? (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {[{ slug: "", name: "All" }, ...usedCategories].map((c) => (
              <button
                key={c.slug || "all"}
                type="button"
                aria-pressed={category === c.slug}
                onClick={() => setCategory(c.slug)}
                className={`focus-ring rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  category === c.slug ? "bg-signal text-white" : "bg-black/[0.05] text-ink/65 hover:bg-black/10 dark:bg-white/10 dark:text-white/65 dark:hover:bg-white/15"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {filtering ? (
        <Section eyebrow="Results" title={`${results.length} ${results.length === 1 ? "tool" : "tools"}`}>
          {results.length ? (
            <Grid tools={results} />
          ) : (
            <p className="glass rounded-glass p-6 text-sm text-ink/60 dark:text-white/60">
              No tools match that yet. More tools are on the way — try another word.
            </p>
          )}
        </Section>
      ) : showSections ? (
        <>
          {pick(featured).length ? (
            <Section eyebrow="Featured" title="Start here">
              <Grid tools={pick(featured).slice(0, 6)} />
            </Section>
          ) : null}
          {pick(popular).length ? (
            <Section eyebrow="Popular" title="Most used this month">
              <Grid tools={pick(popular).slice(0, 6)} />
            </Section>
          ) : null}
          {pick(recent).length ? (
            <Section eyebrow="New" title="Recently added">
              <Grid tools={pick(recent).slice(0, 6)} />
            </Section>
          ) : null}
          {usedCategories.map((c) => (
            <Section
              key={c.slug}
              eyebrow="Category"
              title={c.name}
              action={
                <Link href={`/tools/category/${c.slug}`} className="focus-ring rounded-full px-3 py-1.5 text-sm font-medium text-signal transition hover:bg-signal/10">
                  View all
                </Link>
              }
            >
              <Grid tools={tools.filter((t) => t.categorySlug === c.slug)} />
            </Section>
          ))}
        </>
      ) : (
        <Section eyebrow="All tools" title="Available now">
          <Grid tools={tools} />
        </Section>
      )}
    </>
  );
}
