import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Sampling temperature per tier, from the strictest check to the loosest draft. */
export const INFERENCE_TIER_TEMPERATURES = {
  analytical: 0.12,
  creative: 0.48,
  generative: 0.24,
  validator: 0.06,
} as const;

/** Attempts per call, counting the first. */
export const INFERENCE_MAXIMUM_ATTEMPTS = 6;

/** Milliseconds a request may take before a retried `TimeoutError`. */
export const INFERENCE_TIMEOUT_MILLISECONDS = 120_000;

/** Backoff floor in milliseconds: the wait after the first failure. */
export const INFERENCE_MINIMUM_DELAY_MILLISECONDS = 1000;

/** Backoff ceiling in milliseconds. */
export const INFERENCE_MAXIMUM_DELAY_MILLISECONDS = 10_000;

/** Attempts per embedding call: enough backoff to outlast a spent minute. */
export const INFERENCE_EMBEDDING_MAXIMUM_ATTEMPTS = 10;

/** Embedding backoff ceiling in milliseconds: a full minute. */
export const INFERENCE_EMBEDDING_MAXIMUM_DELAY_MILLISECONDS = 60_000;

/** Texts sent per embedding request before any halving. */
export const EMBEDDING_BATCH_SIZE = 500;

/** OpenRouter's API root. */
export const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

/** The slice of OpenRouter's embeddings response this module reads. */
export const embeddingResponseSchema = z.object({
  data: z.array(
    z.object({
      // Cosine similarity with zeros is not a number, so they match nothing.
      embedding: z
        .array(z.number())
        .refine((vector) => vector.some((value) => value !== 0)),
      index: z.number(),
    }),
  ),
  model: z.string().optional(),
  usage: z
    .object({ prompt_tokens: z.number(), total_tokens: z.number() })
    .optional(),
});

/** The slice of OpenRouter's error response this module reads. */
export const errorResponseSchema = z.object({
  error: z.object({ message: z.string().min(1) }),
});

/** Characters of a failed response's reason kept in its error message. */
export const MAXIMUM_REASON_LENGTH = 500;

/** Anything shaped like an OpenRouter key. */
export const OPENROUTER_KEY_PATTERN = /sk-or-[\w-]+/gu;

/** The environment this module reads: OpenRouter key, models, reasoning cap. */
export const inferenceEnvironmentSchema = z.object({
  OPENROUTER_API_KEY: z.string().min(1),
  OPENROUTER_EMBEDDING_MODEL: z.string().min(1).optional(),
  OPENROUTER_MODEL: z.string().min(1),
  OPENROUTER_REASONING_TOKENS: z.coerce.number().int().min(0).optional(),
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

/** A non-success HTTP response from OpenRouter, carrying its status. */
export class InferenceHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "InferenceHttpError";
  }
}

/** A response the model gave that is billed but unusable, so worth a retry. */
export class InferenceMissError extends Error {
  constructor(message: string, usage: typeof EMPTY_USAGE) {
    super(message);
    this.name = "InferenceMissError";
    this.usage = usage;
  }

  readonly usage: typeof EMPTY_USAGE;
}
