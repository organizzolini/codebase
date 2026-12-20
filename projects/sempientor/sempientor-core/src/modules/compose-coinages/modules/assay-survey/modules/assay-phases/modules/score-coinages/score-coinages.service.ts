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

import type { ScoreComponents } from "./score-coinages.types";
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

  /** The value held within zero and one. */
  private clamp(value: number): number {
    return Math.min(1, Math.max(0, value));
  }

  // 🌎 Public Methods

  /**
   * Recomputes scores for the survey's readings, or those given, and returns
   * how many it wrote; a manager joins its transaction.
   */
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

  /** A count as a share of its saturation: zero for none, one at the saturation and above, rising by log between. */
  saturating(count: number, saturation: number): number {
    return this.clamp(
      Math.log(1 + Math.max(0, count)) / Math.log(1 + saturation),
    );
  }

  /** The weighted sum of the components, from zero to one. */
  weightedScore(components: ScoreComponents): number {
    return this.clamp(
      SCORE_WEIGHTS.familiarity * components.familiarity +
        SCORE_WEIGHTS.judge * components.judge +
        SCORE_WEIGHTS.productivity * components.productivity +
        SCORE_WEIGHTS.typicality * components.typicality,
    );
  }
}
