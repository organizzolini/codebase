import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  BIPHONE_PROBABILITIES_SQL,
  SEGMENT_PROBABILITIES_SQL,
} from "./score-wordlikeness.constants";
import { buildWordlikenessModel } from "./score-wordlikeness.utilities";

import type {
  BiphoneProbability,
  SegmentProbability,
  WordlikenessModel,
} from "./score-wordlikeness.types";

/**
 * Loads the learned phonotactic probabilities into memory, so sequences can be
 * scored by the pure functions without touching the database again.
 */
@Injectable()
export class ScoreWordlikenessService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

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

    return buildWordlikenessModel(segments, biphones);
  }
}
