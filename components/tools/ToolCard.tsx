import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ToolIcon from "./ToolIcon";

/** What a tool listing needs (plain data, so it can be passed to client components). */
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
    <span className="rounded-full border border-amber-500/50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">Premium</span>
  ) : (
    <span className="text-xs font-medium text-ink/50 dark:text-white/45">Free</span>
  );
}

/** One tool as a row in a list panel (see ToolList). */
export default function ToolCard({ tool }: { tool: ToolCardData }) {
  return (
    <Link
      href={tool.href}
      className="focus-ring group flex items-start gap-4 rounded-2xl px-4 py-4 transition-colors hover:bg-black/[0.035] dark:hover:bg-white/[0.04] sm:px-5"
    >
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 text-signal dark:border-white/10">
        <ToolIcon name={tool.icon} size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-display text-[1.05rem] font-bold leading-snug text-ink dark:text-white">{tool.name}</span>
          <AccessBadge access={tool.access} />
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-ink/60 dark:text-white/55">{tool.description}</span>
      </span>
      <ChevronRight size={18} className="mt-2.5 shrink-0 text-ink/25 transition-transform group-hover:translate-x-0.5 group-hover:text-signal dark:text-white/25" aria-hidden="true" />
    </Link>
  );
}

/** Tools as rows inside one panel; two columns on wide screens. */
export function ToolList({ tools }: { tools: ToolCardData[] }) {
  return (
    <ul className="glass grid gap-x-2 rounded-[1.75rem] p-2 lg:grid-cols-2">
      {tools.map((t) => (
        <li key={t.slug}>
          <ToolCard tool={t} />
        </li>
      ))}
    </ul>
  );
}
