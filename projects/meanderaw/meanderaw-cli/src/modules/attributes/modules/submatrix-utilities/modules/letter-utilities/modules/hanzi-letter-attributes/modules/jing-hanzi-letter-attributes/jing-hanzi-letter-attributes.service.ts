import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterAttributesService } from "../../hanzi-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the 井 (hanzi jing) glyph, a unit square whose sides each run past both ends.
 * Each counts the base template, drawn facing Southeast.
 */
@Injectable()
export class JingHanziLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterAttributesService)
    private readonly hanziLetterAttributesService: HanziLetterAttributesService,
  ) {
    this.evaluators = this.hanziLetterAttributesService.letterEvaluators({
      glyph: "井 (hanzi jing)",
      prefix: "jing",
      shape: "a unit square whose four sides each run a unit past both ends",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = [
    ".44.",
    "2ff1",
    "2ff1",
    ".88.",
  ];

  // 🔑 Public Fields

  /** One evaluator per orientation, `jingSoutheastHanziCount` through `jingNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
