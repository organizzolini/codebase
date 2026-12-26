import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { KEY_SEPARATOR } from "../learn-phonotactics/learn-phonotactics.constants";
import { TranscriptionsService } from "../learn-phonotactics/modules/transcriptions/transcriptions.service";

import {
  BIPHONE_PROBABILITIES_SQL,
  modelOptionsSchema,
  SEGMENT_PROBABILITIES_SQL,
  transcriptionSchema,
} from "./score-wordlikeness.constants";

import type { Syllable } from "../learn-phonotactics/learn-phonotactics.types";
import type {
  BiphoneProbability,
  ModelOptions,
  SegmentProbability,
  WordlikenessModel,
  WordlikenessScore,
} from "./score-wordlikeness.types";

/**
 * Loads the learned phonotactic probabilities into memory, so sequences can be
 * scored by this service's methods without touching the database again.
 */
@Injectable()
export class ScoreWordlikenessService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly transcriptionsService: TranscriptionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The mean natural log of the probabilities, an unseen one standing in as `floor`. */
  private meanLog(
    probabilities: readonly (number | undefined)[],
    floor: number,
  ): number {
    const total = probabilities.reduce<number>(
      (sum, probability) => sum + Math.log(probability ?? floor),
      0,
    );

    return total / probabilities.length;
  }

  // 🌎 Public Methods

  /** Indexes the learned rows, and sets the floor to the lesser of the option and half the rarest seen probability. */
  public buildWordlikenessModel(
    segments: readonly SegmentProbability[],
    biphones: readonly BiphoneProbability[],
    options: ModelOptions = {},
  ): WordlikenessModel {
    const { floor } = modelOptionsSchema.parse(options);
    const rarest = Math.min(
      ...segments.map(({ probability }) => probability),
      ...biphones.map(({ probability }) => probability),
    );

    return {
      biphones: new Map(
        biphones.map(({ following, preceding, probability }) => [
          [preceding, following].join(KEY_SEPARATOR),
          probability,
        ]),
      ),
      floor: Math.min(floor, rarest / 2),
      segments: new Map(
        segments.map(({ probability, segment, slot, slotIndex }) => [
          [slot, slotIndex, segment].join(KEY_SEPARATOR),
          probability,
        ]),
      ),
    };
  }

  /** Reads every learned row into a model, failing when either table is empty. */
  async loadModel(): Promise<WordlikenessModel> {
    const segments = await this.dataSource.query<SegmentProbability[]>(
      SEGMENT_PROBABILITIES_SQL,
    );
    const biphones = await this.dataSource.query<BiphoneProbability[]>(
      BIPHONE_PROBABILITIES_SQL,
    );

    if (segments.length === 0 || biphones.length === 0) {
      throw new RangeError(
        "No phonotactic statistics are learned; run the learn-phonotactics command first.",
      );
    }

    return this.buildWordlikenessModel(segments, biphones);
  }

  /** Scores syllables: the mean log probability of their positioned segments averaged with that of their pairs. */
  public scoreSyllables(
    model: WordlikenessModel,
    syllables: readonly Syllable[],
  ): WordlikenessScore {
    if (syllables.length === 0) {
      throw new RangeError("Nothing to score: no syllables.");
    }

    const events = syllables.map((syllable) =>
      this.transcriptionsService.syllableEvents(syllable),
    );
    const segments = events.flatMap(({ segments: found }) =>
      found.map(({ segment, slot, slotIndex }) =>
        model.segments.get(
          [slot, slotIndex, segment.normalize("NFD")].join(KEY_SEPARATOR),
        ),
      ),
    );
    const pairs = events.flatMap(({ pairs: found }) =>
      found.map(([preceding, following]) =>
        model.biphones.get(
          [preceding.normalize("NFD"), following.normalize("NFD")].join(
            KEY_SEPARATOR,
          ),
        ),
      ),
    );
    const logProbability =
      (this.meanLog(segments, model.floor) + this.meanLog(pairs, model.floor)) /
      2;

    return {
      logProbability,
      score: Math.exp(logProbability),
      unseen: [...segments, ...pairs].filter((value) => value === undefined)
        .length,
    };
  }

  /** Scores a phonemic transcription such as `/ˈkæt/`, splitting it into syllables as the learner does. */
  public scoreTranscription(
    model: WordlikenessModel,
    transcription: string,
  ): WordlikenessScore {
    const syllables = this.transcriptionsService.parseTranscription(
      transcriptionSchema.parse(transcription),
    );

    if (syllables === undefined) {
      throw new RangeError(
        `Not a clean phonemic transcription: ${transcription}`,
      );
    }

    return this.scoreSyllables(model, syllables);
  }
}
