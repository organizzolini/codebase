import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterAttributesService } from "../../hanzi-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the 干 (hanzi gan) glyph, two bars threaded on a vertical stroke.
 * Each counts the base template, drawn facing Southeast.
 */
@Injectable()
export class GanHanziLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterAttributesService)
    private readonly hanziLetterAttributesService: HanziLetterAttributesService,
  ) {
    this.evaluators = this.hanziLetterAttributesService.letterEvaluators({
      glyph: "干 (hanzi gan)",
      prefix: "gan",
      shape:
        "two two-unit bars threaded on a vertical stroke that starts at the upper bar and runs a unit below the lower",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["271", "2f1", ".8."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `ganSoutheastHanziCount` through `ganNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
