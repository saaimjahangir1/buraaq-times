import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicPost, getPublishedPosts, getApprovedComments } from "@/lib/public-data";
import { buildPostMetadata, postJsonLd, jsonLdString } from "@/lib/seo";
import PostReader from "@/components/PostReader";

// Served from Vercel's cache and refreshed at most once a minute. Nothing here
// may depend on the reader (no cookies): their own Like/Save and comment votes
// are fetched by the browser after the story shows (PostReader).
export const revalidate = 60;

// No stories are built in advance: each is built on its first visit, then
// served from the cache (refreshed every minute) like the home page.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getPublicPost("article", params.slug);
  if (!post) return {};
  return buildPostMetadata(post);
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const post = await getPublicPost("article", params.slug);
  if (!post) notFound();

  const [sameType, comments] = await Promise.all([
    getPublishedPosts("article"),
    getApprovedComments(params.slug, "article"),
  ]);

  const pool = sameType.filter((p) => p.slug !== post.slug);
  const related = pool.filter((p) => p.category === post.category).slice(0, 3);
  const posIdx = sameType.findIndex((p) => p.slug === post.slug);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(postJsonLd(post)) }}
      />
      <PostReader
        post={post}
        related={related.length ? related : pool.slice(0, 3)}
        prev={sameType[posIdx - 1]}
        next={sameType[posIdx + 1]}
        initialComments={comments}
      />
    </>
  );
}
