import "server-only";
import { prisma } from "@/lib/prisma";
import { TOOL_CATALOG, TOOL_CATEGORIES, findDefaults, type ToolAccess, type ToolDefaults, type ToolKind } from "./catalog";

// The catalog (code) merged with what admins set in CMS → Tools (database).
// If the database can't be reached (e.g. during a build), the code defaults are
// used, so pages still render.

export interface ResolvedCategory {
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ResolvedTool {
  slug: string;
  name: string;
  description: string;
  category: ResolvedCategory;
  icon: string;
  kind: ToolKind;
  href: string;
  ready: boolean;
  enabled: boolean;
  /** Ready and switched on: shown on the public site. */
  live: boolean;
  featured: boolean;
  sortOrder: number;
  access: ToolAccess;
  intro: string;
  instructions: string[];
  features: string[];
  faqs: { q: string; a: string }[];
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  launchedAt: string | null;
  ai: { model: string; prompt: string; visitorDailyLimit: number; readerDailyLimit: number; creditCost: number } | null;
}

type ToolRow = Awaited<ReturnType<typeof prisma.tool.findMany>>[number];
type CategoryRow = Awaited<ReturnType<typeof prisma.toolCategory.findMany>>[number];

const lines = (v: string | null | undefined) =>
  (v ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

function parseFaqs(json: string | null | undefined): { q: string; a: string }[] | null {
  if (!json) return null;
  try {
    const arr = JSON.parse(json);
    if (!Array.isArray(arr)) return null;
    return arr
      .map((f) => ({ q: String(f?.q ?? "").trim(), a: String(f?.a ?? "").trim() }))
      .filter((f) => f.q && f.a);
  } catch {
    return null;
  }
}

const has = (v: string | null | undefined): v is string => typeof v === "string" && v.trim().length > 0;

export function resolveCategories(rows: CategoryRow[]): ResolvedCategory[] {
  const byslug = new Map(rows.map((r) => [r.slug, r]));
  return TOOL_CATEGORIES.map((c) => {
    const r = byslug.get(c.slug);
    return {
      slug: c.slug,
      name: has(r?.name) ? r!.name! : c.name,
      description: has(r?.description) ? r!.description! : c.description,
      sortOrder: r?.sortOrder ?? c.sortOrder,
    };
  }).sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

export function resolveTool(d: ToolDefaults, r: ToolRow | undefined, categories: ResolvedCategory[]): ResolvedTool {
  const categorySlug = has(r?.categorySlug) && categories.some((c) => c.slug === r!.categorySlug) ? r!.categorySlug! : d.category;
  const category = categories.find((c) => c.slug === categorySlug) ?? categories[0];
  const enabled = r?.enabled ?? Boolean(d.defaultEnabled);
  const name = has(r?.name) ? r!.name! : d.name;
  const description = has(r?.description) ? r!.description! : d.description;
  return {
    slug: d.slug,
    name,
    description,
    category,
    icon: d.icon,
    kind: d.kind,
    href: d.href ?? `/tools/${d.slug}`,
    ready: d.ready,
    enabled,
    live: d.ready && enabled,
    featured: r?.featured ?? false,
    sortOrder: r?.sortOrder ?? 100,
    access: r?.access === "PREMIUM" || r?.access === "FREE" ? r.access : d.access ?? "FREE",
    intro: has(r?.intro) ? r!.intro! : d.intro ?? description,
    instructions: has(r?.instructions) ? lines(r!.instructions) : d.instructions ?? [],
    features: has(r?.features) ? lines(r!.features) : d.features ?? [],
    faqs: parseFaqs(r?.faqsJson) ?? d.faqs ?? [],
    seoTitle: has(r?.seoTitle) ? r!.seoTitle! : name,
    seoDescription: has(r?.seoDescription) ? r!.seoDescription! : description,
    keywords: d.keywords ?? [],
    launchedAt: r?.launchedAt ? r.launchedAt.toISOString() : d.launched ? new Date(`${d.launched}T00:00:00Z`).toISOString() : null,
    ai:
      d.kind === "ai" && d.ai
        ? {
            model: has(r?.aiModel) ? r!.aiModel! : d.ai.model ?? "",
            prompt: r?.aiPrompt ?? "",
            visitorDailyLimit: r?.visitorDailyLimit ?? d.ai.visitorDailyLimit,
            readerDailyLimit: r?.readerDailyLimit ?? d.ai.readerDailyLimit,
            creditCost: r?.creditCost ?? d.ai.creditCost,
          }
        : null,
  };
}

async function loadRows() {
  try {
    const [tools, categories] = await Promise.all([prisma.tool.findMany(), prisma.toolCategory.findMany()]);
    return { tools, categories };
  } catch (e) {
    console.error("[tools] database not reachable, using code defaults:", e instanceof Error ? e.message : e);
    return { tools: [] as ToolRow[], categories: [] as CategoryRow[] };
  }
}

export async function getToolsAndCategories() {
  const rows = await loadRows();
  const categories = resolveCategories(rows.categories);
  const byslug = new Map(rows.tools.map((r) => [r.slug, r]));
  const tools = TOOL_CATALOG.map((d) => resolveTool(d, byslug.get(d.slug), categories)).sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)
  );
  return { tools, categories };
}

/** Tools visitors can use right now. */
export async function getLiveTools() {
  const { tools, categories } = await getToolsAndCategories();
  return { tools: tools.filter((t) => t.live), categories };
}

export async function getLiveTool(slug: string): Promise<ResolvedTool | null> {
  if (!findDefaults(slug)) return null;
  const { tools } = await getLiveTools();
  return tools.find((t) => t.slug === slug) ?? null;
}

/** Most-used live tools over the last 30 days (successful server runs). */
export async function getPopularSlugs(limit = 6): Promise<string[]> {
  try {
    const since = new Date(Date.now() - 30 * 86_400_000);
    const [rows, resumes] = await Promise.all([
      prisma.toolUsage.groupBy({
        by: ["toolSlug"],
        where: { ok: true, createdAt: { gte: since } },
        _count: { _all: true },
        orderBy: { _count: { toolSlug: "desc" } },
        take: limit,
      }),
      // The Resume Builder keeps its own table; count the resumes it made.
      prisma.resume.count({ where: { createdAt: { gte: since } } }),
    ]);
    const counts = rows.map((r) => ({ slug: r.toolSlug, n: r._count._all }));
    if (resumes) counts.push({ slug: "resume-builder", n: resumes });
    return counts
      .sort((a, b) => b.n - a.n)
      .slice(0, limit)
      .map((c) => c.slug);
  } catch {
    return [];
  }
}
