import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterCharacteristicsService } from "../../latin-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the S glyph — three bars
 * joined into a serpentine, bars horizontal — one per corner and clockwise
 * rotation, each counting the base template drawn that way. The base faces
 * Southeast, drawn:
 *
 * ```text
 * ┌╴
 * └┐
 * ╶┘
 * ```
 */
@Injectable()
export class SLatinLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterCharacteristicsService)
    private readonly latinLetterCharacteristicsService: LatinLetterCharacteristicsService,
  ) {
    this.evaluators = this.latinLetterCharacteristicsService.letterEvaluators({
      glyph: "S",
      prefix: "s",
      shape: "three bars joined into a serpentine, bars horizontal",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["61", "a5", "29"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `sSoutheastLatinCount` through `sNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
