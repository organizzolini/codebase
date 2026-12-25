import { Inject, Injectable } from "@nestjs/common";

import { ArabicLetterAttributesService } from "../../arabic-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of each positional form of the ٮ skeleton: final, initial, isolated, and medial.
 * Each counts that form's base template, drawn facing Southwest.
 *
 * A letter differing from a form only by dots or other marks is an alias of it.
 */
@Injectable()
export class BehArabicLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ArabicLetterAttributesService)
    private readonly arabicLetterAttributesService: ArabicLetterAttributesService,
  ) {
    this.evaluators = this.arabicLetterAttributesService.formEvaluators([
      {
        aliases: {
          Southwest: "the final Arabic ب (beh), ت (teh), and ث (theh)",
        },
        glyph: "ٮ (final Arabic dotless beh)",
        prefix: "behFinal",
        shape:
          "a unit tip rising from the west end of a two-unit baseline that joins east, a shallow bowl open to the north",
        template: this.finalTemplate,
      },
      {
        aliases: {
          Southwest:
            "the initial Arabic ب (beh), ت (teh), ث (theh), ن (noon), ي (yeh), and ئ (yeh with hamza above)",
        },
        glyph: "ٮ (initial Arabic dotless beh)",
        prefix: "behInitial",
        shape:
          "a unit tooth rising from the east end of a unit joining stroke that runs west",
        template: this.initialTemplate,
      },
      {
        aliases: {
          Southwest: "the isolated Arabic ب (beh), ت (teh), and ث (theh)",
        },
        glyph: "ٮ (isolated Arabic dotless beh)",
        prefix: "behIsolated",
        shape:
          "a two-unit baseline with a unit tip rising from each end, a shallow bowl open to the north",
        template: this.isolatedTemplate,
      },
      {
        aliases: {
          Southwest:
            "the medial Arabic ب (beh), ت (teh), ث (theh), ن (noon), ي (yeh), and ئ (yeh with hamza above)",
        },
        glyph: "ٮ (medial Arabic dotless beh)",
        prefix: "behMedial",
        shape:
          "a unit tooth rising from the middle of a two-unit baseline that joins both east and west",
        template: this.medialTemplate,
      },
    ]);
  }

  // 🔐 Private Fields

  /** Upright ٮ (final form) as hexadecimal Code digits, facing Southwest. */
  private readonly finalTemplate: readonly string[] = ["4..", "a31"];

  /** Upright ٮ (initial form) as hexadecimal Code digits, facing Southwest. */
  private readonly initialTemplate: readonly string[] = [".4", "29"];

  /** Upright ٮ (isolated form) as hexadecimal Code digits, facing Southwest. */
  private readonly isolatedTemplate: readonly string[] = ["4.4", "a39"];

  /** Upright ٮ (medial form) as hexadecimal Code digits, facing Southwest. */
  private readonly medialTemplate: readonly string[] = [".4.", "2b1"];

  // 🔑 Public Fields

  /** One evaluator per form and orientation, `behFinalSoutheastArabicCount` through `behMedialNorthwestThreeQuarterArabicCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
