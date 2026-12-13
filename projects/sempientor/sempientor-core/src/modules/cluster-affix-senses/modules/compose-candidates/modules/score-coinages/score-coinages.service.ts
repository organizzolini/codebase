import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  FAMILIARITY_SATURATION,
  PRODUCTIVITY_SATURATION,
  RESCORE_SQL,
  rescoreInputSchema,
  SCORE_WEIGHTS,
  SENSE_COUNT_SATURATION,
} from "./score-coinages.constants";

import type { EntityManager } from "typeorm";

/**
 * Scores a survey's coinage readings lexically: productivity, sense typicality,
 * base familiarity and the judge's rating, weighted into one score. It reads and
 * writes only the database, so a rescore after a corpus load or a verdict is one
 * statement.
 */
@Injectable()
export class ScoreCoinagesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Recomputes the components and score of the survey's readings, or of the ones given, and returns how many it wrote; a manager makes it part of that transaction. */
  async rescore(
    surveyId: string,
    readingIds?: string[],
    manager?: EntityManager,
  ): Promise<number> {
    const [surveyParsed, idsParsed] = rescoreInputSchema.parse([
      surveyId,
      readingIds,
    ]);
    // The UPDATE's raw result is its rows and then its row count.
    const [, updated] = await (manager ?? this.dataSource).query<
      [unknown[], number]
    >(RESCORE_SQL, [
      surveyParsed,
      idsParsed ?? null,
      PRODUCTIVITY_SATURATION,
      FAMILIARITY_SATURATION,
      SENSE_COUNT_SATURATION,
      SCORE_WEIGHTS.productivity,
      SCORE_WEIGHTS.typicality,
      SCORE_WEIGHTS.familiarity,
      SCORE_WEIGHTS.judge,
    ]);

    return updated;
  }
}
