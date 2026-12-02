import { z } from "zod";

// ♟️ Constants

/** Sampling temperature per tier, from the strictest check to the loosest draft. */
export const INFERENCE_TIER_TEMPERATURES = {
  analytical: 0.12,
  creative: 0.48,
  generative: 0.24,
  validator: 0.06,
} as const;

/** Attempts per call, counting the first. */
export const INFERENCE_MAXIMUM_ATTEMPTS = 6;

/** Backoff floor in milliseconds: the wait after the first failure. */
export const INFERENCE_MINIMUM_DELAY_MILLISECONDS = 1000;

/** Backoff ceiling in milliseconds. */
export const INFERENCE_MAXIMUM_DELAY_MILLISECONDS = 10_000;

/** The environment this module reads: the OpenRouter key and model id. */
export const inferenceEnvironmentSchema = z.object({
  OPENROUTER_API_KEY: z.string().min(1),
  OPENROUTER_MODEL: z.string().min(1),
});

/** The token counts LangChain reports on an AI message. */
export const usageMetadataSchema = z.object({
  input_tokens: z.number(),
  output_tokens: z.number(),
  total_tokens: z.number(),
});
