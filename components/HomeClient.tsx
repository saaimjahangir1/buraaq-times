"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ContentSwitch from "@/components/ContentSwitch";
import Hero from "@/components/Hero";
import Ticker from "@/components/Ticker";
import LatestGrid from "@/components/LatestGrid";
import MostRead from "@/components/MostRead";
import CategorySection from "@/components/CategorySection";
import PostRail from "@/components/PostRail";
import PostCard from "@/components/PostCard";
import Newsletter from "@/components/Newsletter";
import { CATEGORIES, ContentType, Post } from "@/lib/types";

function TopStories({ posts, type }: { posts: Post[]; type: ContentType }) {
  if (posts.length === 0) return null;
  return (
    <aside className="glass-strong flex flex-col rounded-[1.75rem] p-4 sm:p-5">
      <h2 className="section-bar px-1 font-display text-lg font-extrabold text-ink dark:text-white">
        {type === "news" ? "Top stories" : "Top reads"}
      </h2>
      <div className="mt-3 flex flex-1 flex-col justify-between divide-y divide-ink/10 dark:divide-white/10">
        {posts.map((p, i) => (
          <motion.div
            key={p.slug}
            initial={{ x: 12 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.55, delay: 0.35 + i * 0.08, ease: [0.2, 0.7, 0.2, 1] }}
            className="py-2.5 first:pt-1 last:pb-0"
          >
            <PostCard post={p} size="row" />
          </motion.div>
        ))}
      </div>
    </aside>
  );
}

export default function HomeClient({ posts: allPosts }: { posts: Post[] }) {
  const [mode, setMode] = useState<ContentType>("news");
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  }, []);

  const posts = useMemo(() => allPosts.filter((p) => p.type === mode), [allPosts, mode]);
  const featured = posts.find((p) => p.featured) ?? posts[0];
  const rest = posts.filter((p) => p.slug !== featured?.slug);
  const top = rest.slice(0, 4);
  const latest = rest.slice(4, 10);
  const editorsPicks = posts.filter((p) => p.editorsPick);
  const categoriesWithPosts = CATEGORIES.map((c) => ({ category: c, items: posts.filter((p) => p.category === c) })).filter(
    (c) => c.items.length > 0
  );

  // Shuffled after mount, so server and client HTML match on first render.
  const [recommended, setRecommended] = useState<Post[]>([]);
  useEffect(() => {
    setRecommended([...posts].sort(() => 0.5 - Math.random()).slice(0, 8));
  }, [posts]);

  return (
    <div className="mx-4 pb-16 md:mx-8">
      {/* Date line and the News / Articles switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
        <p className="min-h-[1.25rem] font-display text-sm font-semibold text-ink/65 dark:text-white/60">{today}</p>
        <ContentSwitch value={mode} onChange={setMode} />
      </div>

      {/* initial={false}: the first view shows at once; only switching News/Articles fades. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={mode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          {featured ? (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
              <Hero post={featured} />
              <TopStories posts={top} type={mode} />
            </div>
          ) : (
            <p className="py-24 text-center text-ink/50 dark:text-white/45">
              No {mode === "news" ? "news" : "articles"} published yet. Check back soon.
            </p>
          )}

          {posts.length > 0 && (
            <div className="mt-5">
              <Ticker posts={posts.slice(0, 8)} label={mode === "news" ? "Breaking" : "New reads"} live={mode === "news"} />
            </div>
          )}

          {latest.length > 0 && (
            <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
              <LatestGrid posts={latest} type={mode} />
              <MostRead posts={posts} title={mode === "news" ? "Most read" : "Most read articles"} />
            </div>
          )}

          <div className="mt-16 space-y-16">
            {categoriesWithPosts.slice(0, 4).map(({ category, items }) => (
              <CategorySection key={category} category={category} posts={items} type={mode} />
            ))}

            <PostRail title="Editor's picks" description="Chosen by our editors" posts={editorsPicks} />
            <PostRail title="More for you" posts={recommended} />

            <Newsletter />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
