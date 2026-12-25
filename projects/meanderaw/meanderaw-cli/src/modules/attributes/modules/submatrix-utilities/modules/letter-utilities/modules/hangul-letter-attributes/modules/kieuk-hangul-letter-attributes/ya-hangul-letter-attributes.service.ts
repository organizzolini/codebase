import { Inject, Injectable } from "@nestjs/common";

import { HangulLetterAttributesService } from "../../hangul-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the ㅑ glyph: two unit strokes reaching east from
 * the middle two points of a three-unit stem. One per corner and clockwise rotation, each counting
 * the base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class YaHangulLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HangulLetterAttributesService)
    private readonly hangulLetterAttributesService: HangulLetterAttributesService,
  ) {
    this.evaluators = this.hangulLetterAttributesService.letterEvaluators({
      glyph: "ㅑ (hangul ya)",
      prefix: "ya",
      shape:
        "two unit strokes reaching east from the middle two points of a three-unit stem",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["4.", "e1", "e1", "8."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `yaSoutheastHangulCount` through `yaNorthwestThreeQuarterHangulCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
