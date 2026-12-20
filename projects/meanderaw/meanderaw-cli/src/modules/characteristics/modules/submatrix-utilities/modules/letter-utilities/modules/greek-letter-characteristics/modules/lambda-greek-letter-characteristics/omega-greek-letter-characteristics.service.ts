import { Inject, Injectable } from "@nestjs/common";

import { GreekLetterCharacteristicsService } from "../../greek-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the Ω glyph: a unit-wide arch on two-unit legs,
 * each leg turning outward into a unit foot. One per corner and clockwise rotation, each counting
 * the base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class OmegaGreekLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(GreekLetterCharacteristicsService)
    private readonly greekLetterCharacteristicsService: GreekLetterCharacteristicsService,
  ) {
    this.evaluators = this.greekLetterCharacteristicsService.letterEvaluators({
      glyph: "Ω (Greek omega)",
      prefix: "omega",
      shape:
        "a unit-wide arch on two-unit legs, each leg turning outward into a unit foot",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = [".65.", ".cc.", "29a1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `omegaSoutheastGreekCount` through `omegaNorthwestThreeQuarterGreekCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
