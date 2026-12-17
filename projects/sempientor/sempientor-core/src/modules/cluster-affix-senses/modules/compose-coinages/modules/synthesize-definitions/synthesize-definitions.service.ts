import { Inject, Injectable } from "@nestjs/common";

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
  readModelName,
  settle,
  structuredReply,
  synthesisPrompt,
} from "./synthesize-definitions.utilities";

import type { Model } from "../../../../../model/model.types";
import type { MorphemeSequence } from "../semant/modules/morphemize-word/morphemize-word.types";
import type {
  SynthesisFailure,
  SynthesizedDefinitions,
  SynthesizeDefinitionsInput,
  SynthesizedSequence,
} from "./synthesize-definitions.types";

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

    const model = readModelName(
      this.model,
      (cause) => new SynthesisConfigurationError(cause),
    );
    const reply = await structuredReply(
      this.model,
      {
        prompt: synthesisPrompt(word, kept),
        schema: synthesisReplySchema,
        tier: SYNTHESIZE_TIER,
      },
      (cause) => new SynthesisModelError(cause),
    );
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
