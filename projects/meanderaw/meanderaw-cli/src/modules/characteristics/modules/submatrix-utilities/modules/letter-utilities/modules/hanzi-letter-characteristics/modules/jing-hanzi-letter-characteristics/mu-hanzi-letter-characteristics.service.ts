import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterCharacteristicsService } from "../../hanzi-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the 目 glyph: three unit squares stacked north to
 * south, each sharing an edge with the next. One per corner and clockwise rotation, each counting
 * the base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class MuHanziLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterCharacteristicsService)
    private readonly hanziLetterCharacteristicsService: HanziLetterCharacteristicsService,
  ) {
    this.evaluators = this.hanziLetterCharacteristicsService.letterEvaluators({
      glyph: "目 (hanzi mu)",
      prefix: "mu",
      shape:
        "three unit squares stacked north to south, each sharing an edge with the next",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["65", "ed", "ed", "a9"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `muSoutheastHanziCount` through `muNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
