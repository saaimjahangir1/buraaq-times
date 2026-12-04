import "server-only";
import { prisma } from "@/lib/prisma";
import { geminiGenerate } from "./gemini";
import { AiError } from "./errors";

export { AiError };

// One way for every tool to call AI. Each provider lives in its own file; a
// tool names a model and this picks the provider from the model's name. API
// keys are read from the server's environment and never leave the server.
//
// Adding a provider later = a new adapter file + a line in PROVIDERS. Tools
// don't change.

export interface AiRequest {
  model?: string;
  system: string;
  prompt: string;
  /** Ask for a JSON answer (parsed for you). */
  json?: boolean;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

export interface AiResult {
  text: string;
  json?: unknown;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costMicroUsd: number;
  durationMs: number;
}

export interface ProviderAdapter {
  id: string;
  label: string;
  envKey: string;
  matches: (model: string) => boolean;
  defaultModel: () => string;
  generate: (req: Required<Pick<AiRequest, "system" | "prompt">> & AiRequest & { model: string }) => Promise<{ text: string; inputTokens: number; outputTokens: number }>;
}


export const PROVIDERS: ProviderAdapter[] = [
  {
    id: "gemini",
    label: "Google Gemini",
    envKey: "GEMINI_API_KEY",
    matches: (m) => m.startsWith("gemini-") || m.startsWith("gemma-"),
    defaultModel: () => process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
    generate: geminiGenerate,
  },
];

/** Which providers have a key on this server (shown in CMS → Tools, never the key itself). */
export function providerStatus() {
  return PROVIDERS.map((p) => ({ id: p.id, label: p.label, envKey: p.envKey, connected: Boolean(process.env[p.envKey]), defaultModel: p.defaultModel() }));
}

function pickProvider(model: string | undefined) {
  if (model) {
    const p = PROVIDERS.find((x) => x.matches(model));
    if (!p) throw new AiError(`No AI provider handles model "${model}"`, "This tool's AI model isn't set up correctly. Please try again later.");
    return { provider: p, model };
  }
  const p = PROVIDERS.find((x) => process.env[x.envKey]) ?? PROVIDERS[0];
  return { provider: p, model: p.defaultModel() };
}

// ---------------------------------------------------------------------------
// Prices (USD per million tokens), set by admins in CMS → Tools → Settings.

export type ModelPrices = Record<string, { input: number; output: number }>;
export const PRICES_KEY = "tools.modelPrices";

let priceCache: { at: number; prices: ModelPrices } | null = null;
export async function getModelPrices(): Promise<ModelPrices> {
  if (priceCache && Date.now() - priceCache.at < 60_000) return priceCache.prices;
  let prices: ModelPrices = {};
  try {
    const row = await prisma.appSetting.findUnique({ where: { key: PRICES_KEY } });
    if (row) prices = JSON.parse(row.value) as ModelPrices;
  } catch {
    /* no prices yet */
  }
  priceCache = { at: Date.now(), prices };
  return prices;
}
export function clearPriceCache() {
  priceCache = null;
}

export function costMicroUsd(prices: ModelPrices, model: string, inputTokens: number, outputTokens: number) {
  const p = prices[model];
  if (!p) return 0;
  // $ per million tokens × tokens = micro-dollars.
  return Math.round(p.input * inputTokens + p.output * outputTokens);
}

// ---------------------------------------------------------------------------

export async function runAi(req: AiRequest): Promise<AiResult> {
  const { provider, model } = pickProvider(req.model);
  if (!process.env[provider.envKey]) {
    throw new AiError(`${provider.envKey} is not set`, "AI isn't set up on this server yet.");
  }
  const started = Date.now();
  const out = await provider.generate({ ...req, model, system: req.system, prompt: req.prompt });
  let json: unknown;
  if (req.json) {
    const cleaned = out.text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
    try {
      json = JSON.parse(cleaned);
    } catch {
      throw new AiError("AI answer was not valid JSON", "The AI's answer came back incomplete. Please try again.", true);
    }
  }
  const prices = await getModelPrices();
  return {
    text: out.text,
    json,
    provider: provider.id,
    model,
    inputTokens: out.inputTokens,
    outputTokens: out.outputTokens,
    costMicroUsd: costMicroUsd(prices, model, out.inputTokens, out.outputTokens),
    durationMs: Date.now() - started,
  };
}
