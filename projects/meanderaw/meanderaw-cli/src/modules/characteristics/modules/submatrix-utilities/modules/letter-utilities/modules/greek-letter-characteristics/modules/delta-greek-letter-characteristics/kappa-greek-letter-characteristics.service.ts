import { Inject, Injectable } from "@nestjs/common";

import { GreekLetterCharacteristicsService } from "../../greek-letter-characteristics.service";

import type {
  CharacteristicEvaluator,
  CharacteristicEvaluatorGroup,
} from "../../../../../../../../characteristics.types";

/**
 * Provides the sixteen orientation evaluators of the Κ (Greek kappa) glyph, one per
 * corner and clockwise rotation. The base faces Southeast:
 *
 * ```text
 * ╷ ╷
 * │┌┘
 * ├┤
 * │└┐
 * ╵ ╵
 * ```
 */
@Injectable()
export class KappaGreekLetterCharacteristicsService implements CharacteristicEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(GreekLetterCharacteristicsService)
    private readonly greekLetterCharacteristicsService: GreekLetterCharacteristicsService,
  ) {
    this.evaluators = this.greekLetterCharacteristicsService.letterEvaluators({
      glyph: "Κ (Greek kappa)",
      prefix: "kappa",
      shape:
        "a four-unit stem with a unit branch from its middle forking into a one-step staircase rising east and another falling east, its diagonals drawn as orthogonal zig-zags",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = [
    "4.4",
    "c69",
    "ed.",
    "ca5",
    "8.8",
  ];

  // 🔑 Public Fields

  /** One evaluator per orientation, `kappaSoutheastGreekCount` through `kappaNorthwestThreeQuarterGreekCount`. */
  public readonly evaluators: readonly CharacteristicEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
