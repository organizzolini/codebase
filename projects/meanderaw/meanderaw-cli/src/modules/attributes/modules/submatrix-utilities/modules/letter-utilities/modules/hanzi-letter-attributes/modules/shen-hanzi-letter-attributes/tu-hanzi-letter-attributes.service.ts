import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterAttributesService } from "../../hanzi-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the 凸 glyph: the outline of a unit square standing
 * on the middle of a three-unit bar. One per corner and clockwise rotation, each counting the base
 * template drawn that way. The base faces Southeast.
 */
@Injectable()
export class TuHanziLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterAttributesService)
    private readonly hanziLetterAttributesService: HanziLetterAttributesService,
  ) {
    this.evaluators = this.hanziLetterAttributesService.letterEvaluators({
      glyph: "凸 (hanzi tu)",
      prefix: "tu",
      shape:
        "the outline of a unit square standing on the middle of a three-unit bar",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = [".65.", "69a5", "a339"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `tuSoutheastHanziCount` through `tuNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
