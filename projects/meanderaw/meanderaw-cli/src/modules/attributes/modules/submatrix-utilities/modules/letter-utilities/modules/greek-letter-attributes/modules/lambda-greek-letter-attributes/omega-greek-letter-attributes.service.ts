import { Inject, Injectable } from "@nestjs/common";

import { GreekLetterAttributesService } from "../../greek-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the Ω glyph: a unit-wide arch on two-unit legs,
 * each leg turning outward into a unit foot. One per corner and clockwise rotation, each counting
 * the base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class OmegaGreekLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(GreekLetterAttributesService)
    private readonly greekLetterAttributesService: GreekLetterAttributesService,
  ) {
    this.evaluators = this.greekLetterAttributesService.letterEvaluators({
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
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
