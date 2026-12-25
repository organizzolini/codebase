import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterAttributesService } from "../../latin-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the T glyph — a bar with a
 * unit stem from its middle, stem pointing south — one per corner and
 * clockwise rotation, each counting the base template drawn that way. The base
 * faces Southeast, drawn:
 *
 * ```text
 * ╶┬╴
 *  ╵
 * ```
 */
@Injectable()
export class TLatinLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterAttributesService)
    private readonly latinLetterAttributesService: LatinLetterAttributesService,
  ) {
    this.evaluators = this.latinLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast:
          "the Greek Τ (tau), the hanzi 丁 (ding), and the hangul ㅜ (u)",
        SoutheastHalf: "the hangul ㅗ (o)",
        SoutheastQuarter: "the hangul ㅓ (eo)",
        SoutheastThreeQuarter: "the katakana ト (to) and the hangul ㅏ (a)",
      },
      glyph: "T",
      prefix: "t",
      shape: "a bar with a unit stem from its middle, stem pointing south",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["271", ".8."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `tSoutheastLatinCount` through `tNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
