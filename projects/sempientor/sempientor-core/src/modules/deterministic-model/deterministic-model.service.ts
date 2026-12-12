import { Inject, Injectable, Optional } from "@nestjs/common";

import { NO_USAGE } from "../model/model.constants";

import {
  CapturedResponseNotTextError,
  DETERMINISTIC_EMBEDDING_DIMENSIONS,
  DETERMINISTIC_EMBEDDING_MODEL,
  DETERMINISTIC_EMBEDDING_VERSION,
  DETERMINISTIC_GENERATION_MODEL,
  DETERMINISTIC_GENERATION_VERSION,
  DETERMINISTIC_MODEL_OPTIONS,
  MissingCapturedResponseError,
} from "./deterministic-model.constants";
import { hashVector } from "./deterministic-model.utilities";

import type { Model, ModelResult } from "../model/model.types";
import type { DeterministicModelOptions } from "./deterministic-model.types";
import type {
  EmbeddingResult,
  EmbedOptions,
  InferenceTier,
} from "@codebase/inference";
import type { z } from "zod";

/**
 * The model contract with no network: it replays responses captured from a
 * real model, keyed by prompt, and embeds a text as a unit vector its hash fixes.
 */
@Injectable()
export class DeterministicModelService implements Model {
  // 🏗 Dependency Injection

  constructor(
    @Optional()
    @Inject(DETERMINISTIC_MODEL_OPTIONS)
    private readonly options: DeterministicModelOptions = {},
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  readonly embeddingModel = DETERMINISTIC_EMBEDDING_MODEL;

  readonly embeddingVersion = DETERMINISTIC_EMBEDDING_VERSION;

  readonly generationModel = DETERMINISTIC_GENERATION_MODEL;

  readonly generationVersion = DETERMINISTIC_GENERATION_VERSION;

  // 🔏 Private Methods

  /** The captured response to a prompt, or an error when none was captured. */
  private captured(prompt: string): unknown {
    const responses = this.options.responses ?? {};

    if (!Object.hasOwn(responses, prompt)) {
      throw new MissingCapturedResponseError(prompt);
    }

    return responses[prompt];
  }

  /** Wraps a value as the result of a call that cost nothing. */
  private async result<Output>(
    value: () => Output,
  ): Promise<ModelResult<Output>> {
    return { output: await Promise.resolve().then(value), usage: NO_USAGE };
  }

  // 🌎 Public Methods

  /** Embeds each text as a unit vector fixed by its hash. */
  async embed(
    texts: string[],
    options: EmbedOptions = {},
  ): Promise<ModelResult<EmbeddingResult>> {
    const dimensions =
      options.dimensions ??
      this.options.dimensions ??
      DETERMINISTIC_EMBEDDING_DIMENSIONS;

    return this.result(() => ({
      model: this.embeddingModel,
      vectors: texts.map((text) => hashVector(text, dimensions)),
    }));
  }

  /** Replays the text captured for the prompt. */
  async generate(
    _tier: InferenceTier,
    prompt: string,
  ): Promise<ModelResult<string>> {
    return this.result(() => {
      const response = this.captured(prompt);

      if (typeof response !== "string") {
        throw new CapturedResponseNotTextError(prompt);
      }

      return response;
    });
  }

  /** Replays the structure captured for the prompt, validated by the schema. */
  async generateStructured<Output extends Record<string, unknown>>(
    _tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    return this.result(() => schema.parse(this.captured(prompt)));
  }
}
