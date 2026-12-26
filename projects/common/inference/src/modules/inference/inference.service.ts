import { AIMessage } from "@langchain/core/messages";
import { ChatOpenRouter } from "@langchain/openrouter";
import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { LoggerService } from "@codebase/observability";

import { EmbeddingsService } from "../embeddings/embeddings.service";
import { RateLimiterService } from "../rate-limiter/rate-limiter.service";

import {
  EMBEDDING_BATCH_SIZE,
  EMPTY_USAGE,
  INFERENCE_EMBEDDING_MAXIMUM_ATTEMPTS,
  INFERENCE_EMBEDDING_MAXIMUM_DELAY_MILLISECONDS,
  INFERENCE_MAXIMUM_ATTEMPTS,
  INFERENCE_MAXIMUM_DELAY_MILLISECONDS,
  INFERENCE_MINIMUM_DELAY_MILLISECONDS,
  INFERENCE_TIER_TEMPERATURES,
  INFERENCE_TIMEOUT_MILLISECONDS,
  InferenceMissError,
  usageMetadataSchema,
} from "./inference.constants";
import { InferenceFailuresService } from "./modules/inference-failures/inference-failures.service";

import type {
  EmbeddingResult,
  EmbedOptions,
  InferenceConfiguration,
  InferenceResult,
  InferenceTier,
  RetryPolicy,
  StructuredRequest,
  TokenUsage,
} from "./inference.types";
import type { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import type { BaseMessage } from "@langchain/core/messages";
import type { Runnable } from "@langchain/core/runnables";
import type { z } from "zod";

/**
 * Calls one configured OpenRouter model at any of four temperature tiers,
 * retrying failures with exponential backoff and reporting token usage.
 * Every request, chat or embedding, takes a slot from the shared limiter.
 */
@Injectable()
export class InferenceService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ConfigService)
    private readonly configuration: InferenceConfiguration,
    private readonly inferenceFailuresService: InferenceFailuresService,
    private readonly logger: LoggerService,
    private readonly embeddings: EmbeddingsService,
    private readonly rateLimiter: RateLimiterService,
  ) {
    this.logger.setContext(InferenceService.name);
  }

  // 🔐 Private Fields

  private readonly chatPolicy: RetryPolicy = {
    jitter: false,
    maximumAttempts: INFERENCE_MAXIMUM_ATTEMPTS,
    maximumDelay: INFERENCE_MAXIMUM_DELAY_MILLISECONDS,
    shouldRetry: (error) =>
      this.inferenceFailuresService.isTransientFailure(error),
  };

  private readonly embeddingPolicy: RetryPolicy = {
    jitter: true,
    maximumAttempts: INFERENCE_EMBEDDING_MAXIMUM_ATTEMPTS,
    maximumDelay: INFERENCE_EMBEDDING_MAXIMUM_DELAY_MILLISECONDS,
    shouldRetry: (error) =>
      this.inferenceFailuresService.isTransientFailure(error),
  };

  private readonly models = new Map<string, ChatOpenRouter>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Splits a list into runs of at most `size`. */
  private chunk<Item>(items: Item[], size: number): Item[][] {
    return Array.from(
      { length: Math.ceil(items.length / size) },
      (_unused, run) => items.slice(run * size, (run + 1) * size),
    );
  }

  /** Milliseconds to wait after a failed attempt: doubling, capped, maybe jittered. */
  private delayBefore(attempt: number, policy: RetryPolicy): number {
    const ceiling = Math.min(
      policy.maximumDelay,
      INFERENCE_MINIMUM_DELAY_MILLISECONDS * 2 ** (attempt - 1),
    );

    // Jitter spreads concurrent callers while keeping at least half the wait.
    return policy.jitter
      ? Math.round(ceiling * (0.5 + Math.random() / 2))
      : ceiling;
  }

  /** Embeds one batch through the retry loop. */
  private async embedBatch(
    model: string,
    texts: string[],
    options: EmbedOptions,
  ): Promise<InferenceResult<EmbeddingResult>> {
    return this.withRetries(
      async () => this.embeddings.request(model, texts, options),
      {
        ...this.embeddingPolicy,
        // A failing batch is halved, not repeated; one text is retried.
        shouldRetry: (error) =>
          this.inferenceFailuresService.isTransientFailure(error) &&
          !(
            texts.length > 1 &&
            this.inferenceFailuresService.isServerFailure(error)
          ),
      },
    );
  }

  /** Builds the model for each tier and reasoning limit once, on first use. */
  private model(tier: InferenceTier, requestTokens?: number): ChatOpenRouter {
    const reasoningTokens =
      requestTokens ?? this.configuration.get("OPENROUTER_REASONING_TOKENS");
    const key = `${tier}/${reasoningTokens ?? "default"}`;
    const existing = this.models.get(key);

    if (existing) {
      return existing;
    }

    const created = new ChatOpenRouter({
      apiKey: this.configuration.getOrThrow("OPENROUTER_API_KEY"),
      // The model's own caller retries 429 and 5xx six times by default, which
      // would nest inside `withRetries`; this service is the only retry loop.
      maxRetries: 0,
      model: this.configuration.getOrThrow("OPENROUTER_MODEL"),
      temperature: INFERENCE_TIER_TEMPERATURES[tier],
      ...(reasoningTokens === undefined
        ? {}
        : {
            modelKwargs: { reasoning: this.reasoningSetting(reasoningTokens) },
          }),
    });
    this.models.set(key, created);

    return created;
  }

  /** Waits out a delay, ending early when the caller's signal aborts. */
  private async pause(
    delay: number,
    signal: AbortSignal | undefined,
  ): Promise<void> {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, delay);
      signal?.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          resolve();
        },
        { once: true },
      );
    });
  }

  /** OpenRouter's reasoning field for a token limit, where 0 turns it off. */
  private reasoningSetting(
    tokens: number,
  ): { effort: "none" } | { max_tokens: number } {
    return tokens === 0 ? { effort: "none" } : { max_tokens: tokens };
  }

  /** The per-call timeout, joined with the caller's abort signal when given. */
  private signalFor(signal: AbortSignal | undefined): AbortSignal {
    const timeout = AbortSignal.timeout(INFERENCE_TIMEOUT_MILLISECONDS);

    return signal ? AbortSignal.any([timeout, signal]) : timeout;
  }

  /** Reads the call's token counts, or zeros when the provider sent none. */
  private usageOf(message: BaseMessage): TokenUsage {
    // LangChain's default message typing hides `usage_metadata`, so read it
    // through a schema rather than the declared type.
    const usage = usageMetadataSchema.safeParse(
      AIMessage.isInstance(message) ? message.usage_metadata : undefined,
    );

    return usage.success
      ? {
          inputTokens: usage.data.input_tokens,
          outputTokens: usage.data.output_tokens,
          totalTokens: usage.data.total_tokens,
        }
      : { inputTokens: 0, outputTokens: 0, totalTokens: 0 };
  }

  /**
   * Mirrors tenacity's `wait_exponential(multiplier=1, min=1, max=10)`, but
   * retries only transient failures and totals the usage of every attempt,
   * because a retried attempt is still billed.
   */
  private async withRetries<Output>(
    attempt: () => Promise<InferenceResult<Output>>,
    policy: RetryPolicy = this.chatPolicy,
    signal?: AbortSignal,
  ): Promise<InferenceResult<Output>> {
    let usage = EMPTY_USAGE;

    for (let attemptNumber = 1; ; attemptNumber += 1) {
      try {
        const result = await attempt();

        return {
          output: result.output,
          usage: this.addUsage(usage, result.usage),
        };
      } catch (error) {
        if (error instanceof InferenceMissError) {
          usage = this.addUsage(usage, error.usage);
        }

        signal?.throwIfAborted();

        if (
          attemptNumber >= policy.maximumAttempts ||
          !policy.shouldRetry(error)
        ) {
          throw this.inferenceFailuresService.asError(error);
        }

        const delay = this.delayBefore(attemptNumber, policy);
        this.logger.warn("⚠️ Retrying a failed inference call", undefined, {
          attempt: attemptNumber,
          delay,
          reason: this.inferenceFailuresService.asError(error).message,
        });
        await this.pause(delay, signal);
        signal?.throwIfAborted();
      }
    }
  }

  // 🌎 Public Methods

  /** Sums two token counts. */
  public addUsage(first: TokenUsage, second: TokenUsage): TokenUsage {
    return {
      inputTokens: first.inputTokens + second.inputTokens,
      outputTokens: first.outputTokens + second.outputTokens,
      totalTokens: first.totalTokens + second.totalTokens,
    };
  }

  /** Embeds texts in order, in batches of 500 that halve on a 5xx. */
  async embed(
    model: string,
    texts: string[],
    options: EmbedOptions = {},
  ): Promise<InferenceResult<EmbeddingResult>> {
    const pending = this.chunk(texts, EMBEDDING_BATCH_SIZE);
    const vectors: number[][] = [];
    let usage = EMPTY_USAGE;
    let producedBy = model;

    for (let batch = pending.shift(); batch; batch = pending.shift()) {
      try {
        const result = await this.embedBatch(model, batch, options);

        vectors.push(...result.output.vectors);
        usage = this.addUsage(usage, result.usage);
        producedBy = result.output.model;
      } catch (error) {
        if (
          batch.length < 2 ||
          !this.inferenceFailuresService.isServerFailure(error)
        ) {
          throw error;
        }

        pending.unshift(...this.chunk(batch, Math.ceil(batch.length / 2)));
      }
    }

    return { output: { model: producedBy, vectors }, usage };
  }

  /** Embeds texts in one request, never retrying, for a caller with a deadline. */
  async embedOnce(
    model: string,
    texts: string[],
    options: EmbedOptions = {},
  ): Promise<InferenceResult<EmbeddingResult>> {
    return this.embeddings.request(model, texts, options);
  }

  /** Generates text at the tier's temperature. */
  async generate(
    tier: InferenceTier,
    input: BaseLanguageModelInput,
    signal?: AbortSignal,
  ): Promise<InferenceResult<string>> {
    return this.withRetries(
      async () => {
        await this.rateLimiter.acquire();

        const message = await this.model(tier).invoke(input, {
          signal: this.signalFor(signal),
        });
        const usage = this.usageOf(message);

        if (message.text.trim() === "") {
          throw new InferenceMissError("The model returned blank text", usage);
        }

        return { output: message.text, usage };
      },
      this.chatPolicy,
      signal,
    );
  }

  /** Generates output that must satisfy the Zod schema; a miss is retried. */
  async generateStructured<Output extends Record<string, unknown>>(
    tier: InferenceTier,
    schema: z.ZodType<Output>,
    { input, reasoningTokens, signal }: StructuredRequest,
  ): Promise<InferenceResult<Output>> {
    // LangChain types `parsed` as always present, but its parser reports a
    // miss as `null` or `undefined`, so the runnable is typed for what it really returns.
    const runnable: Runnable<
      BaseLanguageModelInput,
      { parsed: null | Output | undefined; raw: BaseMessage }
    > = this.model(tier, reasoningTokens).withStructuredOutput<Output>(schema, {
      includeRaw: true,
    });

    return this.withRetries(
      async () => {
        await this.rateLimiter.acquire();

        const { parsed, raw } = await runnable.invoke(input, {
          signal: this.signalFor(signal),
        });

        if (parsed === null || parsed === undefined) {
          throw new InferenceMissError(
            "The model response did not match the schema",
            this.usageOf(raw),
          );
        }

        return { output: parsed, usage: this.usageOf(raw) };
      },
      this.chatPolicy,
      signal,
    );
  }
}
