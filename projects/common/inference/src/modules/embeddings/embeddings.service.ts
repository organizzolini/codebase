import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  INFERENCE_TIMEOUT_MILLISECONDS,
  InferenceHttpError,
  OPENROUTER_BASE_URL,
} from "../inference/inference.constants";
import { parseEmbeddings } from "../inference/inference.utilities";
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

  // 🌎 Public Methods

  /** Waits for the limiter, makes one request, and returns vectors in order. */
  async request(
    model: string,
    texts: string[],
    options: EmbedOptions,
  ): Promise<InferenceResult<EmbeddingResult>> {
    await this.rateLimiter.acquire();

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
      signal: AbortSignal.timeout(INFERENCE_TIMEOUT_MILLISECONDS),
    });

    if (!response.ok) {
      throw new InferenceHttpError(
        response.status,
        `Embedding request failed with status ${String(response.status)}`,
      );
    }

    return parseEmbeddings(await response.json(), model, texts.length);
  }
}
