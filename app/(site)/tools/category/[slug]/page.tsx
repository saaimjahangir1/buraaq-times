import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getLiveTools } from "@/lib/tools/data";
import { MIN_TOOLS_TO_INDEX } from "@/lib/tools/catalog";
import { toCard, toolsMetadata, breadcrumbJsonLd, categoryPath } from "@/lib/tools/seo";
import { jsonLdString } from "@/lib/seo";
import ToolCard from "@/components/tools/ToolCard";

export const revalidate = 300;

async function load(slug: string) {
  const { tools, categories } = await getLiveTools();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  return { category, tools: tools.filter((t) => t.category.slug === slug), allLive: tools.length };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const data = await load(params.slug);
  if (!data || !data.tools.length) return {};
  return toolsMetadata({
    title: `${data.category.name} — Buraaq Tools`,
    description: data.category.description,
    path: categoryPath(data.category),
    index: data.allLive >= MIN_TOOLS_TO_INDEX,
  });
}

export default async function ToolCategoryPage({ params }: { params: { slug: string } }) {
  const data = await load(params.slug);
  // An empty category has no page (no thin pages).
  if (!data || !data.tools.length) notFound();
  const { category, tools } = data;

  return (
    <div className="mx-4 mb-16 mt-6 md:mx-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Tools", path: "/tools" },
              { name: category.name, path: categoryPath(category) },
            ])
          ),
        }}
      />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-ink/55 dark:text-white/50">
        <Link href="/" className="focus-ring rounded hover:text-signal">Home</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <Link href="/tools" className="focus-ring rounded hover:text-signal">Tools</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <span aria-current="page" className="text-ink/80 dark:text-white/80">{category.name}</span>
      </nav>
      <header className="mt-4 max-w-3xl">
        <h1 className="font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">{category.name}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink/65 dark:text-white/65">{category.description}</p>
      </header>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) => (
          <ToolCard key={t.slug} tool={toCard(t)} />
        ))}
      </div>
    </div>
  );
}
