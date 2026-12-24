import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterAttributesService } from "../../latin-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the O glyph — a closed unit
 * square — one per corner and clockwise rotation, each counting the base
 * template drawn that way. The base faces Southeast, drawn:
 *
 * ```text
 * ┌┐
 * └┘
 * ```
 */
@Injectable()
export class OLatinLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterAttributesService)
    private readonly latinLetterAttributesService: LatinLetterAttributesService,
  ) {
    this.evaluators = this.latinLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast:
          "the Greek Ο (omicron), the katakana ロ (ro), the hanzi 口 (kou), the hangul ㅁ (mieum), the Hebrew ם (final mem), and the isolated Arabic ه (heh) and ة (teh marbuta)",
      },
      glyph: "O",
      prefix: "o",
      shape: "a closed unit square",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["65", "a9"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `oSoutheastLatinCount` through `oNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
