import type {
  INFERENCE_TIER_TEMPERATURES,
  inferenceEnvironmentSchema,
} from "./inference.constants";
import type { z } from "zod";

// 🏷️ Types

/** The slice of `ConfigService` this module reads. */
export interface InferenceConfiguration {
  getOrThrow: (key: keyof z.infer<typeof inferenceEnvironmentSchema>) => string;
}

/** What a call returned and what it cost. */
export interface InferenceResult<Output> {
  readonly output: Output;
  readonly usage: TokenUsage;
}

/** A sampling tier: how much freedom the model gets. */
export type InferenceTier = keyof typeof INFERENCE_TIER_TEMPERATURES;

/** Token counts for one call, ready to persist. */
export interface TokenUsage {
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly totalTokens: number;
}

// 📤 Exports
