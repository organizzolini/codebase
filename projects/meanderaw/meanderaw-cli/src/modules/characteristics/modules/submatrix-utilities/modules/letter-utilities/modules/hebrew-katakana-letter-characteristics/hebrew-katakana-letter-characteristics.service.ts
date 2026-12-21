import { Inject, Injectable } from "@nestjs/common";

import { LetterUtilitiesService } from "../../letter-utilities.service";

import type { CharacteristicEvaluator } from "../../../../../../characteristics.types";
import type { LetterFacts } from "../../letter.types";

/**
 * Completes each Hebrew and Katakana letter's own facts into its sixteen evaluators: it fills in the script and the key pattern every Hebrew and Katakana letter shares, then delegates to `LetterUtilitiesService`.
 */
@Injectable()
export class HebrewKatakanaLetterCharacteristicsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LetterUtilitiesService)
    private readonly letterUtilitiesService: LetterUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** A letter's evaluators, each keyed by its prefix, the orientation, and `HebrewCount`. */
  public hebrewEvaluators(
    facts: LetterFacts<"Hebrew">,
  ): readonly CharacteristicEvaluator<number>[] {
    const { prefix, ...definition } = facts;

    return this.letterUtilitiesService.evaluators({
      ...definition,
      key: (name) => `${prefix}${name}HebrewCount`,
      script: "Hebrew",
    });
  }

  /** A letter's evaluators, each keyed by its prefix, the orientation, and `KatakanaCount`. */
  public katakanaEvaluators(
    facts: LetterFacts<"Katakana">,
  ): readonly CharacteristicEvaluator<number>[] {
    const { prefix, ...definition } = facts;

    return this.letterUtilitiesService.evaluators({
      ...definition,
      key: (name) => `${prefix}${name}KatakanaCount`,
      script: "Katakana",
    });
  }
}
