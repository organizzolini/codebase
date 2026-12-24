import type {
  INFERENCE_TIER_TEMPERATURES,
  inferenceEnvironmentSchema,
} from "./inference.constants";
import type { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import type { z } from "zod";

// 🏷️ Types

/** Vectors in input order, and the model OpenRouter says produced them. */
export interface EmbeddingResult {
  readonly model: string;
  readonly vectors: number[][];
}

/** Options for one `embed` call. */
export interface EmbedOptions {
  readonly dimensions?: number;
  /** Ends the request, and the wait for its place. */
  readonly signal?: AbortSignal;
}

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
  get: (key: "OPENROUTER_REASONING_TOKENS") => number | undefined;
  getOrThrow: (key: keyof z.infer<typeof inferenceEnvironmentSchema>) => string;
}

/** What a call returned and what it cost. */
export interface InferenceResult<Output> {
  readonly output: Output;
  readonly usage: TokenUsage;
}

/** A sampling tier: how much freedom the model gets. */
export type InferenceTier = keyof typeof INFERENCE_TIER_TEMPERATURES;

/** How a retry loop paces and limits its attempts. */
export interface RetryPolicy {
  readonly jitter: boolean;
  readonly maximumAttempts: number;
  readonly maximumDelay: number;
  readonly shouldRetry: (error: unknown) => boolean;
}

/** The messages for a structured call, its limits and abort signal. */
export interface StructuredRequest {
  readonly input: BaseLanguageModelInput;
  /** Most tokens to reason with: 0 is none, unset the configured cap. */
  readonly reasoningTokens?: number | undefined;
  readonly signal?: AbortSignal | undefined;
}

/** Token counts for one call, ready to persist. */
export interface TokenUsage {
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly totalTokens: number;
}

// 📤 Exports
