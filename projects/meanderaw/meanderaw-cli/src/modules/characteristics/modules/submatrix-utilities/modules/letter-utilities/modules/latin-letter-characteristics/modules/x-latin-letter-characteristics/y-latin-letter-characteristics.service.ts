import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterCharacteristicsService } from "../../latin-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the Y glyph — two arms
 * joining into a unit stem, stem pointing south — one per corner and clockwise
 * rotation, each counting the base template drawn that way. The base faces
 * Southeast, drawn:
 *
 * ```text
 * ╷ ╷
 * └┬┘
 *  ╵
 * ```
 */
@Injectable()
export class YLatinLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterCharacteristicsService)
    private readonly latinLetterCharacteristicsService: LatinLetterCharacteristicsService,
  ) {
    this.evaluators = this.latinLetterCharacteristicsService.letterEvaluators({
      aliases: {
        Southeast: "the Greek Υ (upsilon)",
      },
      glyph: "Y",
      prefix: "y",
      shape: "two arms joining into a unit stem, stem pointing south",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["4.4", "a79", ".8."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `ySoutheastLatinCount` through `yNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
