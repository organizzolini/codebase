import { z } from "zod";

import { inferenceEnvironmentSchema } from "@codebase/inference";

// 🔐 Private Constants

// 🔑 Public Constants

/** Injection token for the model contract; modules bind it to an implementation. */
export const MODEL = Symbol("MODEL");

/** Usage a call reports when nothing was billed. */
export const NO_USAGE = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
} as const;

/** Texts per embedding request, the most the contract takes. */
export const EMBED_BATCH_SIZE = 500;

/** Recorded for audit; the skip and resume rule ignores it. */
export const OPENROUTER_EMBEDDING_VERSION = "openrouter-v1";

/** Recorded for audit beside each generated text or structure. */
export const OPENROUTER_GENERATION_VERSION = "openrouter-v1";

/** Reasoning tokens per structured call; unlimited reasoning times out. */
export const STRUCTURED_REASONING_TOKENS = 1024;

/** What the model reads from the environment. */
export const modelEnvironmentSchema = z.object({
  OPENROUTER_EMBEDDING_MODEL: z.string().min(1),
});

/** What the model reads to name the model that generates. */
export const generationEnvironmentSchema = z.object({
  OPENROUTER_MODEL: z.string().min(1),
});

/** The OpenRouter variables a consumer's environment may hold, each optional. */
export const sempientorModelEnvironmentSchema =
  inferenceEnvironmentSchema.partial();
