import "server-only";
import type { ZodTypeAny, infer as ZodInfer } from "zod";

// Server side of each AI tool: what input it accepts and the prompt it sends.
// Added tool by tool (Phase 3 onwards); a catalog entry with kind "ai" only
// works once it has a handler here and `ready: true` in the catalog.

export interface AiToolHandler<S extends ZodTypeAny = ZodTypeAny> {
  /** Checks and cleans the visitor's input. */
  input: S;
  /** Builds the request. `extra` = the admin's additional instructions from the CMS. */
  build: (input: ZodInfer<S>, extra: string) => { system: string; prompt: string; json?: boolean; maxOutputTokens?: number };
  /** Turns the AI's answer into what the page shows. */
  output?: (text: string, json: unknown) => unknown;
}

export const AI_HANDLERS: Record<string, AiToolHandler> = {};

export function defineAiTool<S extends ZodTypeAny>(slug: string, handler: AiToolHandler<S>) {
  AI_HANDLERS[slug] = handler as unknown as AiToolHandler;
}
