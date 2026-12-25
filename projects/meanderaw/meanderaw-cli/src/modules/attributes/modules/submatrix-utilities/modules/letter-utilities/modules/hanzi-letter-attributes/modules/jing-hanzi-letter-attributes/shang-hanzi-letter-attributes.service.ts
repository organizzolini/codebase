import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterAttributesService } from "../../hanzi-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the 上 glyph: a two-unit base, a stem rising from
 * its middle, and a stroke reaching east. One per corner and clockwise rotation, each counting the
 * base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class ShangHanziLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterAttributesService)
    private readonly hanziLetterAttributesService: HanziLetterAttributesService,
  ) {
    this.evaluators = this.hanziLetterAttributesService.letterEvaluators({
      glyph: "上 (hanzi shang)",
      prefix: "shang",
      shape:
        "a two-unit base with a two-unit stem rising from its middle and a unit stroke reaching east from the stem's middle",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = [".4.", ".e1", "2b1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `shangSoutheastHanziCount` through `shangNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
