import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterCharacteristicsService } from "../../latin-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the M glyph: three legs hanging from a bar, the
 * middle one half as long, legs pointing south. One per corner and clockwise rotation, each
 * counting the base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class MLatinLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterCharacteristicsService)
    private readonly latinLetterCharacteristicsService: LatinLetterCharacteristicsService,
  ) {
    this.evaluators = this.latinLetterCharacteristicsService.letterEvaluators({
      aliases: {
        Southeast: "the Greek Μ (mu)",
      },
      glyph: "M",
      prefix: "m",
      shape:
        "three legs hanging from a bar, the middle one half as long, legs pointing south",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["675", "c8c", "8.8"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `mSoutheastLatinCount` through `mNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
