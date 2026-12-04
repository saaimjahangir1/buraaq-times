import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getLiveTools } from "@/lib/tools/data";
import { MIN_TOOLS_TO_INDEX } from "@/lib/tools/catalog";
import { toCard, toolsMetadata, breadcrumbJsonLd, categoryPath } from "@/lib/tools/seo";
import { jsonLdString } from "@/lib/seo";
import { ToolList } from "@/components/tools/ToolCard";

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
    <div className="mx-4 mb-16 md:mx-8">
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
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-ink/55 dark:text-white/50">
        <Link href="/" className="focus-ring rounded hover:text-ink dark:hover:text-white">Home</Link>
        <ChevronRight size={13} aria-hidden="true" />
        <Link href="/tools" className="focus-ring rounded font-semibold text-signal">Tools</Link>
      </nav>
      <header className="mt-4 border-b border-ink/10 pb-6 dark:border-white/10">
        <h1 className="font-display text-[2.4rem] font-extrabold leading-none tracking-[-0.03em] text-ink dark:text-white sm:text-5xl">{category.name}</h1>
        <p className="mt-3 max-w-2xl font-serif text-[1.05rem] leading-relaxed text-ink/65 dark:text-white/60">{category.description}</p>
      </header>
      <div className="mt-8">
        <ToolList tools={tools.map(toCard)} />
      </div>
    </div>
  );
}
