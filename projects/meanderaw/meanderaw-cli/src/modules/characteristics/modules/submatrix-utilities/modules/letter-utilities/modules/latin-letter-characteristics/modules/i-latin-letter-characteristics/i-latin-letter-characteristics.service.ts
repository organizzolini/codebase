import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterCharacteristicsService } from "../../latin-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the I glyph — a single
 * straight edge, drawn vertically — one per corner and clockwise rotation,
 * each counting the base template drawn that way. The base faces Southeast,
 * drawn:
 *
 * ```text
 * ╷
 * ╵
 * ```
 */
@Injectable()
export class ILatinLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterCharacteristicsService)
    private readonly latinLetterCharacteristicsService: LatinLetterCharacteristicsService,
  ) {
    this.evaluators = this.latinLetterCharacteristicsService.letterEvaluators({
      aliases: {
        Southeast:
          "the Greek Ι (iota), the hangul ㅣ (i), the Hebrew ו (vav), the Hebrew ן (final nun), and the isolated Arabic ا (alef), أ (alef with hamza above), إ (alef with hamza below), and آ (alef with madda above)",
        SoutheastQuarter: "the hangul ㅡ (eu) and the hanzi 一 (yi)",
      },
      glyph: "I",
      prefix: "i",
      shape: "a single straight edge, drawn vertically",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["4", "8"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `iSoutheastLatinCount` through `iNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
