import { Inject, Injectable } from "@nestjs/common";

import { HangulLetterCharacteristicsService } from "../../hangul-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Sixteen orientation evaluators of the ㅠ glyph, one per corner and clockwise rotation.
 * The base faces Southeast, drawn:
 *
 * ```text
 * ╶┬┬╴
 *  ╵╵
 * ```
 */
@Injectable()
export class YuHangulLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HangulLetterCharacteristicsService)
    private readonly hangulLetterCharacteristicsService: HangulLetterCharacteristicsService,
  ) {
    this.evaluators = this.hangulLetterCharacteristicsService.letterEvaluators({
      glyph: "ㅠ (hangul yu)",
      prefix: "yu",
      shape:
        "two unit strokes dropping from the middle two points of a three-unit bar",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** The upright glyph's points, `.` outside the glyph. */
  private readonly template: readonly string[] = ["2771", ".88."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `yuSoutheastHangulCount` through `yuNorthwestThreeQuarterHangulCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
