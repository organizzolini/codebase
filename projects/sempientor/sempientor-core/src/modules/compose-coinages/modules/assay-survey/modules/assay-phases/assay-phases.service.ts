import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { InferenceMissError } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { EMBEDDING_COLUMN_WIDTH } from "../../../../../embed-senses/embed-senses.constants";
import { VectorsService } from "../../../../../embed-senses/modules/vectors/vectors.service";
import { MODEL } from "../../../../../model/model.constants";
import { SimilarSensesService } from "../../../../../similar-senses/similar-senses.service";
import {
  JUDGE_TIER,
  MeaningEmbeddingCountError,
} from "../../../../compose-coinages.constants";

import {
  EMBEDDED_AFTER_SQL,
  NEW_SENSE_SIMILARITY,
  NEXT_WAVE_SQL,
  READING_JUDGE_INSTRUCTIONS,
  readingJudgmentsSchema,
  SENSE_WORDS_SQL,
  STORE_EMBEDDINGS_SQL,
  STORE_JUDGMENTS_SQL,
  STORE_PLACEMENTS_SQL,
  WAVE_EMBEDS_SQL,
  WAVE_UNJUDGED_SQL,
} from "./assay-phases.constants";
import { ScoreCoinagesService } from "./modules/score-coinages/score-coinages.service";

import type { Model } from "../../../../../model/model.types";
import type {
  JudgedBatch,
  PendingReading,
  PlacedBatch,
  RatedReading,
} from "./assay-phases.types";
import type { z } from "zod";

/**
 * Fills a survey's meaning columns a batch at a time: embeds each reading's
 * gloss, places it against the nearest word, and has the model judge it.
 *
 * Each batch writes before it returns, so a stopped run repeats none. Never
 * writes words or senses.
 */
@Injectable()
export class AssayPhasesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly similarSenses: SimilarSensesService,
    @Inject(MODEL) private readonly model: Model,
    private readonly scoreCoinages: ScoreCoinagesService,
    private readonly vectorsService: VectorsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The text on one line with no angle brackets, so it cannot open or close a tag. */
  private plain(text: string): string {
    return text.replaceAll(/[\r\n]+/gu, " ").replaceAll(/[<>]/gu, "");
  }

  /** What the judge is shown of a reading. */
  private readingText(reading: PendingReading): string {
    const nearest =
      reading.nearestLemma === null
        ? "Nearest existing word: none found"
        : `Nearest existing word: ${this.plain(reading.nearestLemma)} (similarity ${(reading.nearestSimilarity ?? 0).toFixed(2)})`;

    return [
      this.plain(reading.form),
      `Meaning: ${this.plain(reading.gloss ?? reading.form)}`,
      nearest,
    ].join("\n");
  }

  /** The judge's structured reply to a group, or nothing when it fits no schema; other errors surface. */
  private async reply(
    group: readonly PendingReading[],
  ): Promise<undefined | z.output<typeof readingJudgmentsSchema>> {
    try {
      const { output } = await this.model.generateStructured(
        JUDGE_TIER,
        readingJudgmentsSchema,
        this.readingPrompt(group),
      );

      return output;
    } catch (error) {
      if (error instanceof ZodError || error instanceof InferenceMissError) {
        return undefined;
      }

      throw error;
    }
  }

  // 🌎 Public Methods

  /** The ratings the reply gave, by reading; one missing, repeated or outside the group is left out. */
  applyReadingJudgments(
    group: readonly PendingReading[],
    output: z.output<typeof readingJudgmentsSchema>,
  ): RatedReading[] {
    const rated = new Map<string, RatedReading>();

    for (const { rating, reading, verdict } of output.judgments) {
      const found = group[reading - 1];

      if (found !== undefined && !rated.has(found.id)) {
        rated.set(found.id, { id: found.id, rating, verdict });
      }
    }

    return [...rated.values()];
  }

  /** Embeds the wave's next coinages still lacking a gloss embedding by the model, and returns how many. */
  async embedGlosses(wave: readonly string[], limit: number): Promise<number> {
    const readings = await this.dataSource.query<PendingReading[]>(
      WAVE_EMBEDS_SQL,
      [wave, this.model.embeddingModel, limit],
    );

    if (readings.length === 0) {
      return 0;
    }

    const { output } = await this.model.embed(
      readings.map(({ form, gloss }) => gloss ?? form),
      { dimensions: EMBEDDING_COLUMN_WIDTH },
    );

    if (output.vectors.length !== readings.length) {
      throw new MeaningEmbeddingCountError(
        readings.length,
        output.vectors.length,
      );
    }

    this.vectorsService.assertVectorWidth(
      output.vectors,
      EMBEDDING_COLUMN_WIDTH,
    );
    await this.dataSource.query(STORE_EMBEDDINGS_SQL, [
      readings.map(({ id }) => id),
      output.vectors.map((vector) => this.vectorsService.vectorLiteral(vector)),
      this.model.embeddingModel,
    ]);

    return readings.length;
  }

  /** Has the model judge the wave's next unrated coinages in one request, records the ratings and scores those coinages again. */
  async judgeReadings(
    { surveyId, wave }: { surveyId: string; wave: readonly string[] },
    limit: number,
    tried: readonly string[],
  ): Promise<JudgedBatch> {
    const group = await this.dataSource.query<PendingReading[]>(
      WAVE_UNJUDGED_SQL,
      [wave, tried, limit],
    );

    if (group.length === 0) {
      return { attempted: 0, judged: 0, unrated: [] };
    }

    const reply = await this.reply(group);
    const rated =
      reply === undefined ? [] : this.applyReadingJudgments(group, reply);

    if (rated.length > 0) {
      const ids = rated.map(({ id }) => id);

      // One transaction, so a judged reading never keeps a score from before its rating.
      await this.dataSource.transaction(async (manager) => {
        await manager.query(STORE_JUDGMENTS_SQL, [
          ids,
          rated.map(({ rating }) => rating),
          rated.map(({ verdict }) => verdict),
        ]);
        await this.scoreCoinages.rescore(surveyId, ids, manager);
      });
    }

    const ratedIds = new Set(rated.map(({ id }) => id));

    return {
      attempted: group.length,
      judged: rated.length,
      unrated: group.map(({ id }) => id).filter((id) => !ratedIds.has(id)),
    };
  }

  /** The next unjudged coinages of the survey, each affix sense's best before any sense's next, leaving out those tried. */
  async nextWave(
    surveyId: string,
    tried: readonly string[],
    size: number,
  ): Promise<string[]> {
    const rows = await this.dataSource.query<{ id: string }[]>(NEXT_WAVE_SQL, [
      surveyId,
      tried,
      size,
    ]);

    return rows.map(({ id }) => id);
  }

  /** Places the wave's next embedded coinages after the cursor against the nearest word, database only. */
  async placeReadings(
    wave: readonly string[],
    after: null | string,
    limit: number,
  ): Promise<PlacedBatch> {
    const readings = await this.dataSource.query<
      { id: string; vector: string }[]
    >(EMBEDDED_AFTER_SQL, [wave, this.model.embeddingModel, after, limit]);
    const nearest: (undefined | { senseId: string; similarity: number })[] = [];

    for (const { vector } of readings) {
      const [found] = await this.similarSenses.findSimilar({
        count: 1,
        point: JSON.parse(vector) as number[],
      });

      nearest.push(found);
    }

    const senses = await this.dataSource.query<
      { id: string; wordId: string }[]
    >(SENSE_WORDS_SQL, [nearest.map((found) => found?.senseId ?? null)]);
    const wordOf = new Map(senses.map(({ id, wordId }) => [id, wordId]));

    await this.dataSource.query(STORE_PLACEMENTS_SQL, [
      readings.map(({ id }) => id),
      nearest.map((found) => wordOf.get(found?.senseId ?? "") ?? null),
      nearest.map((found) => found?.similarity ?? null),
      this.model.embeddingModel,
      NEW_SENSE_SIMILARITY,
    ]);

    return { count: readings.length, last: readings.at(-1)?.id ?? null };
  }

  /** The request for one group: the instructions, then each reading in its own numbered tag. */
  readingPrompt(group: readonly PendingReading[]): string {
    return [
      READING_JUDGE_INSTRUCTIONS,
      ...group.map(
        (reading, index) =>
          `<reading n="${index + 1}">\n${this.readingText(reading)}\n</reading>`,
      ),
    ].join("\n\n");
  }
}
