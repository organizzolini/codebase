import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  ANALYZE_READINGS_SQL,
  composeCoinagesInputSchema,
  READING_BASES_SQL,
  READING_BATCH_SIZE,
  READING_COUNT_SQL,
  READING_PARTS_SQL,
  READING_SENSES_SQL,
  READINGS_SQL,
  REPEATED_PAIRS_SQL,
  SURVEY_SQL,
} from "./compose-coinages.constants";
import { ComposeReadingsService } from "./modules/compose-readings/compose-readings.service";

import type {
  ComposeCoinagesInput,
  ComposeCoinagesSummary,
  Reading,
  ReadingBase,
  ReadingSense,
} from "./compose-coinages.types";
import type { EntityManager } from "typeorm";

/**
 * Composes the readings of a morphological survey by applying each affix sense
 * to the roots that are words, flagging a broken spelling, an existing word
 * and a base part of speech the sense does not select, and never dropping one.
 */
@Injectable()
export class ComposeCoinagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly readings: ComposeReadingsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Applies every sense of every affix to the bases, keeping the readings that repeat no morpheme. */
  private async composeReadingsOf(
    manager: EntityManager,
    request: {
      form: string | undefined;
      language: string;
      limit: number;
      minimumProductivity: number;
    },
  ): Promise<Reading[]> {
    const senses = await manager.query<ReadingSense[]>(READING_SENSES_SQL, [
      request.language,
      request.form ?? null,
      ["prefix", "suffix"],
      request.minimumProductivity,
    ]);
    const bases = await manager.query<ReadingBase[]>(READING_BASES_SQL, [
      request.language,
    ]);
    const readings: Reading[] = [];

    for (const sense of senses) {
      const composed = this.readings.composeReadings(
        sense,
        bases,
        request.limit,
      );
      const repeated = await manager.query<
        { affixId: string; rootId: string }[]
      >(REPEATED_PAIRS_SQL, [
        composed.readings.map(({ base }) => base.morphemeId),
        composed.readings.map(() => sense.morphemeId),
      ]);
      const skipped = new Set(repeated.map(({ rootId }) => rootId));

      readings.push(
        ...composed.readings.filter(
          ({ base }) => !skipped.has(base.morphemeId),
        ),
      );
    }

    return readings;
  }

  /** Counts the survey's readings. */
  private async countCoinages(
    manager: EntityManager,
    surveyId: string,
  ): Promise<number> {
    const [row] = await manager.query<{ count: number }[]>(READING_COUNT_SQL, [
      surveyId,
    ]);

    return row?.count ?? 0;
  }

  /** The survey for the parameters, created once. */
  private async findSurvey(
    manager: EntityManager,
    parameters: object,
  ): Promise<string> {
    const [survey] = await manager.query<{ id: string }[]>(SURVEY_SQL, [
      JSON.stringify(parameters),
    ]);

    if (survey === undefined) {
      throw new Error("The survey upsert returned no row");
    }

    return survey.id;
  }

  /** Writes one batch of readings, then their parts. */
  private async insertBatch(
    manager: EntityManager,
    {
      batch,
      language,
      surveyId,
    }: {
      batch: readonly Reading[];
      language: string;
      surveyId: string;
    },
  ): Promise<void> {
    await manager.query(READINGS_SQL, [
      surveyId,
      language,
      batch.map(({ form }) => form),
      batch.map(({ partsKey }) => partsKey),
      batch.map(({ breaksSpelling }) => breaksSpelling),
      batch.map(({ matches }) => matches),
      batch.map(({ sense }) => sense.senseId),
    ]);
    await this.insertParts(manager, surveyId, batch);
  }

  /** Writes the parts of a batch of readings, each at its position. */
  private async insertParts(
    manager: EntityManager,
    surveyId: string,
    batch: readonly Reading[],
  ): Promise<void> {
    const parts = batch.flatMap((reading) =>
      this.readings.readingParts(reading).map((part, position) => ({
        ...part,
        form: reading.form,
        partsKey: reading.partsKey,
        position,
      })),
    );

    await manager.query(READING_PARTS_SQL, [
      surveyId,
      parts.map(({ form }) => form),
      parts.map(({ partsKey }) => partsKey),
      parts.map(({ position }) => position),
      parts.map(({ morphemeId }) => morphemeId),
      parts.map(({ senseId }) => senseId),
    ]);
  }

  /** Writes readings in batches, with their parts; a reading the survey holds keeps its row. */
  private async insertReadings(
    manager: EntityManager,
    request: {
      language: string;
      readings: readonly Reading[];
      surveyId: string;
    },
  ): Promise<void> {
    const { language, readings, surveyId } = request;

    for (let start = 0; start < readings.length; start += READING_BATCH_SIZE) {
      await this.insertBatch(manager, {
        batch: readings.slice(start, start + READING_BATCH_SIZE),
        language,
        surveyId,
      });
    }

    await manager.query(ANALYZE_READINGS_SQL);
  }

  // 🌎 Public Methods

  /** Composes a reading of every affix sense on every base, and records them under the survey the parameters name. */
  async composeCoinages(
    input: ComposeCoinagesInput = {},
  ): Promise<ComposeCoinagesSummary> {
    const { form, language, ...limits } =
      composeCoinagesInputSchema.parse(input);
    // Numbers only: the weights themselves are read from the data, not stored.
    const parameters = {
      ...(form === undefined ? {} : { form }),
      language,
      ...limits,
    };

    return this.dataSource.transaction(async (manager) => {
      const surveyId = await this.findSurvey(manager, parameters);
      const coinagesBefore = await this.countCoinages(manager, surveyId);

      await this.insertReadings(manager, {
        language,
        readings: await this.composeReadingsOf(manager, {
          form,
          language,
          limit: limits.maximumCoinagesPerSense,
          minimumProductivity: limits.minimumProductivity,
        }),
        surveyId,
      });

      const coinagesTotal = await this.countCoinages(manager, surveyId);

      return {
        coinagesCreated: coinagesTotal - coinagesBefore,
        coinagesTotal,
        surveyId,
      };
    });
  }
}
