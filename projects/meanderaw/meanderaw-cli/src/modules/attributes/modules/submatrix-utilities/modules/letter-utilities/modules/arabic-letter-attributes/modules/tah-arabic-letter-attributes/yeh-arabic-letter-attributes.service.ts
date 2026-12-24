import { Inject, Injectable } from "@nestjs/common";

import { ArabicLetterAttributesService } from "../../arabic-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of each positional form of the ى skeleton, final and
 * isolated. One per corner and clockwise rotation, each counting that form's base template, which
 * faces Southwest. Letters sharing a skeleton, differing only by dots, are aliases.
 */
@Injectable()
export class YehArabicLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ArabicLetterAttributesService)
    private readonly arabicLetterAttributesService: ArabicLetterAttributesService,
  ) {
    this.evaluators = this.arabicLetterAttributesService.formEvaluators([
      {
        aliases: {
          Southwest: "the final Arabic ي (yeh) and ئ (yeh with hamza above)",
        },
        glyph: "ى (final Arabic alef maksura, the dotless yeh)",
        prefix: "yehFinal",
        shape:
          "a two-unit joining stroke running east from a reversed hook over a three-unit bowl with a unit tip rising at its west end",
        template: this.finalTemplate,
      },
      {
        aliases: {
          Southwest: "the isolated Arabic ي (yeh) and ئ (yeh with hamza above)",
        },
        glyph: "ى (isolated Arabic alef maksura, the dotless yeh)",
        prefix: "yehIsolated",
        shape:
          "a unit head stroke running east from a stroke that doubles back from the east, dropping into a three-unit bowl with a unit tip rising at its west end",
        template: this.isolatedTemplate,
      },
    ]);
  }

  // 🔐 Private Fields

  /** Upright final ى glyph as hexadecimal Code digits, facing Southwest. */
  private readonly finalTemplate: readonly string[] = [
    "..631",
    "4.a5.",
    "a339.",
  ];

  /** Upright isolated ى glyph as hexadecimal Code digits, facing Southwest. */
  private readonly isolatedTemplate: readonly string[] = [
    "..61",
    "4.a5",
    "a339",
  ];

  // 🔑 Public Fields

  /** One evaluator per form and orientation, `yehFinalSoutheastArabicCount` through `yehIsolatedNorthwestThreeQuarterArabicCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
