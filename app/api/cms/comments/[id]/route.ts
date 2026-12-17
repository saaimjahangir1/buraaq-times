import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApprovedUser, isNextResponse } from "@/lib/cms-guard";
import { refreshStory } from "@/lib/public-cache";

const schema = z.object({ status: z.enum(["PENDING", "APPROVED", "REJECTED", "SPAM"]) });

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireApprovedUser(req);
  if (isNextResponse(guard)) return guard;

  const comment = await prisma.comment.findUnique({ where: { id: params.id }, include: { post: true } });
  if (!comment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (guard.role !== "ADMIN" && comment.post.authorId !== guard.id) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const updated = await prisma.comment.update({
    where: { id: params.id },
    // Approving (again) after reader reports clears the report count, so the
    // comment isn't hidden by the next single report.
    data: parsed.data.status === "APPROVED" ? { status: "APPROVED", reportCount: 0 } : { status: parsed.data.status },
  });
  refreshStory(comment.post.type, comment.post.slug);
  return NextResponse.json({ comment: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireApprovedUser(req);
  if (isNextResponse(guard)) return guard;

  const comment = await prisma.comment.findUnique({ where: { id: params.id }, include: { post: true } });
  if (!comment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (guard.role !== "ADMIN" && comment.post.authorId !== guard.id) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  await prisma.comment.delete({ where: { id: params.id } });
  refreshStory(comment.post.type, comment.post.slug);
  return NextResponse.json({ ok: true });
}
