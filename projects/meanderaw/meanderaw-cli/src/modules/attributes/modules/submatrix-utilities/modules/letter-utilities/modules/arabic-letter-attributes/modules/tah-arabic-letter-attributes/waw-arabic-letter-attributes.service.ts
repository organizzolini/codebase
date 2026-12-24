import { Inject, Injectable } from "@nestjs/common";

import { ArabicLetterAttributesService } from "../../arabic-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of each positional form of the و skeleton, final and
 * isolated. One per corner and clockwise rotation, each counting that form's base template, which
 * faces Southwest. Letters sharing a skeleton, differing only by dots, are aliases.
 */
@Injectable()
export class WawArabicLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ArabicLetterAttributesService)
    private readonly arabicLetterAttributesService: ArabicLetterAttributesService,
  ) {
    this.evaluators = this.arabicLetterAttributesService.formEvaluators([
      {
        aliases: {
          Southwest: "the final Arabic ؤ (waw with hamza above)",
        },
        glyph: "و (final Arabic waw)",
        prefix: "wawFinal",
        shape:
          "a unit loop whose southeast corner joins east, dropping into a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag",
        template: this.finalTemplate,
      },
      {
        aliases: {
          Southwest: "the isolated Arabic ؤ (waw with hamza above)",
        },
        glyph: "و (isolated Arabic waw)",
        prefix: "wawIsolated",
        shape:
          "a unit loop whose southeast corner drops into a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag",
        template: this.isolatedTemplate,
      },
    ]);
  }

  // 🔐 Private Fields

  /** Upright final و glyph as hexadecimal Code digits, facing Southwest. */
  private readonly finalTemplate: readonly string[] = [
    "65.",
    "af1",
    "69.",
    "8..",
  ];

  /** Upright isolated و glyph as hexadecimal Code digits, facing Southwest. */
  private readonly isolatedTemplate: readonly string[] = [
    "65",
    "ad",
    "69",
    "8.",
  ];

  // 🔑 Public Fields

  /** One evaluator per form and orientation, `wawFinalSoutheastArabicCount` through `wawIsolatedNorthwestThreeQuarterArabicCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
