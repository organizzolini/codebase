import { Inject, Injectable } from "@nestjs/common";

import { GreekLetterAttributesService } from "../../greek-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the Ψ (Greek psi) glyph, one per
 * corner and clockwise rotation. The base faces Southeast:
 *
 * ```text
 * ╷╷╷
 * └┼┘
 *  ╵
 * ```
 */
@Injectable()
export class PsiGreekLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(GreekLetterAttributesService)
    private readonly greekLetterAttributesService: GreekLetterAttributesService,
  ) {
    this.evaluators = this.greekLetterAttributesService.letterEvaluators({
      glyph: "Ψ (Greek psi)",
      prefix: "psi",
      shape:
        "a two-unit bar with a unit prong rising from each end and from its middle, the middle prong running on a unit below the bar as a stem",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["444", "af9", ".8."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `psiSoutheastGreekCount` through `psiNorthwestThreeQuarterGreekCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
