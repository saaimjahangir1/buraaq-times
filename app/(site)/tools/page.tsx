import type { Metadata } from "next";
import { getLiveTools, getPopularSlugs } from "@/lib/tools/data";
import { MIN_TOOLS_TO_INDEX } from "@/lib/tools/catalog";
import { toCard, toolsMetadata, breadcrumbJsonLd } from "@/lib/tools/seo";
import { jsonLdString } from "@/lib/seo";
import ToolsDirectory from "@/components/tools/ToolsDirectory";

export const revalidate = 300;

const DESCRIPTION =
  "Free AI tools, PDF tools, calculators and converters from Buraaq Times: build a resume, work with PDFs, and handle everyday maths for study, work and shopping.";

export async function generateMetadata(): Promise<Metadata> {
  const { tools } = await getLiveTools();
  return toolsMetadata({ title: "Buraaq Tools", description: DESCRIPTION, path: "/tools", index: tools.length >= MIN_TOOLS_TO_INDEX });
}

export default async function ToolsPage() {
  const [{ tools, categories }, popular] = await Promise.all([getLiveTools(), getPopularSlugs()]);
  const cards = tools.map(toCard);
  const recent = [...tools]
    .filter((t) => t.launchedAt)
    .sort((a, b) => (b.launchedAt ?? "").localeCompare(a.launchedAt ?? ""))
    .map((t) => t.slug);

  return (
    <div className="mx-4 mb-16 mt-6 md:mx-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Tools", path: "/tools" }])) }}
      />
      <header className="max-w-3xl">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-signal">Buraaq Tools</span>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">Explore Buraaq Tools</h1>
        <p className="mt-3 text-base leading-relaxed text-ink/65 dark:text-white/65">
          AI helpers for writing, study and careers, PDF tools that keep your files on your device, and calculators for everyday
          maths, from the Buraaq Times team. Most tools are free and need no sign-up.
        </p>
      </header>

      <ToolsDirectory
        tools={cards}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name, description: c.description }))}
        featured={tools.filter((t) => t.featured).map((t) => t.slug)}
        popular={popular}
        recent={recent}
      />
    </div>
  );
}
