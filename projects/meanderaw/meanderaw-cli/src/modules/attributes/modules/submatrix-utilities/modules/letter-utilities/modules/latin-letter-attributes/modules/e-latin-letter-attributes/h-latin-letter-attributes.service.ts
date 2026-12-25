import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterAttributesService } from "../../latin-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the H glyph — two parallel
 * posts joined at their middles, posts vertical — one per corner and clockwise
 * rotation, each counting the base template drawn that way. The base faces
 * Southeast, drawn:
 *
 * ```text
 * ╷╷
 * ├┤
 * ╵╵
 * ```
 */
@Injectable()
export class HLatinLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterAttributesService)
    private readonly latinLetterAttributesService: LatinLetterAttributesService,
  ) {
    this.evaluators = this.latinLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast: "the Greek Η (eta) and the hangul ㅐ (ae)",
        SoutheastQuarter: "the hanzi 工 (gong) and the katakana エ (e)",
      },
      glyph: "H",
      prefix: "h",
      shape: "two parallel posts joined at their middles, posts vertical",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["44", "ed", "88"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `hSoutheastLatinCount` through `hNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
