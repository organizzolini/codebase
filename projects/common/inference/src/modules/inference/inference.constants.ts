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

/**
 * How long one request may take before it is aborted with a `TimeoutError`,
 * which counts as transient and is retried. A reasoning model can think for a
 * while, so the limit is generous; its only job is to end a stalled connection.
 */
export const INFERENCE_TIMEOUT_MILLISECONDS = 120_000;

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

/** Usage of a call that reported none. */
export const EMPTY_USAGE = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
};

/** HTTP status that asks the caller to slow down. */
export const HTTP_TOO_MANY_REQUESTS = 429;

/** First HTTP status of the server-error range. */
export const HTTP_SERVER_ERROR_FLOOR = 500;

/** Last HTTP status of the server-error range. */
export const HTTP_SERVER_ERROR_CEILING = 599;

/** System error codes that mean the network, not the request, failed. */
export const TRANSIENT_NETWORK_CODES: ReadonlySet<string> = new Set([
  "EAI_AGAIN",
  "ECONNABORTED",
  "ECONNREFUSED",
  "ECONNRESET",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EPIPE",
  "ETIMEDOUT",
  "UND_ERR_BODY_TIMEOUT",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_SOCKET",
]);

/** Error names a cancelled or timed-out request carries. */
export const TRANSIENT_ERROR_NAMES: ReadonlySet<string> = new Set([
  "AbortError",
  "TimeoutError",
]);

/** Messages that say the network or a timeout, not the request, failed. */
export const NETWORK_MESSAGE_PATTERN =
  /fetch failed|network|timed? ?out|socket/iu;

/** A response the model gave that is billed but unusable, so worth a retry. */
export class InferenceMissError extends Error {
  constructor(message: string, usage: typeof EMPTY_USAGE) {
    super(message);
    this.name = "InferenceMissError";
    this.usage = usage;
  }

  readonly usage: typeof EMPTY_USAGE;
}
