import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { isNextResponse } from "@/lib/cms-guard";
import { PRICES_KEY, clearPriceCache } from "@/lib/ai";
import { SPEND_CAP_KEY } from "@/lib/tools/usage";

// CMS → Tools → Settings: the daily AI spending cap and each model's price,
// used to work out what every AI run cost.

const schema = z.object({
  dailySpendCapUsd: z.number().min(0).max(100_000),
  modelPrices: z
    .array(
      z.object({
        model: z.string().trim().min(1).max(80).regex(/^[a-z0-9.\-_:]+$/i, "Model names use letters, numbers, dots and dashes only"),
        input: z.number().min(0).max(1000),
        output: z.number().min(0).max(1000),
      })
    )
    .max(50),
});

export async function PUT(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (isNextResponse(guard)) return guard;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid settings" }, { status: 400 });

  const prices = Object.fromEntries(parsed.data.modelPrices.map((p) => [p.model, { input: p.input, output: p.output }]));
  await prisma.$transaction([
    prisma.appSetting.upsert({ where: { key: SPEND_CAP_KEY }, create: { key: SPEND_CAP_KEY, value: String(parsed.data.dailySpendCapUsd) }, update: { value: String(parsed.data.dailySpendCapUsd) } }),
    prisma.appSetting.upsert({ where: { key: PRICES_KEY }, create: { key: PRICES_KEY, value: JSON.stringify(prices) }, update: { value: JSON.stringify(prices) } }),
  ]);
  clearPriceCache();
  return NextResponse.json({ ok: true });
}
