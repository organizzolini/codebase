import { Inject, Injectable } from "@nestjs/common";

import { LetterUtilitiesService } from "../../letter-utilities.service";

import type { CharacteristicEvaluator } from "../../../../../../characteristics.types";
import type { LetterFacts } from "../../letter.types";

/**
 * Completes each Hanzi letter's own facts into its sixteen evaluators: it fills in the script and the key pattern every Hanzi letter shares, then delegates to `LetterUtilitiesService`.
 */
@Injectable()
export class HanziLetterCharacteristicsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LetterUtilitiesService)
    private readonly letterUtilitiesService: LetterUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** A letter's evaluators, each keyed by its prefix, the orientation, and `HanziCount`. */
  public letterEvaluators(
    facts: LetterFacts<"Hanzi">,
  ): readonly CharacteristicEvaluator<number>[] {
    const { prefix, ...definition } = facts;

    return this.letterUtilitiesService.evaluators({
      ...definition,
      key: (name) => `${prefix}${name}HanziCount`,
      script: "Hanzi",
    });
  }
}
