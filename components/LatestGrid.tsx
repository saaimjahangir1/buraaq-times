import { Post } from "@/lib/types";
import PostCard from "./PostCard";
import SectionHeading from "./SectionHeading";

export default function LatestGrid({ posts, type }: { posts: Post[]; type: "news" | "article" }) {
  if (posts.length === 0) return null;
  return (
    <section id={type === "news" ? "news" : "articles"} className="scroll-mt-28">
      <SectionHeading
        title={type === "news" ? "Latest news" : "Latest articles"}
        viewAllHref={`/${type === "news" ? "news" : "articles"}`}
        viewAllLabel={type === "news" ? "All news" : "All articles"}
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {posts.slice(0, 6).map((p) => (
          <PostCard key={p.slug} post={p} />
        ))}
      </div>
    </section>
  );
}
