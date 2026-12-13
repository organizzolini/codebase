import { AIMessage } from "@langchain/core/messages";
import { ChatOpenRouter } from "@langchain/openrouter";
import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { LoggerService } from "@codebase/observability";

import {
  EMPTY_USAGE,
  INFERENCE_MAXIMUM_ATTEMPTS,
  INFERENCE_TIER_TEMPERATURES,
  INFERENCE_TIMEOUT_MILLISECONDS,
  InferenceMissError,
  usageMetadataSchema,
} from "./inference.constants";
import {
  addUsage,
  isTransientFailure,
  pause,
  retryDelay,
} from "./inference.utilities";

import type {
  InferenceConfiguration,
  InferenceResult,
  InferenceTier,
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
 */
@Injectable()
export class InferenceService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ConfigService)
    private readonly configuration: InferenceConfiguration,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(InferenceService.name);
  }

  // 🔐 Private Fields

  private readonly models = new Map<InferenceTier, ChatOpenRouter>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds each tier's model once, on first use. */
  private model(tier: InferenceTier): ChatOpenRouter {
    const existing = this.models.get(tier);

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
    });
    this.models.set(tier, created);

    return created;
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
    signal?: AbortSignal,
  ): Promise<InferenceResult<Output>> {
    let usage = EMPTY_USAGE;

    for (let attemptNumber = 1; ; attemptNumber += 1) {
      try {
        const result = await attempt();

        return { output: result.output, usage: addUsage(usage, result.usage) };
      } catch (error) {
        if (error instanceof InferenceMissError) {
          usage = addUsage(usage, error.usage);
        }

        signal?.throwIfAborted();

        if (
          attemptNumber >= INFERENCE_MAXIMUM_ATTEMPTS ||
          !isTransientFailure(error)
        ) {
          throw error instanceof Error ? error : new Error(String(error));
        }

        const delay = retryDelay(attemptNumber);
        this.logger.warn("⚠️ Retrying a failed inference call", undefined, {
          attempt: attemptNumber,
          delay,
          reason: error instanceof Error ? error.message : String(error),
        });
        await pause(delay, signal);
        signal?.throwIfAborted();
      }
    }
  }

  // 🌎 Public Methods

  /** Generates text at the tier's temperature. */
  async generate(
    tier: InferenceTier,
    input: BaseLanguageModelInput,
    signal?: AbortSignal,
  ): Promise<InferenceResult<string>> {
    return this.withRetries(async () => {
      const message = await this.model(tier).invoke(input, {
        signal: this.signalFor(signal),
      });
      const usage = this.usageOf(message);

      if (message.text.trim() === "") {
        throw new InferenceMissError("The model returned blank text", usage);
      }

      return { output: message.text, usage };
    }, signal);
  }

  /** Generates output that must satisfy the Zod schema; a miss is retried. */
  async generateStructured<Output extends Record<string, unknown>>(
    tier: InferenceTier,
    schema: z.ZodType<Output>,
    { input, signal }: StructuredRequest,
  ): Promise<InferenceResult<Output>> {
    // LangChain types `parsed` as always present, but its parser reports a
    // miss as `null`, so the runnable is typed for what it really returns.
    const runnable: Runnable<
      BaseLanguageModelInput,
      { parsed: null | Output; raw: BaseMessage }
    > = this.model(tier).withStructuredOutput<Output>(schema, {
      includeRaw: true,
    });

    return this.withRetries(async () => {
      const { parsed, raw } = await runnable.invoke(input, {
        signal: this.signalFor(signal),
      });

      if (parsed === null) {
        throw new InferenceMissError(
          "The model response did not match the schema",
          this.usageOf(raw),
        );
      }

      return { output: parsed, usage: this.usageOf(raw) };
    }, signal);
  }
}
