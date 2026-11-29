import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import ToolIcon from "./ToolIcon";

/** What a card needs (plain data, so it can be passed to client components). */
export interface ToolCardData {
  slug: string;
  name: string;
  description: string;
  icon: string;
  href: string;
  kind: "page" | "browser" | "ai";
  access: "FREE" | "PREMIUM";
  categorySlug: string;
  categoryName: string;
  launchedAt: string | null;
}

export function AccessBadge({ access }: { access: "FREE" | "PREMIUM" }) {
  return access === "PREMIUM" ? (
    <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">Premium</span>
  ) : (
    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Free</span>
  );
}

export default function ToolCard({ tool }: { tool: ToolCardData }) {
  return (
    <Link
      href={tool.href}
      className="glass focus-ring group flex h-full flex-col rounded-glass p-5 transition hover:-translate-y-1 hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-signal/10 text-signal">
          <ToolIcon name={tool.icon} size={21} />
        </span>
        <ArrowUpRight size={18} className="text-ink/30 transition group-hover:text-signal dark:text-white/30" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-base font-bold leading-snug text-ink transition group-hover:text-signal dark:text-white">{tool.name}</h3>
      <p className="mt-1.5 line-clamp-2 text-sm text-ink/60 dark:text-white/60">{tool.description}</p>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
        <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink/60 dark:bg-white/10 dark:text-white/60">
          {tool.categoryName}
        </span>
        <AccessBadge access={tool.access} />
        {tool.kind === "ai" || tool.categorySlug === "ai" ? (
          <span className="flex items-center gap-1 rounded-full bg-signal/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-signal">
            <Sparkles size={10} aria-hidden="true" /> AI
          </span>
        ) : null}
      </div>
    </Link>
  );
}
