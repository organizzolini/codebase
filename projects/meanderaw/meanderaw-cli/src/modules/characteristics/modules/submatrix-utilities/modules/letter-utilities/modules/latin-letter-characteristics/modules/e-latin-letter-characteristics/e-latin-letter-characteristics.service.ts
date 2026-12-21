import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterCharacteristicsService } from "../../latin-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the E glyph — a spine with
 * three equal prongs, prongs pointing east — one per corner and clockwise
 * rotation, each counting the base template drawn that way. The base faces
 * Southeast, drawn:
 *
 * ```text
 * ┌╴
 * ├╴
 * └╴
 * ```
 */
@Injectable()
export class ELatinLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterCharacteristicsService)
    private readonly latinLetterCharacteristicsService: LatinLetterCharacteristicsService,
  ) {
    this.evaluators = this.latinLetterCharacteristicsService.letterEvaluators({
      aliases: {
        Southeast: "the Greek Ε (epsilon) and the hangul ㅌ (tieut)",
        SoutheastHalf: "the katakana ヨ (yo)",
        SoutheastThreeQuarter: "the hanzi 山 (shan)",
      },
      glyph: "E",
      prefix: "e",
      shape: "a spine with three equal prongs, prongs pointing east",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["61", "e1", "a1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `eSoutheastLatinCount` through `eNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
