import { Inject, Injectable } from "@nestjs/common";

import { GreekLetterAttributesService } from "../../greek-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the Δ (Greek delta) glyph, a closed triangle with stepped sides.
 * Each counts the base template, drawn facing Southeast.
 */
@Injectable()
export class DeltaGreekLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(GreekLetterAttributesService)
    private readonly greekLetterAttributesService: GreekLetterAttributesService,
  ) {
    this.evaluators = this.greekLetterAttributesService.letterEvaluators({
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
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
