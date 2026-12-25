import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterAttributesService } from "../../hanzi-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the 土 glyph: two two-unit bars threaded on a
 * stroke rising a unit above the upper bar. One per corner and clockwise rotation, each counting
 * the base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class TuSoilHanziLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterAttributesService)
    private readonly hanziLetterAttributesService: HanziLetterAttributesService,
  ) {
    this.evaluators = this.hanziLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast: "the hanzi 士 (shi)",
      },
      glyph: "土 (hanzi tu, soil or earth)",
      prefix: "tuSoil",
      shape:
        "two two-unit bars threaded on a vertical stroke that runs a unit above the upper bar and stops at the lower",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = [".4.", "2f1", "2b1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `tuSoilSoutheastHanziCount` through `tuSoilNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
