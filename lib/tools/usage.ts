import "server-only";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { clientIp } from "@/lib/rate-limit";
import { getOrCreateVisitorId } from "@/lib/visitor";

// Daily allowances for server-side tools, counted in the database so they hold
// on Vercel (where in-memory counters reset between requests).

export interface Who {
  userId: string | null;
  visitorId: string;
  ipHash: string;
}

/** The person running a tool. Readers' accounts arrive in Phase 4; until then everyone is a visitor. */
export function whoIsRunning(req: Request): Who {
  const salt = process.env.JWT_SECRET || "buraaq-tools";
  return {
    userId: null,
    visitorId: getOrCreateVisitorId(),
    // A hash, so raw IP addresses are never stored.
    ipHash: crypto.createHash("sha256").update(`${salt}:${clientIp(req)}`).digest("hex").slice(0, 32),
  };
}

/** Midnight today, Pakistan time (UTC+5). */
export function startOfDayPk(now = new Date()) {
  const pk = new Date(now.getTime() + 5 * 3600_000);
  return new Date(Date.UTC(pk.getUTCFullYear(), pk.getUTCMonth(), pk.getUTCDate()) - 5 * 3600_000);
}

export async function usedToday(toolSlug: string, who: Who) {
  const since = startOfDayPk();
  return prisma.toolUsage.count({
    where: {
      toolSlug,
      ok: true,
      createdAt: { gte: since },
      // A visitor who clears cookies is still counted by their (hashed) IP.
      OR: who.userId ? [{ userId: who.userId }] : [{ visitorId: who.visitorId }, { ipHash: who.ipHash }],
    },
  });
}

// Site-wide daily AI spending cap (USD), set in CMS → Tools → Settings.
export const SPEND_CAP_KEY = "tools.dailySpendCapUsd";

export async function spendCapReached(): Promise<boolean> {
  try {
    const row = await prisma.appSetting.findUnique({ where: { key: SPEND_CAP_KEY } });
    const cap = row ? Number(row.value) : 0;
    if (!cap || !Number.isFinite(cap) || cap <= 0) return false;
    const spent = await prisma.toolUsage.aggregate({ where: { createdAt: { gte: startOfDayPk() } }, _sum: { costMicroUsd: true } });
    return (spent._sum.costMicroUsd ?? 0) >= cap * 1_000_000;
  } catch {
    return false;
  }
}

export async function recordUsage(entry: {
  toolSlug: string;
  who: Who;
  ok: boolean;
  provider?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  costMicroUsd?: number;
  credits?: number;
  error?: string;
  durationMs?: number;
}) {
  try {
    await prisma.toolUsage.create({
      data: {
        toolSlug: entry.toolSlug,
        userId: entry.who.userId,
        visitorId: entry.who.visitorId,
        ipHash: entry.who.ipHash,
        ok: entry.ok,
        provider: entry.provider ?? null,
        model: entry.model ?? null,
        inputTokens: entry.inputTokens ?? 0,
        outputTokens: entry.outputTokens ?? 0,
        costMicroUsd: entry.costMicroUsd ?? 0,
        credits: entry.credits ?? 0,
        error: entry.error ? entry.error.slice(0, 500) : null,
        durationMs: entry.durationMs ?? 0,
      },
    });
  } catch (e) {
    console.error("[tools] could not record usage:", e);
  }
}
