import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SectionHeading({
  title,
  description,
  viewAllHref,
  viewAllLabel = "See all",
  as: Tag = "h2",
}: {
  title: string;
  description?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 border-b border-ink/10 pb-3 dark:border-white/10">
      <div className="min-w-0">
        <Tag className="section-bar font-display text-[1.35rem] font-extrabold tracking-[-0.015em] text-ink dark:text-white sm:text-2xl">
          {title}
        </Tag>
        {description ? <p className="mt-1 text-sm text-ink/55 dark:text-white/50">{description}</p> : null}
      </div>
      {viewAllHref ? (
        <Link
          href={viewAllHref}
          className="focus-ring group flex shrink-0 items-center gap-1 rounded-full px-1 py-1 text-sm font-semibold text-signal"
        >
          {viewAllLabel}
          <ArrowRight size={14} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
