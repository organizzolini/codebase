import { Inject, Injectable } from "@nestjs/common";

import { HebrewKatakanaLetterCharacteristicsService } from "../../hebrew-katakana-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Sixteen orientation evaluators of the ユ glyph, one per corner and clockwise rotation.
 * The base faces Southeast, drawn:
 *
 * ```text
 * ╶┐
 * ╶┴╴
 * ```
 */
@Injectable()
export class YuKatakanaLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HebrewKatakanaLetterCharacteristicsService)
    private readonly hebrewKatakanaLetterCharacteristicsService: HebrewKatakanaLetterCharacteristicsService,
  ) {
    this.evaluators =
      this.hebrewKatakanaLetterCharacteristicsService.katakanaEvaluators({
        aliases: {
          Southeast: "the Hebrew ב (bet)",
        },
        glyph: "ユ (katakana yu)",
        prefix: "yu",
        shape:
          "a unit stroke turning down into a base stroke that runs a unit past the turn",
        template: this.template,
      });
  }

  // 🔐 Private Fields

  /** The upright glyph's points, `.` outside the glyph. */
  private readonly template: readonly string[] = ["25.", "2b1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `yuSoutheastKatakanaCount` through `yuNorthwestThreeQuarterKatakanaCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
