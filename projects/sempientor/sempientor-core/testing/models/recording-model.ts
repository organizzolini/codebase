import { DailyQuotaExhaustedError } from "@codebase/inference";

import { NO_USAGE } from "../../src/modules/model/model.constants";
import { MissingCapturedResponseError } from "../../src/modules/model/modules/deterministic-model/deterministic-model.constants";

import type { Model, ModelResult } from "../../src/modules/model/model.types";
import type { InferenceTier } from "@codebase/inference";
import type { z } from "zod";

/**
 * The deterministic model that records each prompt it is asked and can refuse
 * with a spent quota from a given call on.
 */
export class RecordingModel implements Model {
  constructor(
    private readonly base: Model,
    private readonly quotaAfterCalls = Number.POSITIVE_INFINITY,
    private readonly fallback?: string,
  ) {}

  readonly prompts: string[] = [];

  /** The wrapped model's embedding model. */
  get embeddingModel(): string {
    return this.base.embeddingModel;
  }

  /** The wrapped model's embedding version. */
  get embeddingVersion(): string {
    return this.base.embeddingVersion;
  }

  /** The wrapped model's generation model. */
  get generationModel(): string {
    return this.base.generationModel;
  }

  /** The wrapped model's generation version. */
  get generationVersion(): string {
    return this.base.generationVersion;
  }

  /** Embeds with the wrapped model. */
  async embed(
    texts: string[],
    options?: { dimensions?: number },
  ): ReturnType<Model["embed"]> {
    return this.base.embed(texts, options);
  }

  /** Generates text with the wrapped model. */
  async generate(
    tier: InferenceTier,
    prompt: string,
  ): ReturnType<Model["generate"]> {
    return this.base.generate(tier, prompt);
  }

  /** Answers a structured request from the wrapped model, then the fallback; refuses with a spent quota past its limit. */
  async generateStructured<Output extends Record<string, unknown>>(
    tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    if (this.prompts.length >= this.quotaAfterCalls) {
      throw new DailyQuotaExhaustedError(1);
    }

    this.prompts.push(prompt);

    try {
      return await this.base.generateStructured(tier, schema, prompt);
    } catch (error) {
      if (
        this.fallback === undefined ||
        !(error instanceof MissingCapturedResponseError)
      ) {
        throw error;
      }

      return {
        output: schema.parse({ definition: this.fallback }),
        usage: NO_USAGE,
      };
    }
  }
}
