import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { InferenceService } from "@codebase/inference";

import {
  generationEnvironmentSchema,
  modelEnvironmentSchema,
  OPENROUTER_EMBEDDING_VERSION,
  OPENROUTER_GENERATION_VERSION,
  STRUCTURED_REASONING_TOKENS,
} from "./model.constants";

import type { Model, ModelConfiguration, ModelResult } from "./model.types";
import type {
  EmbeddingResult,
  EmbedOptions,
  InferenceTier,
} from "@codebase/inference";
import type { z } from "zod";

/**
 * The model contract over the shared inference service, embedding with the
 * model `OPENROUTER_EMBEDDING_MODEL` names, read on first use, so booting never fails.
 */
@Injectable()
export class ModelService implements Model {
  // 🏗 Dependency Injection

  constructor(
    private readonly inference: InferenceService,
    @Inject(ConfigService)
    private readonly configuration: ModelConfiguration,
  ) {}

  // 🔐 Private Fields

  private cachedEmbeddingModel: string | undefined;

  private cachedGenerationModel: string | undefined;

  // 🔑 Public Fields

  readonly embeddingVersion = OPENROUTER_EMBEDDING_VERSION;

  readonly generationVersion = OPENROUTER_GENERATION_VERSION;

  /** The configured embedding model id; throws a `ZodError` when unset. */
  get embeddingModel(): string {
    this.cachedEmbeddingModel ??= modelEnvironmentSchema.parse({
      OPENROUTER_EMBEDDING_MODEL: this.configuration.get(
        "OPENROUTER_EMBEDDING_MODEL",
      ),
    }).OPENROUTER_EMBEDDING_MODEL;

    return this.cachedEmbeddingModel;
  }

  /** The configured chat model id; throws a `ZodError` when unset. */
  get generationModel(): string {
    this.cachedGenerationModel ??= generationEnvironmentSchema.parse({
      OPENROUTER_MODEL: this.configuration.get("OPENROUTER_MODEL"),
    }).OPENROUTER_MODEL;

    return this.cachedGenerationModel;
  }

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Embeds texts with the configured model. */
  async embed(
    texts: string[],
    options: EmbedOptions = {},
  ): Promise<ModelResult<EmbeddingResult>> {
    return this.inference.embed(this.embeddingModel, texts, options);
  }

  /** Generates text through the inference service. */
  async generate(
    tier: InferenceTier,
    prompt: string,
  ): Promise<ModelResult<string>> {
    return this.inference.generate(tier, prompt);
  }

  /** Generates schema-valid output through the inference service. */
  async generateStructured<Output extends Record<string, unknown>>(
    tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    return this.inference.generateStructured(tier, schema, {
      input: prompt,
      reasoningTokens: STRUCTURED_REASONING_TOKENS,
    });
  }
}
