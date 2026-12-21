import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterCharacteristicsService } from "../../latin-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the L glyph — two unit
 * strokes meeting at a corner, foot pointing east — one per corner and
 * clockwise rotation, each counting the base template drawn that way. The base
 * faces Southeast, drawn:
 *
 * ```text
 * ╷
 * └╴
 * ```
 */
@Injectable()
export class LLatinLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterCharacteristicsService)
    private readonly latinLetterCharacteristicsService: LatinLetterCharacteristicsService,
  ) {
    this.evaluators = this.latinLetterCharacteristicsService.letterEvaluators({
      aliases: {
        Southeast: "the hangul ㄴ (nieun)",
        SoutheastHalf: "the hangul ㄱ (giyeok) and the Hebrew ר (resh)",
        SoutheastQuarter: "the Greek Γ (gamma)",
      },
      glyph: "L",
      prefix: "l",
      shape: "two unit strokes meeting at a corner, foot pointing east",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["4.", "a1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `lSoutheastLatinCount` through `lNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
