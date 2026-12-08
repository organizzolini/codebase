import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { InferenceService } from "@codebase/inference";

import {
  modelEnvironmentSchema,
  OPENROUTER_EMBEDDING_VERSION,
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
 * model `OPENROUTER_EMBEDDING_MODEL` names, which it requires at startup.
 */
@Injectable()
export class ModelService implements Model {
  // 🏗 Dependency Injection

  constructor(
    private readonly inference: InferenceService,
    @Inject(ConfigService) configuration: ModelConfiguration,
  ) {
    this.embeddingModel = modelEnvironmentSchema.parse({
      OPENROUTER_EMBEDDING_MODEL: configuration.get(
        "OPENROUTER_EMBEDDING_MODEL",
      ),
    }).OPENROUTER_EMBEDDING_MODEL;
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  readonly embeddingModel: string;

  readonly embeddingVersion = OPENROUTER_EMBEDDING_VERSION;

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
    return this.inference.generateStructured(tier, schema, prompt);
  }
}
