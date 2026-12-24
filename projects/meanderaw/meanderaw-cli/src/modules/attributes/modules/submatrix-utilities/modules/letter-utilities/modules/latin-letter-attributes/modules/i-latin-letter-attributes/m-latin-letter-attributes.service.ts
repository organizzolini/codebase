import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterAttributesService } from "../../latin-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the M glyph: three legs hanging from a bar, the
 * middle one half as long, legs pointing south. One per corner and clockwise rotation, each
 * counting the base template drawn that way. The base faces Southeast.
 */
@Injectable()
export class MLatinLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterAttributesService)
    private readonly latinLetterAttributesService: LatinLetterAttributesService,
  ) {
    this.evaluators = this.latinLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast: "the Greek Μ (mu)",
      },
      glyph: "M",
      prefix: "m",
      shape:
        "three legs hanging from a bar, the middle one half as long, legs pointing south",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["675", "c8c", "8.8"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `mSoutheastLatinCount` through `mNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
