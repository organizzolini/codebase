import { Inject, Injectable } from "@nestjs/common";

import { LetterUtilitiesService } from "../../letter-utilities.service";

import type { CharacteristicEvaluator } from "../../../../../../characteristics.types";
import type { LetterFacts } from "../../letter.types";

/**
 * Completes each Arabic letter's own facts into its sixteen evaluators: it fills in the script and the key pattern every Arabic letter shares, then delegates to `LetterUtilitiesService`.
 */
@Injectable()
export class ArabicLetterCharacteristicsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LetterUtilitiesService)
    private readonly letterUtilitiesService: LetterUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Every positional form's evaluators, each keyed by its prefix, the orientation, and `ArabicCount`. */
  public formEvaluators(
    forms: readonly LetterFacts<"Arabic">[],
  ): readonly CharacteristicEvaluator<number>[] {
    return forms.flatMap(({ prefix, ...definition }) =>
      this.letterUtilitiesService.evaluators({
        ...definition,
        key: (name) => `${prefix}${name}ArabicCount`,
        script: "Arabic",
      }),
    );
  }
}
