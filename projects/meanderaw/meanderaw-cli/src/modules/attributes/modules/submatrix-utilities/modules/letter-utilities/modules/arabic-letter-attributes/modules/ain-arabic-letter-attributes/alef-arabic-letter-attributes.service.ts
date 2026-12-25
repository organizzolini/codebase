import { Inject, Injectable } from "@nestjs/common";

import { ArabicLetterAttributesService } from "../../arabic-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the final positional form of the ا
 * (Arabic alef) skeleton, one per corner and clockwise rotation. A letter differing
 * from it only by hamza or madda is an alias of this form. The isolated form is an
 * alias of the Latin I.
 */
@Injectable()
export class AlefArabicLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ArabicLetterAttributesService)
    private readonly arabicLetterAttributesService: ArabicLetterAttributesService,
  ) {
    this.evaluators = this.arabicLetterAttributesService.formEvaluators([
      {
        aliases: {
          Southwest:
            "the final Arabic أ (alef with hamza above), إ (alef with hamza below), and آ (alef with madda above)",
        },
        glyph: "ا (final Arabic alef)",
        prefix: "alefFinal",
        shape: "a two-unit stem whose foot runs two units east to join",
        template: this.finalTemplate,
      },
    ]);
  }

  // 🔐 Private Fields

  /** Upright ا (final form) as hexadecimal Code digits, facing Southwest. */
  private readonly finalTemplate: readonly string[] = ["4..", "c..", "a31"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `alefFinalSoutheastArabicCount` through `alefFinalNorthwestThreeQuarterArabicCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
