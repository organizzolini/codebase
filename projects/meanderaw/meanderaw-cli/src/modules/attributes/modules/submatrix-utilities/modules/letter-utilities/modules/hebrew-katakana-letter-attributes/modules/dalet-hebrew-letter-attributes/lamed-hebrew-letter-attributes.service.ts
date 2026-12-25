import { Inject, Injectable } from "@nestjs/common";

import { HebrewKatakanaLetterAttributesService } from "../../hebrew-katakana-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the ל (Hebrew lamed) glyph, a unit step with strokes rising and dropping at its ends.
 * Each counts the base template, drawn facing Southwest.
 */
@Injectable()
export class LamedHebrewLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HebrewKatakanaLetterAttributesService)
    private readonly hebrewKatakanaLetterAttributesService: HebrewKatakanaLetterAttributesService,
  ) {
    this.evaluators =
      this.hebrewKatakanaLetterAttributesService.hebrewEvaluators({
        glyph: "ל (Hebrew lamed)",
        prefix: "lamed",
        shape:
          "a unit step, a unit stroke rising from the west end of a unit stroke and another dropping from its east end",
        template: this.template,
      });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["4.", "a5", ".8"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `lamedSoutheastHebrewCount` through `lamedNorthwestThreeQuarterHebrewCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
