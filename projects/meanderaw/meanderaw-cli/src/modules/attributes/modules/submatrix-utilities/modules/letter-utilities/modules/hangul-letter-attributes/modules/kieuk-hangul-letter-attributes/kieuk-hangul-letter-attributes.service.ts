import { Inject, Injectable } from "@nestjs/common";

import { HangulLetterAttributesService } from "../../hangul-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the ㅋ (hangul kieuk) glyph, two strokes reaching west from a two-unit stem.
 * Each counts the base template, drawn facing Southeast.
 */
@Injectable()
export class KieukHangulLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HangulLetterAttributesService)
    private readonly hangulLetterAttributesService: HangulLetterAttributesService,
  ) {
    this.evaluators = this.hangulLetterAttributesService.letterEvaluators({
      aliases: {
        SoutheastHalf: "the katakana ヒ (hi)",
      },
      glyph: "ㅋ (hangul kieuk)",
      prefix: "kieuk",
      shape:
        "two unit strokes reaching west from a two-unit stem, one from its top and one from its middle",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["25", "2d", ".8"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `kieukSoutheastHangulCount` through `kieukNorthwestThreeQuarterHangulCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
