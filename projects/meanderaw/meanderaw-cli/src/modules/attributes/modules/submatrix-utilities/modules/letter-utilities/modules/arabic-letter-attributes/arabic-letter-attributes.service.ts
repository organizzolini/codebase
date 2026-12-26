import { Inject, Injectable } from "@nestjs/common";

import { LetterUtilitiesService } from "../../letter-utilities.service";

import type { AttributeEvaluator } from "../../../../../../attributes.types";
import type { LetterFacts } from "../../letter.types";

/**
 * Completes each Arabic letter's own facts into its sixteen evaluators: it fills in the script and the key pattern every Arabic letter shares, then delegates to `LetterUtilitiesService`.
 */
@Injectable()
export class ArabicLetterAttributesService {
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
  ): readonly AttributeEvaluator<number>[] {
    return forms.flatMap((facts) =>
      this.letterUtilitiesService.evaluators({
        ...facts,
        key: (name) => `${facts.prefix}${name}ArabicCount`,
        script: "Arabic",
      }),
    );
  }
}
