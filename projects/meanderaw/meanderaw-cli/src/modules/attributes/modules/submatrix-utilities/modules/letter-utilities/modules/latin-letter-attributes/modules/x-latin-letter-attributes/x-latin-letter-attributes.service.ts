import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterAttributesService } from "../../latin-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the X glyph — four unit arms
 * from one crossing — one per corner and clockwise rotation, each counting the
 * base template drawn that way. The base faces Southeast, drawn:
 *
 * ```text
 *  ╷
 * ╶┼╴
 *  ╵
 * ```
 */
@Injectable()
export class XLatinLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterAttributesService)
    private readonly latinLetterAttributesService: LatinLetterAttributesService,
  ) {
    this.evaluators = this.latinLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast: "the Greek Χ (chi) and the hanzi 十 (shi)",
      },
      glyph: "X",
      prefix: "x",
      shape: "four unit arms from one crossing",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = [".4.", "2f1", ".8."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `xSoutheastLatinCount` through `xNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
