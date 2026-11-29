import { NextRequest, NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { getLiveTool } from "@/lib/tools/data";
import { AI_HANDLERS } from "@/lib/tools/ai-handlers";
import { whoIsRunning, usedToday, recordUsage, spendCapReached } from "@/lib/tools/usage";
import { runAi, AiError } from "@/lib/ai";

// Runs one AI tool: checks it's live, the visitor's daily allowance and the
// site's spending cap, calls the AI service, and logs tokens and cost.
// Failed runs are logged but don't count against the allowance.

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const tool = await getLiveTool(params.slug);
  const handler = AI_HANDLERS[params.slug];
  if (!tool || tool.kind !== "ai" || !tool.ai || !handler) {
    return NextResponse.json({ error: "This tool isn't available." }, { status: 404 });
  }

  // Abuse guard on top of the daily allowance.
  const burst = await rateLimit(`tool:${tool.slug}:${clientIp(req)}`, 10, 60_000);
  if (!burst.ok) return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });

  const parsed = handler.input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check your input." }, { status: 400 });

  const who = whoIsRunning(req);
  const limit = who.userId ? tool.ai.readerDailyLimit : tool.ai.visitorDailyLimit;
  const used = await usedToday(tool.slug, who);
  if (limit > 0 && used >= limit) {
    return NextResponse.json(
      { error: `You've used today's ${limit} free ${limit === 1 ? "run" : "runs"} of ${tool.name}. It resets at midnight (Pakistan time).`, usage: { used, limit } },
      { status: 429 }
    );
  }
  if (await spendCapReached()) {
    return NextResponse.json({ error: "Free AI use is paused for today. Please try again tomorrow." }, { status: 503 });
  }

  const request = handler.build(parsed.data, tool.ai.prompt);
  try {
    const out = await runAi({ ...request, model: tool.ai.model || undefined });
    const result = handler.output ? handler.output(out.text, out.json) : request.json ? out.json : out.text;
    await recordUsage({
      toolSlug: tool.slug,
      who,
      ok: true,
      provider: out.provider,
      model: out.model,
      inputTokens: out.inputTokens,
      outputTokens: out.outputTokens,
      costMicroUsd: out.costMicroUsd,
      durationMs: out.durationMs,
    });
    return NextResponse.json({ result, usage: { used: used + 1, limit } });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    await recordUsage({ toolSlug: tool.slug, who, ok: false, error: message });
    const status = e instanceof AiError && e.retryable ? 503 : 502;
    return NextResponse.json({ error: e instanceof AiError ? e.publicMessage : "Something went wrong. Please try again." }, { status });
  }
}
