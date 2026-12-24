import { Inject, Injectable } from "@nestjs/common";

import { HebrewKatakanaLetterAttributesService } from "../../hebrew-katakana-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the ד (Hebrew dalet) glyph, a three-unit roof with a unit leg at its east end.
 * Each counts the base template, drawn facing Southwest.
 */
@Injectable()
export class DaletHebrewLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HebrewKatakanaLetterAttributesService)
    private readonly hebrewKatakanaLetterAttributesService: HebrewKatakanaLetterAttributesService,
  ) {
    this.evaluators =
      this.hebrewKatakanaLetterAttributesService.hebrewEvaluators({
        glyph: "ד (Hebrew dalet)",
        prefix: "dalet",
        shape:
          "a three-unit roof with a unit leg dropping a unit short of its east end",
        template: this.template,
      });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["2371", "..8."];

  // 🔑 Public Fields

  /** One evaluator per orientation, `daletSoutheastHebrewCount` through `daletNorthwestThreeQuarterHebrewCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
