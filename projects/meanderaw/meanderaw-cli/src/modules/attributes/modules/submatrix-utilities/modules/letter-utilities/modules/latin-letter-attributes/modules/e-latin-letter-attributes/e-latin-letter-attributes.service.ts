import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterAttributesService } from "../../latin-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the E glyph — a spine with
 * three equal prongs, prongs pointing east — one per corner and clockwise
 * rotation, each counting the base template drawn that way. The base faces
 * Southeast, drawn:
 *
 * ```text
 * ┌╴
 * ├╴
 * └╴
 * ```
 */
@Injectable()
export class ELatinLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterAttributesService)
    private readonly latinLetterAttributesService: LatinLetterAttributesService,
  ) {
    this.evaluators = this.latinLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast: "the Greek Ε (epsilon) and the hangul ㅌ (tieut)",
        SoutheastHalf: "the katakana ヨ (yo)",
        SoutheastThreeQuarter: "the hanzi 山 (shan)",
      },
      glyph: "E",
      prefix: "e",
      shape: "a spine with three equal prongs, prongs pointing east",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["61", "e1", "a1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `eSoutheastLatinCount` through `eNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
