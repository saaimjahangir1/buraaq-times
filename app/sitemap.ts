import type { MetadataRoute } from "next";
import { getPostsForIndexing } from "@/lib/public-data";
import { postHref } from "@/lib/types";
import { SITE_URL } from "@/lib/seo";
import { getLiveTools } from "@/lib/tools/data";
import { MIN_TOOLS_TO_INDEX } from "@/lib/tools/catalog";

// Rebuilt at most every 10 minutes, so new stories appear quickly.
export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPostsForIndexing();
  const latest = posts[0]?.updatedAt ?? new Date();
  const latestOf = (type: "news" | "article") => posts.find((p) => p.type === type)?.updatedAt ?? latest;

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: latest, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/news`, lastModified: latestOf("news"), changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/articles`, lastModified: latestOf("article"), changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/tools/resume-builder`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/search`, changeFrequency: "weekly", priority: 0.3 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];

  // Every published story — no cap, so older stories stay discoverable.
  const postPages: MetadataRoute.Sitemap = posts.map((p) => {
    const ageDays = (Date.now() - p.publishedAt.getTime()) / 86_400_000;
    return {
      url: `${SITE_URL}${postHref(p)}`,
      lastModified: p.updatedAt,
      changeFrequency: ageDays < 2 ? "hourly" : ageDays < 30 ? "daily" : "monthly",
      priority: ageDays < 2 ? 0.9 : ageDays < 30 ? 0.8 : 0.6,
    };
  });

  // Buraaq Tools: the directory, each category with tools, and each tool page,
  // once enough tools are live (the Resume Builder is already listed above).
  const { tools } = await getLiveTools();
  const toolPages: MetadataRoute.Sitemap =
    tools.length >= MIN_TOOLS_TO_INDEX
      ? [
          { url: `${SITE_URL}/tools`, changeFrequency: "weekly", priority: 0.7 },
          ...Array.from(new Set(tools.map((t) => t.category.slug))).map((slug) => ({
            url: `${SITE_URL}/tools/category/${slug}`,
            changeFrequency: "weekly" as const,
            priority: 0.5,
          })),
          ...tools
            .filter((t) => t.href !== "/tools/resume-builder")
            .map((t) => ({ url: `${SITE_URL}${t.href}`, changeFrequency: "monthly" as const, priority: 0.6 })),
        ]
      : [];

  return [...staticPages, ...toolPages, ...postPages];
}
