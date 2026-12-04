import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { isNextResponse } from "@/lib/cms-guard";
import { findCategoryDefaults } from "@/lib/tools/catalog";

// Rename a tool category, change its description or its order.
const schema = z.object({
  name: z.string().max(60).transform((s) => (s.trim() ? s.trim() : null)).nullable().optional(),
  description: z.string().max(300).transform((s) => (s.trim() ? s.trim() : null)).nullable().optional(),
  sortOrder: z.number().int().min(0).max(1000).nullable().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { slug: string } }) {
  const guard = await requireAdmin(req);
  if (isNextResponse(guard)) return guard;
  if (!findCategoryDefaults(params.slug)) return NextResponse.json({ error: "No such category" }, { status: 404 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid category" }, { status: 400 });

  await prisma.toolCategory.upsert({ where: { slug: params.slug }, create: { slug: params.slug, ...parsed.data }, update: parsed.data });
  revalidatePath("/tools", "layout");
  return NextResponse.json({ ok: true });
}
