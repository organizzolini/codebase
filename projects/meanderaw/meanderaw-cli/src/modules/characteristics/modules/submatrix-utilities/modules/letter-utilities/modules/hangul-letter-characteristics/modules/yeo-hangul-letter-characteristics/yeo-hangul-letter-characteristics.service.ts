import { Inject, Injectable } from "@nestjs/common";

import { HangulLetterCharacteristicsService } from "../../hangul-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the ㅕ glyph: two unit strokes reaching west from
 * the middle two points of a three-unit stem. One per corner and clockwise rotation, each counting
 * the base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class YeoHangulLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HangulLetterCharacteristicsService)
    private readonly hangulLetterCharacteristicsService: HangulLetterCharacteristicsService,
  ) {
    this.evaluators = this.hangulLetterCharacteristicsService.letterEvaluators({
      glyph: "ㅕ (hangul yeo)",
      prefix: "yeo",
      shape:
        "two unit strokes reaching west from the middle two points of a three-unit stem",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = [".4", "2d", "2d", ".8"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `yeoSoutheastHangulCount` through `yeoNorthwestThreeQuarterHangulCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
