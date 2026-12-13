import type {
  INFERENCE_TIER_TEMPERATURES,
  inferenceEnvironmentSchema,
} from "./inference.constants";
import type { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import type { z } from "zod";

// 🏷️ Types

/** Where an error keeps the HTTP status or the system error code. */
export interface FailureShape {
  readonly cause?: unknown;
  readonly code?: unknown;
  readonly name?: unknown;
  readonly response?: { readonly status?: unknown };
  readonly status?: unknown;
  readonly statusCode?: unknown;
}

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

/** The messages for a structured call and the caller's abort signal. */
export interface StructuredRequest {
  readonly input: BaseLanguageModelInput;
  readonly signal?: AbortSignal | undefined;
}

/** Token counts for one call, ready to persist. */
export interface TokenUsage {
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly totalTokens: number;
}

// 📤 Exports
