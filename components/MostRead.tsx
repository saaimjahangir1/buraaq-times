import Link from "next/link";
import { Eye } from "lucide-react";
import { Post, postHref } from "@/lib/types";

/** "1.2K" → 1200, "3,410" → 3410. */
export function viewCount(v: string): number {
  const m = /^([\d.,]+)\s*([kKmM])?/.exec(v.trim());
  if (!m) return 0;
  const n = parseFloat(m[1].replace(/,/g, ""));
  const mult = m[2] ? (m[2].toLowerCase() === "k" ? 1_000 : 1_000_000) : 1;
  return n * mult;
}

/** The five most-read stories: trending ones first, then by views. */
export default function MostRead({ posts, title = "Most read" }: { posts: Post[]; title?: string }) {
  const ranked = [...posts]
    .sort((a, b) => Number(Boolean(b.trending)) - Number(Boolean(a.trending)) || viewCount(b.views) - viewCount(a.views))
    .slice(0, 5);
  if (ranked.length === 0) return null;

  return (
    <aside className="glass-strong rounded-[1.5rem] p-5 sm:p-6 lg:sticky lg:top-28">
      <h2 className="section-bar font-display text-lg font-extrabold text-ink dark:text-white">{title}</h2>
      <ol className="mt-4 divide-y divide-ink/10 dark:divide-white/10">
        {ranked.map((p, i) => (
          <li key={p.slug}>
            <Link href={postHref(p)} target="_blank" rel="noopener noreferrer" className="focus-ring group flex gap-4 rounded-lg py-3.5">
              <span
                aria-hidden="true"
                className="w-7 shrink-0 font-serif text-[2rem] font-bold leading-none text-transparent [-webkit-text-stroke:1.2px_rgb(var(--accent))] transition-colors group-hover:text-gold"
              >
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="headline block text-[0.98rem] leading-snug text-ink dark:text-white">
                  <span className="headline-link">{p.title}</span>
                </span>
                <span className="mt-1.5 flex items-center gap-3 text-xs text-ink/50 dark:text-white/45">
                  <span className="font-semibold text-signal">{p.category}</span>
                  <span className="flex items-center gap-1">
                    <Eye size={11} aria-hidden="true" /> {p.views}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </aside>
  );
}
