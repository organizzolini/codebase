import { Inject, Injectable } from "@nestjs/common";

import { GreekLetterCharacteristicsService } from "../../greek-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the Δ (Greek delta) glyph, a closed triangle with stepped sides.
 * Each counts the base template, drawn facing Southeast.
 */
@Injectable()
export class DeltaGreekLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(GreekLetterCharacteristicsService)
    private readonly greekLetterCharacteristicsService: GreekLetterCharacteristicsService,
  ) {
    this.evaluators = this.greekLetterCharacteristicsService.letterEvaluators({
      glyph: "Δ (Greek delta)",
      prefix: "delta",
      shape:
        "a closed triangle: a two-point peak with a two-step staircase descending from each side to a five-unit base, its diagonals drawn as orthogonal zig-zags",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = [
    "..65..",
    ".69a5.",
    "69..a5",
    "a33339",
  ];

  // 🔑 Public Fields

  /** One evaluator per orientation, `deltaSoutheastGreekCount` through `deltaNorthwestThreeQuarterGreekCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
