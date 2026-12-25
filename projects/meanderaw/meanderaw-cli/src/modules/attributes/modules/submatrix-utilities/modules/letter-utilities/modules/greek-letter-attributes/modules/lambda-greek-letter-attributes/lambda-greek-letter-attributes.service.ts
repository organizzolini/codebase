import { Inject, Injectable } from "@nestjs/common";

import { GreekLetterAttributesService } from "../../greek-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the Λ (Greek lambda) glyph, a two-point peak with a staircase down to a unit foot.
 * Each counts the base template, drawn facing Southeast.
 */
@Injectable()
export class LambdaGreekLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(GreekLetterAttributesService)
    private readonly greekLetterAttributesService: GreekLetterAttributesService,
  ) {
    this.evaluators = this.greekLetterAttributesService.letterEvaluators({
      glyph: "Λ (Greek lambda)",
      prefix: "lambda",
      shape:
        "a two-point peak with a one-step staircase descending from each side to a unit foot, its diagonals drawn as orthogonal zig-zags",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = [".65.", "69a5", "8..8"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `lambdaSoutheastGreekCount` through `lambdaNorthwestThreeQuarterGreekCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
