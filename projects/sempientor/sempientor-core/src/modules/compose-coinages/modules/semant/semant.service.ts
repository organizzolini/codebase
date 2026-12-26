import { Injectable } from "@nestjs/common";

import {
  DailyQuotaExhaustedError,
  GraphRunsService,
} from "@codebase/inference";

import { ModelFailuresService } from "../../../model/modules/model-failures/model-failures.service";

import { MorphemizeWordService } from "./modules/morphemize-word/morphemize-word.service";
import { SelectReadingsService } from "./modules/select-readings/select-readings.service";
import {
  SynthesisConfigurationError,
  SynthesisModelError,
} from "./modules/synthesize-definitions/synthesize-definitions.constants";
import { SynthesizeDefinitionsService } from "./modules/synthesize-definitions/synthesize-definitions.service";
import {
  SEMANT_FAILURE_REASONS,
  SEMANT_NOTES,
  SemantConfigurationError,
  SemantInputError,
  semantInputSchema,
  SemantModelError,
} from "./semant.constants";

import type {
  MorphemeSequence,
  MorphemizedWord,
} from "./modules/morphemize-word/morphemize-word.types";
import type { SemantInput, SemantRequest, SemantResult } from "./semant.types";

/**
 * Answers what a word means: the dictionary's definitions when it is attested
 * and they are wanted, otherwise definitions inferred from its morphemes by one
 * model request. Each answer is recorded once in a thread of its own.
 */
@Injectable()
export class SemantService {
  // 🏗 Dependency Injection

  constructor(
    private readonly morphemizer: MorphemizeWordService,
    private readonly readings: SelectReadingsService,
    private readonly synthesizer: SynthesizeDefinitionsService,
    private readonly graphRuns: GraphRunsService,
    private readonly modelFailuresService: ModelFailuresService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The answer to a parsed request: the dictionary's, else an inference from its readings, else none. */
  private async answer(request: SemantRequest): Promise<SemantResult> {
    const { includeDictionary, language, limit, offset, word } = request;
    // One reading more than skipped and asked for, since forcing inference drops the word's own
    // reading, which ranks first; `truncated` and `sequencesFound` are computed after.
    const morphemized = await this.morphemizer.morphemizeWord({
      language,
      limit: limit + offset + 1,
      word,
    });
    const entries = this.readings.groupDictionary(morphemized.attestedSenses);
    const answeredByDictionary = includeDictionary && entries.length > 0;
    const { found, note, sequences } = this.readings.selectReadings(
      morphemized,
      answeredByDictionary,
      { limit, offset },
    );
    const shared = {
      attested: morphemized.attested,
      includeDictionary,
      language: morphemized.language,
      model: null,
      note: null,
      quotaExhausted: false,
      requests: 0,
      sequencesFound: found,
      truncated: found > offset + sequences.length,
      version: null,
      word: morphemized.word,
    };

    if (answeredByDictionary) {
      return {
        ...shared,
        dictionary: entries,
        readings: this.readings.toReadings(sequences, [], offset),
        source: "dictionary",
      };
    }

    if (sequences.length === 0) {
      return {
        ...shared,
        dictionary: null,
        note: note === null ? null : SEMANT_NOTES.none,
        readings: [],
        source: "none",
      };
    }

    return this.infer(morphemized, {
      includeDictionary,
      limit,
      note,
      offset,
      sequences,
      sequencesFound: shared.sequencesFound,
      truncated: shared.truncated,
    });
  }

  /** The inference over the readings, or a result saying the quota stopped it; any other model error is typed. */
  private async infer(
    morphemized: MorphemizedWord,
    request: {
      includeDictionary: boolean;
      limit: number;
      note: null | string;
      offset: number;
      sequences: readonly MorphemeSequence[];
      sequencesFound: number;
      truncated: boolean;
    },
  ): Promise<SemantResult> {
    const { attested, word } = morphemized;
    const { offset, sequences, sequencesFound, truncated } = request;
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
        readings: this.readings.toReadings(
          sequences,
          this.readings.verdictsOf(definitions, sequences.length),
          offset,
        ),
        requests: definitions.requests,
        version: definitions.version,
      };
    } catch (error) {
      if (error instanceof SynthesisConfigurationError) {
        throw new SemantConfigurationError(error.cause);
      }

      if (!(error instanceof SynthesisModelError)) throw error;

      if (error.cause instanceof DailyQuotaExhaustedError) {
        return {
          ...base,
          model: null,
          quotaExhausted: true,
          readings: this.readings.toReadings(
            sequences,
            sequences.map(() => ({
              failure: SEMANT_FAILURE_REASONS.quota,
              synthesis: null,
            })),
            offset,
          ),
          requests: 0,
          version: null,
        };
      }

      throw this.modelFailuresService.isConfigurationFailure(error.cause)
        ? new SemantConfigurationError(error.cause)
        : new SemantModelError(error.cause);
    }
  }

  // 🌎 Public Methods

  /** Answers from the dictionary if the word is attested and it is wanted, else infers from its morphemes, and records the answer. */
  async semant(input: SemantInput): Promise<SemantResult> {
    const parsed = semantInputSchema.safeParse(input);

    if (!parsed.success) throw new SemantInputError(parsed.error);

    const request = parsed.data;
    const result = await this.answer(request);

    await this.graphRuns.recordOnce(
      {
        arguments: {
          includeDictionary: request.includeDictionary,
          language: request.language,
          limit: request.limit,
          offset: request.offset,
          word: request.word,
        },
        command: "semant",
      },
      result,
    );

    return result;
  }
}
