import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterAttributesService } from "../../hanzi-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the 凹 (hanzi ao) glyph, an outline of a three-unit bar with a notch in its top.
 * Each counts the base template, drawn facing Southeast.
 */
@Injectable()
export class AoHanziLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterAttributesService)
    private readonly hanziLetterAttributesService: HanziLetterAttributesService,
  ) {
    this.evaluators = this.hanziLetterAttributesService.letterEvaluators({
      glyph: "凹 (hanzi ao)",
      prefix: "ao",
      shape:
        "the outline of a three-unit bar with a unit notch cut into the middle of its top",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["6565", "ca9c", "a339"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `aoSoutheastHanziCount` through `aoNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
