import { Inject, Injectable } from "@nestjs/common";

import { HangulLetterAttributesService } from "../../hangul-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the ㅍ glyph: a unit square whose top and bottom
 * strokes run a unit past both sides. One per corner and clockwise rotation, each counting the base
 * template drawn that way. The base faces Southeast.
 */
@Injectable()
export class PieupHangulLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HangulLetterAttributesService)
    private readonly hangulLetterAttributesService: HangulLetterAttributesService,
  ) {
    this.evaluators = this.hangulLetterAttributesService.letterEvaluators({
      aliases: {
        SoutheastQuarter: "the hangul ㅒ (yae)",
      },
      glyph: "ㅍ (hangul pieup)",
      prefix: "pieup",
      shape:
        "a unit square whose top and bottom strokes run a unit past both sides",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["2771", "2bb1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `pieupSoutheastHangulCount` through `pieupNorthwestThreeQuarterHangulCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
