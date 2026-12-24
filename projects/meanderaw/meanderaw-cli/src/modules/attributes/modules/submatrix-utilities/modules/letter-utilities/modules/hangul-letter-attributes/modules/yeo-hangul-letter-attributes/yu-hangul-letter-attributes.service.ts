import { Inject, Injectable } from "@nestjs/common";

import { HangulLetterAttributesService } from "../../hangul-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Sixteen orientation evaluators of the ㅠ glyph, one per corner and clockwise rotation.
 * The base faces Southeast, drawn:
 *
 * ```text
 * ╶┬┬╴
 *  ╵╵
 * ```
 */
@Injectable()
export class YuHangulLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HangulLetterAttributesService)
    private readonly hangulLetterAttributesService: HangulLetterAttributesService,
  ) {
    this.evaluators = this.hangulLetterAttributesService.letterEvaluators({
      glyph: "ㅠ (hangul yu)",
      prefix: "yu",
      shape:
        "two unit strokes dropping from the middle two points of a three-unit bar",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** The upright glyph's points, `.` outside the glyph. */
  private readonly template: readonly string[] = ["2771", ".88."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `yuSoutheastHangulCount` through `yuNorthwestThreeQuarterHangulCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
