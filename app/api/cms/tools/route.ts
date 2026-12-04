import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { isNextResponse } from "@/lib/cms-guard";
import { getToolsAndCategories } from "@/lib/tools/data";
import { TOOL_CATALOG, TOOL_CATEGORIES } from "@/lib/tools/catalog";
import { providerStatus, getModelPrices } from "@/lib/ai";
import { SPEND_CAP_KEY } from "@/lib/tools/usage";

// CMS → Tools: every tool (built or planned) with its current settings and the
// code defaults, so the editor can show what an empty field falls back to.
export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireAdmin();
  if (isNextResponse(guard)) return guard;

  const [{ tools, categories }, rows, categoryRows, prices, cap] = await Promise.all([
    getToolsAndCategories(),
    prisma.tool.findMany(),
    prisma.toolCategory.findMany(),
    getModelPrices(),
    prisma.appSetting.findUnique({ where: { key: SPEND_CAP_KEY } }),
  ]);
  const rowBySlug = new Map(rows.map((r) => [r.slug, r]));

  return NextResponse.json({
    tools: tools.map((t) => {
      const d = TOOL_CATALOG.find((x) => x.slug === t.slug)!;
      const r = rowBySlug.get(t.slug);
      return {
        ...t,
        defaults: {
          name: d.name,
          description: d.description,
          category: d.category,
          intro: d.intro ?? d.description,
          instructions: (d.instructions ?? []).join("\n"),
          features: (d.features ?? []).join("\n"),
          faqs: d.faqs ?? [],
          access: d.access ?? "FREE",
          ai: d.ai ?? null,
        },
        overrides: r
          ? {
              name: r.name,
              description: r.description,
              intro: r.intro,
              instructions: r.instructions,
              features: r.features,
              faqsJson: r.faqsJson,
              seoTitle: r.seoTitle,
              seoDescription: r.seoDescription,
              aiModel: r.aiModel,
              aiPrompt: r.aiPrompt,
              visitorDailyLimit: r.visitorDailyLimit,
              readerDailyLimit: r.readerDailyLimit,
              creditCost: r.creditCost,
            }
          : null,
      };
    }),
    categories: categories.map((c) => {
      const d = TOOL_CATEGORIES.find((x) => x.slug === c.slug)!;
      const r = categoryRows.find((x) => x.slug === c.slug);
      return { ...c, defaults: { name: d.name, description: d.description, sortOrder: d.sortOrder }, overridden: Boolean(r) };
    }),
    providers: providerStatus(),
    settings: {
      dailySpendCapUsd: cap ? Number(cap.value) || 0 : 0,
      modelPrices: Object.entries(prices).map(([model, p]) => ({ model, input: p.input, output: p.output })),
    },
  });
}
