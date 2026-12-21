import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterCharacteristicsService } from "../../latin-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the U glyph — a unit square
 * missing one side, open to the north — one per corner and clockwise rotation,
 * each counting the base template drawn that way. The base faces Southeast,
 * drawn:
 *
 * ```text
 * ╷╷
 * └┘
 * ```
 */
@Injectable()
export class ULatinLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterCharacteristicsService)
    private readonly latinLetterCharacteristicsService: LatinLetterCharacteristicsService,
  ) {
    this.evaluators = this.latinLetterCharacteristicsService.letterEvaluators({
      aliases: {
        Southeast: "the hanzi 凵 (kan)",
        SoutheastHalf: "the Greek Π (pi) and the Hebrew ח (het)",
      },
      glyph: "U",
      prefix: "u",
      shape: "a unit square missing one side, open to the north",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["44", "a9"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `uSoutheastLatinCount` through `uNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
