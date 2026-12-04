import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { isNextResponse } from "@/lib/cms-guard";
import { startOfDayPk } from "@/lib/tools/usage";

// CMS → Tools → Usage: runs, errors, tokens and cost per tool, plus recent errors.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if (isNextResponse(guard)) return guard;

  const days = Math.min(90, Math.max(1, Number(new URL(req.url).searchParams.get("days")) || 30));
  const since = new Date(Date.now() - days * 86_400_000);
  const today = startOfDayPk();

  const [byTool, todayAgg, errors] = await Promise.all([
    prisma.toolUsage.groupBy({
      by: ["toolSlug", "ok"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
      _sum: { inputTokens: true, outputTokens: true, costMicroUsd: true },
    }),
    prisma.toolUsage.aggregate({ where: { createdAt: { gte: today } }, _count: { _all: true }, _sum: { costMicroUsd: true } }),
    prisma.toolUsage.findMany({
      where: { ok: false, createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: { id: true, toolSlug: true, model: true, error: true, createdAt: true },
    }),
  ]);

  const tools = new Map<string, { slug: string; runs: number; errors: number; inputTokens: number; outputTokens: number; costUsd: number }>();
  for (const r of byTool) {
    const t = tools.get(r.toolSlug) ?? { slug: r.toolSlug, runs: 0, errors: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 };
    if (r.ok) t.runs += r._count._all;
    else t.errors += r._count._all;
    t.inputTokens += r._sum.inputTokens ?? 0;
    t.outputTokens += r._sum.outputTokens ?? 0;
    t.costUsd += (r._sum.costMicroUsd ?? 0) / 1_000_000;
    tools.set(r.toolSlug, t);
  }

  return NextResponse.json({
    days,
    today: { runs: todayAgg._count._all, costUsd: (todayAgg._sum.costMicroUsd ?? 0) / 1_000_000 },
    tools: Array.from(tools.values()).sort((a, b) => b.runs - a.runs),
    errors,
  });
}
