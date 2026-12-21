import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterCharacteristicsService } from "../../hanzi-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the 甲 (hanzi jia) glyph, a two-by-two grid of unit squares with a stroke below.
 * Each counts the base template, drawn facing Southeast.
 */
@Injectable()
export class JiaHanziLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterCharacteristicsService)
    private readonly hanziLetterCharacteristicsService: HanziLetterCharacteristicsService,
  ) {
    this.evaluators = this.hanziLetterCharacteristicsService.letterEvaluators({
      glyph: "甲 (hanzi jia)",
      prefix: "jia",
      shape:
        "a two-by-two grid of unit squares whose middle vertical stroke runs a unit below its bottom",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["675", "efd", "af9", ".8."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `jiaSoutheastHanziCount` through `jiaNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
