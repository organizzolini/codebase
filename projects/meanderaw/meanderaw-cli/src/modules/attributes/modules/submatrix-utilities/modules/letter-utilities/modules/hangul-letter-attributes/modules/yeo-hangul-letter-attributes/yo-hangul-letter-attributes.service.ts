import { Inject, Injectable } from "@nestjs/common";

import { HangulLetterAttributesService } from "../../hangul-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the ㅛ glyph: two unit strokes rising from the
 * middle two points of a three-unit base. One per corner and clockwise rotation, each counting the
 * base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class YoHangulLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HangulLetterAttributesService)
    private readonly hangulLetterAttributesService: HangulLetterAttributesService,
  ) {
    this.evaluators = this.hangulLetterAttributesService.letterEvaluators({
      glyph: "ㅛ (hangul yo)",
      prefix: "yo",
      shape:
        "two unit strokes rising from the middle two points of a three-unit base",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = [".44.", "2bb1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `yoSoutheastHangulCount` through `yoNorthwestThreeQuarterHangulCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
