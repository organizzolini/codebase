import { Inject, Injectable } from "@nestjs/common";

import { HebrewKatakanaLetterAttributesService } from "../../hebrew-katakana-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the ת glyph: a unit roof on two unit legs, the
 * west leg kicking a unit foot out to the west. One per corner and clockwise rotation, each
 * counting the base template drawn that way. The base faces Southwest.
 */
@Injectable()
export class TavHebrewLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HebrewKatakanaLetterAttributesService)
    private readonly hebrewKatakanaLetterAttributesService: HebrewKatakanaLetterAttributesService,
  ) {
    this.evaluators =
      this.hebrewKatakanaLetterAttributesService.hebrewEvaluators({
        glyph: "ת (Hebrew tav)",
        prefix: "tav",
        shape:
          "a unit roof on two unit legs, the west leg kicking a unit foot out to the west",
        template: this.template,
      });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = [".65", "298"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `tavSoutheastHebrewCount` through `tavNorthwestThreeQuarterHebrewCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
