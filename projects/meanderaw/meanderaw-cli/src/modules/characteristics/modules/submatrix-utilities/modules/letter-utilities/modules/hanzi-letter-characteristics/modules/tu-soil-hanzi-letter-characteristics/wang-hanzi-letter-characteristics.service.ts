import { Inject, Injectable } from "@nestjs/common";

import { HanziLetterCharacteristicsService } from "../../hanzi-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the 王 (hanzi wang) glyph —
 * three two-unit bars threaded on one vertical stroke — one per corner and
 * clockwise rotation, each counting the base template drawn that way. The base
 * faces Southeast, drawn:
 *
 * ```text
 * ╶┬╴
 * ╶┼╴
 * ╶┴╴
 * ```
 */
@Injectable()
export class WangHanziLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(HanziLetterCharacteristicsService)
    private readonly hanziLetterCharacteristicsService: HanziLetterCharacteristicsService,
  ) {
    this.evaluators = this.hanziLetterCharacteristicsService.letterEvaluators({
      glyph: "王 (hanzi wang)",
      prefix: "wang",
      shape: "three two-unit bars threaded on one vertical stroke",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["271", "2f1", "2b1"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `wangSoutheastHanziCount` through `wangNorthwestThreeQuarterHanziCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
