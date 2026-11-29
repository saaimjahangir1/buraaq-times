import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { isNextResponse } from "@/lib/cms-guard";
import { findDefaults, findCategoryDefaults } from "@/lib/tools/catalog";

// Save one tool's settings. An empty text field is stored as "not set", so the
// page falls back to the default from the code.

const text = (max: number) =>
  z
    .string()
    .max(max)
    .transform((s) => (s.trim() ? s.trim() : null))
    .nullable()
    .optional();
const limit = z.number().int().min(0).max(100_000).nullable().optional();

const schema = z.object({
  enabled: z.boolean().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(10_000).nullable().optional(),
  access: z.enum(["FREE", "PREMIUM"]).optional(),
  categorySlug: z.string().max(40).nullable().optional(),
  name: text(80),
  description: text(200),
  intro: text(1000),
  instructions: text(3000),
  features: text(3000),
  faqs: z
    .array(z.object({ q: z.string().trim().max(300), a: z.string().trim().max(2000) }))
    .max(30)
    .nullable()
    .optional(),
  seoTitle: text(70),
  seoDescription: text(170),
  aiModel: z
    .string()
    .max(80)
    .regex(/^[a-z0-9.\-_:]*$/i, "Model names use letters, numbers, dots and dashes only")
    .transform((s) => (s.trim() ? s.trim() : null))
    .nullable()
    .optional(),
  aiPrompt: text(4000),
  visitorDailyLimit: limit,
  readerDailyLimit: limit,
  creditCost: limit,
});

export async function PATCH(req: NextRequest, { params }: { params: { slug: string } }) {
  const guard = await requireAdmin(req);
  if (isNextResponse(guard)) return guard;

  const d = findDefaults(params.slug);
  if (!d) return NextResponse.json({ error: "No such tool" }, { status: 404 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid settings" }, { status: 400 });
  const { faqs, ...data } = parsed.data;

  if (data.enabled && !d.ready) {
    return NextResponse.json({ error: `${d.name} isn't built yet, so it can't be switched on.` }, { status: 409 });
  }
  if (data.categorySlug && !findCategoryDefaults(data.categorySlug)) {
    return NextResponse.json({ error: "No such category" }, { status: 400 });
  }

  const existing = await prisma.tool.findUnique({ where: { slug: d.slug }, select: { launchedAt: true, enabled: true, access: true } });

  // Premium means "for paying readers". Until accounts and payments exist
  // (Phase 4) a Premium tool would be shown as Premium but work for free, so it
  // can't be on the site yet.
  const access = data.access ?? (existing?.access === "PREMIUM" || existing?.access === "FREE" ? existing.access : d.access ?? "FREE");
  const enabled = data.enabled ?? existing?.enabled ?? Boolean(d.defaultEnabled);
  if (access === "PREMIUM" && enabled) {
    return NextResponse.json(
      { error: `Premium tools can go on the site once payments are set up (Phase 4). Hide ${d.name} first, or keep it Free.` },
      { status: 409 }
    );
  }
  const values = {
    ...data,
    ...(faqs !== undefined ? { faqsJson: faqs && faqs.filter((f) => f.q && f.a).length ? JSON.stringify(faqs.filter((f) => f.q && f.a)) : null } : {}),
    // First time it's switched on = when it was added, for "Recently added".
    ...(data.enabled && !existing?.launchedAt ? { launchedAt: new Date() } : {}),
  };
  const tool = await prisma.tool.upsert({ where: { slug: d.slug }, create: { slug: d.slug, ...values }, update: values });

  revalidatePath("/tools", "layout");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true, tool });
}
