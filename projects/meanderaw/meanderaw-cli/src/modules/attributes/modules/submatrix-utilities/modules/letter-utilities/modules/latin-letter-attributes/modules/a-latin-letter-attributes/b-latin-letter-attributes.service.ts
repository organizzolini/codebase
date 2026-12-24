import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterAttributesService } from "../../latin-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the B glyph — two unit
 * squares sharing an edge, squares stacked north to south — one per corner and
 * clockwise rotation, each counting the base template drawn that way. The base
 * faces Southeast, drawn:
 *
 * ```text
 * ┌┐
 * ├┤
 * └┘
 * ```
 */
@Injectable()
export class BLatinLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterAttributesService)
    private readonly latinLetterAttributesService: LatinLetterAttributesService,
  ) {
    this.evaluators = this.latinLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast:
          "the Greek Β (beta), the Greek Θ (theta), and the hanzi 日 (ri)",
      },
      glyph: "B",
      prefix: "b",
      shape: "two unit squares sharing an edge, squares stacked north to south",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["65", "ed", "a9"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `bSoutheastLatinCount` through `bNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
