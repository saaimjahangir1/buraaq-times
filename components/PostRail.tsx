import { Post } from "@/lib/types";
import PostCard from "./PostCard";
import SectionHeading from "./SectionHeading";

export default function PostRail({ title, description, posts }: { title: string; description?: string; posts: Post[] }) {
  if (posts.length === 0) return null;
  return (
    <section>
      <SectionHeading title={title} description={description} />
      <div className="scrollbar-thin -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
        {posts.map((p) => (
          <div key={p.slug} className="w-[78vw] max-w-[300px] shrink-0 snap-start sm:w-[300px]">
            <PostCard post={p} size="sm" />
          </div>
        ))}
      </div>
    </section>
  );
}
