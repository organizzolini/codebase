import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { InferenceMissError } from "@codebase/inference";

import { MODEL } from "../../../../../model/model.constants";

import {
  SynthesisConfigurationError,
  SynthesisModelError,
  synthesisReplySchema,
  SYNTHESIZE_TIER,
  synthesizeDefinitionsInputSchema,
} from "./synthesize-definitions.constants";
import {
  interpretReply,
  settle,
  synthesisPrompt,
} from "./synthesize-definitions.utilities";

import type { Model } from "../../../../../model/model.types";
import type { MorphemeSequence } from "../morphemize-word/morphemize-word.types";
import type {
  SynthesisFailure,
  SynthesizedDefinitions,
  SynthesizeDefinitionsInput,
  SynthesizedSequence,
} from "./synthesize-definitions.types";
import type { z } from "zod";

/**
 * Infers definitions, a part of speech and commentary for a word from the
 * senses of its morphemes, in one model request. It reads and writes no
 * database; the sequences it is given are the whole of its evidence.
 */
@Injectable()
export class SynthesizeDefinitionsService {
  // 🏗 Dependency Injection

  constructor(@Inject(MODEL) private readonly model: Model) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The generation model's name; an unset variable is a `SynthesisConfigurationError`, so no request is spent on it. */
  private modelName(): string {
    try {
      return this.model.generationModel;
    } catch (error) {
      if (error instanceof ZodError)
        throw new SynthesisConfigurationError(error);

      throw error;
    }
  }

  /** The model's structured reply, or nothing when it fits no schema; any other error is a model error. */
  private async reply(
    prompt: string,
  ): Promise<undefined | z.output<typeof synthesisReplySchema>> {
    try {
      const { output } = await this.model.generateStructured(
        SYNTHESIZE_TIER,
        synthesisReplySchema,
        prompt,
      );

      return output;
    } catch (error) {
      if (error instanceof ZodError || error instanceof InferenceMissError) {
        return undefined;
      }

      throw new SynthesisModelError(error);
    }
  }

  // 🌎 Public Methods

  /** Infers a synthesis for each of the top sequences with one request; none is sent for a word with no sequence. */
  async synthesizeDefinitions(
    input: SynthesizeDefinitionsInput,
  ): Promise<SynthesizedDefinitions> {
    const { limit, word } = synthesizeDefinitionsInputSchema.parse(input);
    const kept: readonly MorphemeSequence[] = input.sequences.slice(0, limit);

    if (kept.length === 0) {
      return {
        failed: [],
        model: null,
        outcome: "no-sequences",
        requests: 0,
        synthesized: [],
        version: null,
        word,
      };
    }

    const model = this.modelName();
    const reply = await this.reply(synthesisPrompt(word, kept));
    const named =
      reply === undefined ? undefined : interpretReply(reply, kept.length);
    const synthesized: SynthesizedSequence[] = [];
    const failed: SynthesisFailure[] = [];

    for (const sequence of kept.keys()) {
      const settled = settle(named, sequence);

      if ("synthesis" in settled) {
        synthesized.push({ ...settled.synthesis, sequence });
      } else {
        failed.push({ reason: settled.reason, sequence });
      }
    }

    return {
      failed,
      model,
      outcome: "synthesized",
      requests: 1,
      synthesized,
      version: this.model.generationVersion,
      word,
    };
  }
}
