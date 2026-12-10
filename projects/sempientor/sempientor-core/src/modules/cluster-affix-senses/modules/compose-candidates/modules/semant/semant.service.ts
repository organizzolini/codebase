import { Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { DailyQuotaExhaustedError } from "@codebase/inference";

import { MorphemizeWordService } from "../morphemize-word/morphemize-word.service";
import { SynthesisModelError } from "../synthesize-definitions/synthesize-definitions.constants";
import { SynthesizeDefinitionsService } from "../synthesize-definitions/synthesize-definitions.service";

import {
  SEMANT_FAILURE_REASONS,
  SEMANT_NOTES,
  SemantConfigurationError,
  SemantInputError,
  semantInputSchema,
  SemantModelError,
} from "./semant.constants";
import {
  groupDictionary,
  isConfigurationFailure,
  isWholeWord,
  toReadings,
  verdictsOf,
} from "./semant.utilities";

import type {
  MorphemeSequence,
  MorphemizedWord,
} from "../morphemize-word/morphemize-word.types";
import type { SemantInput, SemantResult } from "./semant.types";

/**
 * Answers what a word means: the dictionary's definitions when it is attested
 * and they are wanted, otherwise definitions inferred from its morphemes by one
 * model request. It records nothing.
 */
@Injectable()
export class SemantService {
  // 🏗 Dependency Injection

  constructor(
    private readonly morphemizer: MorphemizeWordService,
    private readonly synthesizer: SynthesizeDefinitionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The inference over the readings, or a result saying the quota stopped it; any other model error is typed. */
  private async infer(
    morphemized: MorphemizedWord,
    request: {
      includeDictionary: boolean;
      limit: number;
      note: null | string;
      sequences: readonly MorphemeSequence[];
    },
  ): Promise<SemantResult> {
    const { attested, sequencesFound, truncated, word } = morphemized;
    const { sequences } = request;
    const base = {
      attested,
      dictionary: null,
      includeDictionary: request.includeDictionary,
      language: morphemized.language,
      note: request.note,
      sequencesFound,
      source: "synthesis" as const,
      truncated,
      word,
    };

    try {
      const definitions = await this.synthesizer.synthesizeDefinitions({
        limit: request.limit,
        sequences,
        word,
      });

      return {
        ...base,
        model: definitions.model,
        quotaExhausted: false,
        readings: toReadings(
          sequences,
          verdictsOf(definitions, sequences.length),
        ),
        requests: definitions.requests,
        version: definitions.version,
      };
    } catch (error) {
      if (error instanceof ZodError) throw new SemantConfigurationError(error);

      if (!(error instanceof SynthesisModelError)) throw error;

      if (error.cause instanceof DailyQuotaExhaustedError) {
        return {
          ...base,
          model: null,
          quotaExhausted: true,
          readings: toReadings(
            sequences,
            sequences.map(() => ({
              failure: SEMANT_FAILURE_REASONS.quota,
              synthesis: null,
            })),
          ),
          requests: 0,
          version: null,
        };
      }

      throw isConfigurationFailure(error.cause)
        ? new SemantConfigurationError(error.cause)
        : new SemantModelError(error.cause);
    }
  }

  // 🌎 Public Methods

  /** Answers from the dictionary if the word is attested and it is wanted, else infers from its morphemes. */
  async semant(input: SemantInput): Promise<SemantResult> {
    const parsed = semantInputSchema.safeParse(input);

    if (!parsed.success) throw new SemantInputError(parsed.error);

    const { includeDictionary, language, limit, word } = parsed.data;
    const morphemized = await this.morphemizer.morphemizeWord({
      language,
      limit,
      word,
    });
    const entries = groupDictionary(morphemized.attestedSenses);
    const shared = {
      attested: morphemized.attested,
      includeDictionary,
      language: morphemized.language,
      model: null,
      note: null,
      quotaExhausted: false,
      requests: 0,
      sequencesFound: morphemized.sequencesFound,
      truncated: morphemized.truncated,
      version: null,
      word: morphemized.word,
    };

    if (includeDictionary && entries.length > 0) {
      return {
        ...shared,
        dictionary: entries,
        readings: toReadings(morphemized.sequences),
        source: "dictionary",
      };
    }

    const forced = !includeDictionary && morphemized.attested;
    const sequences = forced
      ? morphemized.sequences.filter((sequence) => !isWholeWord(sequence))
      : morphemized.sequences;
    const dropped = sequences.length < morphemized.sequences.length;
    const note = dropped ? SEMANT_NOTES.dropped : null;

    if (sequences.length === 0) {
      return {
        ...shared,
        dictionary: null,
        note: dropped ? SEMANT_NOTES.none : null,
        readings: [],
        source: "none",
      };
    }

    return this.infer(morphemized, {
      includeDictionary,
      limit,
      note,
      sequences,
    });
  }
}
