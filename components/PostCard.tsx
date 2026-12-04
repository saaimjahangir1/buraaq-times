import Image from "next/image";
import Link from "next/link";
import { Clock, Eye } from "lucide-react";
import { Post, postHref } from "@/lib/types";

// One story, in three shapes:
//   md   — grid card with picture, category, headline, summary and byline
//   sm   — the same without the summary (rails, related tools)
//   row  — small picture beside the headline (top stories, category lists)
//
// Pictures stay 16:9 like the branded images, so their logo and headline
// are never cropped.

export default function PostCard({
  post,
  size = "md",
  priority = false,
}: {
  post: Post;
  size?: "md" | "sm" | "row";
  priority?: boolean;
}) {
  if (size === "row") {
    return (
      <Link
        href={postHref(post)}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring group -mx-2 flex items-start gap-3 rounded-2xl p-2 transition-colors hover:bg-ink/[0.035] dark:hover:bg-white/[0.04] sm:gap-4"
      >
        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-ink/5 dark:bg-white/5 sm:w-36">
          <Image
            src={post.heroImage}
            alt=""
            fill
            sizes="144px"
            className="object-cover transition duration-700 ease-out group-hover:scale-105"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="kicker !text-xs">{post.category}</p>
          <h3 className="headline mt-1 line-clamp-3 text-[0.98rem] leading-snug text-ink dark:text-white">
            <span className="headline-link">{post.title}</span>
          </h3>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-ink/50 dark:text-white/45">
            <Clock size={11} aria-hidden="true" /> {post.readTime}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={postHref(post)}
      target="_blank"
      rel="noopener noreferrer"
      className="glass focus-ring group flex h-full flex-col overflow-hidden rounded-[1.35rem] transition-transform duration-500 ease-out hover:-translate-y-1"
    >
      <div className="relative aspect-video overflow-hidden bg-ink/5 dark:bg-white/5">
        <Image
          src={post.heroImage}
          alt=""
          fill
          priority={priority}
          className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="kicker">{post.category}</p>
        <h3
          className={`headline mt-1.5 leading-snug text-ink dark:text-white ${
            size === "sm" ? "line-clamp-3 text-[1.05rem]" : "text-[1.18rem]"
          }`}
        >
          <span className="headline-link">{post.title}</span>
        </h3>
        {size === "md" && post.summary ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/65 dark:text-white/60">{post.summary}</p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-ink/50 dark:text-white/45">
          <span className="truncate">{post.author}</span>
          <span className="flex shrink-0 items-center gap-3">
            <span className="flex items-center gap-1">
              <Clock size={11} aria-hidden="true" /> {post.readTime}
            </span>
            {size === "md" ? (
              <span className="flex items-center gap-1" aria-label={`${post.views} views`}>
                <Eye size={11} aria-hidden="true" /> {post.views}
              </span>
            ) : null}
          </span>
        </div>
      </div>
    </Link>
  );
}
