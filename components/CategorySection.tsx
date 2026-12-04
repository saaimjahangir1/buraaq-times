import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Post, postHref } from "@/lib/types";
import PostCard from "./PostCard";
import SectionHeading from "./SectionHeading";

export default function CategorySection({ category, posts, type }: { category: string; posts: Post[]; type: "news" | "article" }) {
  if (posts.length === 0) return null;
  const [lead, ...rest] = posts;
  // With a single story, picture and text sit side by side instead of
  // leaving an empty column.
  const solo = rest.length === 0;

  return (
    <section>
      <SectionHeading
        title={category}
        viewAllHref={`/${type === "news" ? "news" : "articles"}?category=${category.toLowerCase()}`}
        viewAllLabel={`More ${category.toLowerCase()}`}
      />
      <div className={`grid grid-cols-1 gap-6 ${solo ? "" : "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"}`}>
        <Link
          href={postHref(lead)}
          target="_blank"
          rel="noopener noreferrer"
          className={`focus-ring group block rounded-[1.35rem] ${solo ? "md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-8" : ""}`}
        >
          <div className="relative aspect-video overflow-hidden rounded-[1.35rem] bg-ink/5 dark:bg-white/5">
            <Image
              src={lead.heroImage}
              alt=""
              fill
              className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
              sizes="(max-width: 1024px) 100vw, 55vw"
            />
          </div>
          <div>
          <h3 className={`headline mt-4 leading-snug text-ink dark:text-white ${solo ? "text-xl sm:text-[1.7rem] md:mt-0" : "text-xl sm:text-2xl"}`}>
            <span className="headline-link">{lead.title}</span>
          </h3>
          <p className="mt-2 line-clamp-2 font-serif text-[0.98rem] leading-relaxed text-ink/65 dark:text-white/60">{lead.summary}</p>
          <p className="mt-3 flex items-center gap-3 text-xs text-ink/50 dark:text-white/45">
            <span>{lead.author}</span>
            <span className="flex items-center gap-1">
              <Clock size={11} aria-hidden="true" /> {lead.readTime}
            </span>
          </p>
          </div>
        </Link>
        {rest.length ? (
          <div className="flex flex-col divide-y divide-ink/10 dark:divide-white/10">
            {rest.slice(0, 4).map((p) => (
              <div key={p.slug} className="py-3 first:pt-0">
                <PostCard post={p} size="row" />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
