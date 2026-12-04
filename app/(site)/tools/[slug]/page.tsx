import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getLiveTool, getLiveTools } from "@/lib/tools/data";
import { MIN_TOOLS_TO_INDEX } from "@/lib/tools/catalog";
import { toCard, toolsMetadata, toolJsonLd } from "@/lib/tools/seo";
import { jsonLdString } from "@/lib/seo";
import { getPublishedPosts } from "@/lib/public-data";
import type { Post } from "@/lib/types";
import ToolPageLayout from "@/components/tools/ToolPageLayout";
import { TOOL_INTERFACES } from "@/components/tools/registry";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const tool = await getLiveTool(params.slug);
  if (!tool) return {};
  const { tools } = await getLiveTools();
  return toolsMetadata({ title: tool.seoTitle, description: tool.seoDescription, path: tool.href, index: tools.length >= MIN_TOOLS_TO_INDEX });
}

/** Up to 3 published stories that mention the tool's topic. */
function relatedStories(posts: Post[], words: string[]): Post[] {
  const terms = words.map((w) => w.toLowerCase()).filter((w) => w.length > 2);
  if (!terms.length) return [];
  return posts
    .map((p) => {
      const hay = `${p.title} ${p.summary} ${p.category} ${p.tags.join(" ")}`.toLowerCase();
      return { p, score: terms.reduce((n, t) => n + (hay.includes(t) ? 1 : 0), 0) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.p);
}

export default async function ToolPage({ params }: { params: { slug: string } }) {
  const tool = await getLiveTool(params.slug);
  if (!tool) notFound();
  // Tools with a page of their own (e.g. the Resume Builder) live there.
  if (tool.kind === "page" && tool.href !== `/tools/${tool.slug}`) redirect(tool.href);
  const Interface = TOOL_INTERFACES[tool.slug];
  if (!Interface) notFound();

  const [{ tools }, posts] = await Promise.all([getLiveTools(), getPublishedPosts().catch(() => [] as Post[])]);
  const related = tools.filter((t) => t.slug !== tool.slug && t.category.slug === tool.category.slug).slice(0, 3);
  const stories = relatedStories(posts, tool.keywords.length ? tool.keywords : tool.name.split(/\s+/));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(toolJsonLd(tool)) }} />
      <ToolPageLayout
        tool={{
          slug: tool.slug,
          name: tool.name,
          intro: tool.intro,
          icon: tool.icon,
          access: tool.access,
          categorySlug: tool.category.slug,
          categoryName: tool.category.name,
          instructions: tool.instructions,
          features: tool.features,
          faqs: tool.faqs,
        }}
        related={related.map(toCard)}
        stories={stories}
      >
        <Interface slug={tool.slug} />
      </ToolPageLayout>
    </>
  );
}
