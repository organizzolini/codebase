import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  embeddingResponseSchema,
  EMPTY_USAGE,
  errorResponseSchema,
  INFERENCE_TIMEOUT_MILLISECONDS,
  InferenceHttpError,
  InferenceMissError,
  MAXIMUM_REASON_LENGTH,
  OPENROUTER_BASE_URL,
  OPENROUTER_KEY_PATTERN,
} from "../inference/inference.constants";
import { RateLimiterService } from "../rate-limiter/rate-limiter.service";

import type {
  EmbeddingResult,
  EmbedOptions,
  InferenceConfiguration,
  InferenceResult,
} from "../inference/inference.types";

/**
 * Posts texts to OpenRouter's `/embeddings` endpoint and parses the answer.
 * It makes one request and never retries; `InferenceService` owns that.
 */
@Injectable()
export class EmbeddingsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ConfigService)
    private readonly configuration: InferenceConfiguration,
    private readonly rateLimiter: RateLimiterService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The `error.message` of a JSON error body, if the body is one. */
  private errorMessageIn(body: string): string | undefined {
    try {
      return errorResponseSchema.parse(JSON.parse(body)).error.message;
    } catch {
      return undefined;
    }
  }

  /** Why OpenRouter refused a request: its error message, or else the body's text. */
  private failureReason(body: string): string {
    const reason = (this.errorMessageIn(body) ?? body)
      .trim()
      .replaceAll(OPENROUTER_KEY_PATTERN, "[redacted]");

    return reason.length > MAXIMUM_REASON_LENGTH
      ? `${reason.slice(0, MAXIMUM_REASON_LENGTH)}…`
      : reason;
  }

  /** Reads an embeddings response body; a short or malformed one is a miss. */
  private parseEmbeddings(
    body: unknown,
    model: string,
    expected: number,
  ): InferenceResult<EmbeddingResult> {
    const parsed = embeddingResponseSchema.safeParse(body);

    if (!parsed.success || parsed.data.data.length !== expected) {
      throw new InferenceMissError(
        "The embedding response did not match the request",
        EMPTY_USAGE,
      );
    }

    const { data, model: producedBy, usage } = parsed.data;

    return {
      output: {
        model: producedBy ?? model,
        vectors: data
          .toSorted((first, second) => first.index - second.index)
          .map((item) => item.embedding),
      },
      usage: {
        inputTokens: usage?.prompt_tokens ?? 0,
        outputTokens: 0,
        totalTokens: usage?.total_tokens ?? 0,
      },
    };
  }

  // 🌎 Public Methods

  /** Waits for the limiter, makes one request, and returns vectors in order. */
  async request(
    model: string,
    texts: string[],
    options: EmbedOptions,
  ): Promise<InferenceResult<EmbeddingResult>> {
    await this.rateLimiter.acquire(options.signal);

    const timeout = AbortSignal.timeout(INFERENCE_TIMEOUT_MILLISECONDS);

    const response = await fetch(`${OPENROUTER_BASE_URL}/embeddings`, {
      body: JSON.stringify({
        dimensions: options.dimensions,
        encoding_format: "float",
        input: texts,
        model,
      }),
      headers: {
        Authorization: `Bearer ${this.configuration.getOrThrow("OPENROUTER_API_KEY")}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      signal: options.signal
        ? AbortSignal.any([timeout, options.signal])
        : timeout,
    });

    if (!response.ok) {
      // An unreadable body must not hide the status, which decides a retry.
      const reason = this.failureReason(await response.text().catch(() => ""));

      throw new InferenceHttpError(
        response.status,
        `Embedding request failed with status ${String(response.status)}${reason && `: ${reason}`}`,
      );
    }

    return this.parseEmbeddings(await response.json(), model, texts.length);
  }
}
