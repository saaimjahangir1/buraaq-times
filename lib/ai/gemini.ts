import "server-only";
import { AiError } from "./errors";

// Google Gemini adapter (generateContent). Retries briefly when Google is busy.

const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function geminiGenerate(req: {
  model: string;
  system: string;
  prompt: string;
  json?: boolean;
  maxOutputTokens?: number;
  timeoutMs?: number;
}): Promise<{ text: string; inputTokens: number; outputTokens: number }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new AiError("GEMINI_API_KEY is not set", "AI isn't set up on this server yet.");
  const deadline = Date.now() + (req.timeoutMs ?? 45_000);
  let lastStatus = 0;

  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await sleep(attempt * 1500);
    const remaining = deadline - Date.now();
    if (remaining < 2000) break;
    let res: Response;
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(req.model)}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: req.system }] },
          contents: [{ role: "user", parts: [{ text: req.prompt }] }],
          generationConfig: {
            maxOutputTokens: req.maxOutputTokens ?? 4096,
            ...(req.json ? { responseMimeType: "application/json" } : {}),
          },
        }),
        signal: AbortSignal.timeout(remaining),
        cache: "no-store",
      });
    } catch (e) {
      lastStatus = 0;
      console.error(`[ai/gemini] ${req.model} request failed:`, e instanceof Error ? e.message : e);
      continue;
    }
    if (res.ok) {
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
        usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
        promptFeedback?: { blockReason?: string };
      };
      const cand = data.candidates?.[0];
      const text = (cand?.content?.parts ?? [])
        .filter((p) => !p.thought)
        .map((p) => p.text ?? "")
        .join("")
        .trim();
      if (!text) {
        const why = data.promptFeedback?.blockReason || cand?.finishReason || "empty";
        if (why === "SAFETY" || data.promptFeedback?.blockReason) {
          throw new AiError(`Gemini blocked the request (${why})`, "The AI couldn't answer this request. Try rewording it.");
        }
        lastStatus = 200;
        continue;
      }
      if (cand?.finishReason === "MAX_TOKENS" && !req.json) {
        throw new AiError("Gemini answer was cut off (MAX_TOKENS)", "The answer was too long to finish. Please try a shorter text.");
      }
      const u = data.usageMetadata ?? {};
      return {
        text,
        inputTokens: u.promptTokenCount ?? 0,
        // Thinking tokens are billed as output.
        outputTokens: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0),
      };
    }
    lastStatus = res.status;
    const body = await res.text().catch(() => "");
    console.error(`[ai/gemini] ${req.model} error ${res.status}:`, body.slice(0, 300));
    if (!RETRYABLE.has(res.status)) {
      throw new AiError(`Gemini error ${res.status}: ${body.slice(0, 200)}`, "The AI service refused the request. Please try again later.");
    }
  }
  throw new AiError(`Gemini unavailable (last status ${lastStatus})`, "The AI is busy right now. Please try again in a minute.", true);
}
