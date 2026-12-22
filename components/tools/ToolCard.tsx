import Link from "next/link";
import ToolDemo, { wideCards } from "./ToolDemo";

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
    <span className="text-xs font-medium text-ink/60 dark:text-white/55">Free</span>
  );
}

/** One tool as a card: a worked example on top, then its name and what it does. */
export default function ToolCard({ tool }: { tool: ToolCardData }) {
  return (
    <Link
      href={tool.href}
      className="matte focus-ring group flex h-full flex-col overflow-hidden rounded-3xl p-4 transition-[transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-gold dark:hover:border-gold sm:p-6"
    >
      <span aria-hidden="true" className="flex min-h-[7rem] flex-1 items-center sm:min-h-[8.5rem]">
        <ToolDemo slug={tool.slug} icon={tool.icon} />
      </span>
      <span className="mt-4 block border-t border-ink/10 pt-4 dark:border-white/10">
        <span className="block font-display text-[0.98rem] font-bold leading-snug text-ink dark:text-white sm:text-[1.08rem]">{tool.name}</span>
        <span className="mt-1.5 hidden text-sm leading-relaxed text-ink/65 dark:text-white/60 sm:block">{tool.description}</span>
        {tool.access === "PREMIUM" ? (
          <span className="mt-2 block">
            <AccessBadge access={tool.access} />
          </span>
        ) : null}
      </span>
    </Link>
  );
}

/** Tools as a grid of cards: two across on phones, up to four on wide screens. */
export function ToolList({ tools }: { tools: ToolCardData[] }) {
  const wide = wideCards(tools.map((t) => t.slug));
  return (
    <ul className="grid grid-flow-dense grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {tools.map((t) => (
        <li key={t.slug} className={wide.has(t.slug) ? "col-span-2" : ""}>
          <ToolCard tool={t} />
        </li>
      ))}
    </ul>
  );
}
