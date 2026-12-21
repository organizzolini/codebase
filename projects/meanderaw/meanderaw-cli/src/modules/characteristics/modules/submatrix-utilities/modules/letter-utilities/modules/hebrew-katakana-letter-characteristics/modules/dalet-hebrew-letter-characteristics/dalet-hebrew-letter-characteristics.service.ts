import { Inject, Injectable } from "@nestjs/common";

import { HebrewKatakanaLetterCharacteristicsService } from "../../hebrew-katakana-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the ד (Hebrew dalet) glyph, a three-unit roof with a unit leg at its east end.
 * Each counts the base template, drawn facing Southwest.
 */
@Injectable()
export class DaletHebrewLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HebrewKatakanaLetterCharacteristicsService)
    private readonly hebrewKatakanaLetterCharacteristicsService: HebrewKatakanaLetterCharacteristicsService,
  ) {
    this.evaluators =
      this.hebrewKatakanaLetterCharacteristicsService.hebrewEvaluators({
        glyph: "ד (Hebrew dalet)",
        prefix: "dalet",
        shape:
          "a three-unit roof with a unit leg dropping a unit short of its east end",
        template: this.template,
      });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["2371", "..8."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `daletSoutheastHebrewCount` through `daletNorthwestThreeQuarterHebrewCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
