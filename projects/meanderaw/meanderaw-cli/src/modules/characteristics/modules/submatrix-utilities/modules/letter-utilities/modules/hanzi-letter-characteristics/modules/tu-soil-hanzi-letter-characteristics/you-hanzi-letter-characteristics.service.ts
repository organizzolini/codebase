import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterCharacteristicsService } from "../../hanzi-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Sixteen orientation evaluators of the 由 glyph, one per corner and clockwise rotation.
 * The base faces Southeast, drawn:
 *
 * ```text
 *  ╷
 * ┌┼┐
 * ├┼┤
 * └┴┘
 * ```
 */
@Injectable()
export class YouHanziLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterCharacteristicsService)
    private readonly hanziLetterCharacteristicsService: HanziLetterCharacteristicsService,
  ) {
    this.evaluators = this.hanziLetterCharacteristicsService.letterEvaluators({
      glyph: "由 (hanzi you)",
      prefix: "you",
      shape:
        "a two-by-two grid of unit squares whose middle vertical stroke runs a unit above its top",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** The upright glyph's points, `.` outside the glyph. */
  private readonly template: readonly string[] = [".4.", "6f5", "efd", "ab9"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `youSoutheastHanziCount` through `youNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
