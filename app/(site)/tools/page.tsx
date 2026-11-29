import type { Metadata } from "next";
import { getLiveTools, getPopularSlugs } from "@/lib/tools/data";
import { MIN_TOOLS_TO_INDEX, TOOL_CATALOG } from "@/lib/tools/catalog";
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
  // Categories with tools still being built, named honestly at the foot of the page.
  const comingSoon = categories
    .filter((c) => TOOL_CATALOG.some((d) => !d.ready && d.category === c.slug))
    .map((c) => c.name);

  return (
    <div className="mx-4 mb-20 mt-6 md:mx-8 lg:mx-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Tools", path: "/tools" }])) }}
      />
      <ToolsDirectory
        tools={cards}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name, description: c.description }))}
        featured={tools.filter((t) => t.featured).map((t) => t.slug)}
        popular={popular}
        comingSoon={comingSoon}
      />
    </div>
  );
}
