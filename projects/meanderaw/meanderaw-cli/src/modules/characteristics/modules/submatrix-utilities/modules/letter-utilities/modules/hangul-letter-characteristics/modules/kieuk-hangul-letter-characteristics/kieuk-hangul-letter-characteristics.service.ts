import { Inject, Injectable } from "@nestjs/common";

import { HangulLetterCharacteristicsService } from "../../hangul-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the ㅋ (hangul kieuk) glyph, two strokes reaching west from a two-unit stem.
 * Each counts the base template, drawn facing Southeast.
 */
@Injectable()
export class KieukHangulLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HangulLetterCharacteristicsService)
    private readonly hangulLetterCharacteristicsService: HangulLetterCharacteristicsService,
  ) {
    this.evaluators = this.hangulLetterCharacteristicsService.letterEvaluators({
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
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
