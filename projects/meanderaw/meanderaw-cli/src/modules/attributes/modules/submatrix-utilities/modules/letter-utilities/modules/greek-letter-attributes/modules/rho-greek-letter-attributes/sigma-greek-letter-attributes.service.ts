import { Inject, Injectable } from "@nestjs/common";

import { GreekLetterAttributesService } from "../../greek-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the Σ (Greek sigma) glyph, one per
 * corner and clockwise rotation. The base faces Southeast:
 *
 * ```text
 * ┌─╴
 * └┐
 * ┌┘
 * └─╴
 * ```
 */
@Injectable()
export class SigmaGreekLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(GreekLetterAttributesService)
    private readonly greekLetterAttributesService: GreekLetterAttributesService,
  ) {
    this.evaluators = this.greekLetterAttributesService.letterEvaluators({
      glyph: "Σ (Greek sigma)",
      prefix: "sigma",
      shape:
        "a two-unit bar above and below, joined by a one-step staircase from each bar's west end out to an east vertex between them, its diagonals drawn as orthogonal zig-zags",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["631", "a5.", "69.", "a31"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `sigmaSoutheastGreekCount` through `sigmaNorthwestThreeQuarterGreekCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
