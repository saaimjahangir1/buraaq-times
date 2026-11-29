import Link from "next/link";
import { Check, ChevronRight, ChevronDown } from "lucide-react";
import type { Post } from "@/lib/types";
import ToolIcon from "./ToolIcon";
import { ToolList, AccessBadge, type ToolCardData } from "./ToolCard";
import PostCard from "@/components/PostCard";

// The page every tool shares: the working tool first, then how to use it,
// features, FAQs, related tools and related Buraaq Times stories.

export interface ToolPageData {
  slug: string;
  name: string;
  intro: string;
  icon: string;
  access: "FREE" | "PREMIUM";
  categorySlug: string;
  categoryName: string;
  instructions: string[];
  features: string[];
  faqs: { q: string; a: string }[];
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-black/10 pt-5 dark:border-white/10">
      <h2 className="font-display text-lg font-bold text-ink dark:text-white">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function ToolPageLayout({
  tool,
  related,
  stories,
  children,
}: {
  tool: ToolPageData;
  related: ToolCardData[];
  stories: Post[];
  children: React.ReactNode;
}) {
  return (
    <div className="mx-4 mb-16 mt-6 md:mx-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-ink/55 dark:text-white/50">
        <Link href="/" className="focus-ring rounded hover:text-signal">Home</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <Link href="/tools" className="focus-ring rounded hover:text-signal">Tools</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <Link href={`/tools/category/${tool.categorySlug}`} className="focus-ring rounded hover:text-signal">{tool.categoryName}</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <span aria-current="page" className="text-ink/80 dark:text-white/80">{tool.name}</span>
      </nav>

      <header className="mt-4 flex max-w-3xl items-start gap-4">
        <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-black/10 text-signal dark:border-white/10 sm:flex">
          <ToolIcon name={tool.icon} size={26} />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-ink dark:text-white sm:text-5xl">{tool.name}</h1>
            <AccessBadge access={tool.access} />
          </div>
          <p className="mt-2 text-base leading-relaxed text-ink/65 dark:text-white/65">{tool.intro}</p>
        </div>
      </header>

      {/* The working tool, first and full width */}
      <div className="mt-8">{children}</div>

      <div className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="space-y-10">
        {tool.instructions.length ? (
          <Block title="How to use it">
            <ol className="space-y-2.5">
              {tool.instructions.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink/75 dark:text-white/75">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal/15 text-xs font-bold text-signal">{i + 1}</span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ol>
          </Block>
        ) : null}
        {tool.features.length ? (
          <Block title="Features">
            <ul className="space-y-2.5">
              {tool.features.map((f, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink/75 dark:text-white/75">
                  <Check size={16} className="mt-0.5 shrink-0 text-signal" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </Block>
        ) : null}
        </div>

      {tool.faqs.length ? (
        <Block title="Questions and answers">
          <div className="-mt-2 divide-y divide-black/10 dark:divide-white/10">
            {tool.faqs.map((f, i) => (
              <details key={i} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-ink dark:text-white">
                  {f.q}
                  <ChevronDown size={16} className="shrink-0 transition group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-ink/70 dark:text-white/70">{f.a}</p>
              </details>
            ))}
          </div>
        </Block>
      ) : null}
      </div>

      {related.length ? (
        <section className="mt-14">
          <h2 className="mb-4 font-display text-2xl font-bold text-ink dark:text-white">More tools like this</h2>
          <ToolList tools={related} />
        </section>
      ) : null}

      {stories.length ? (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-ink dark:text-white">Related reading from Buraaq Times</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stories.map((p) => (
              <PostCard key={p.slug} post={p} size="sm" />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
