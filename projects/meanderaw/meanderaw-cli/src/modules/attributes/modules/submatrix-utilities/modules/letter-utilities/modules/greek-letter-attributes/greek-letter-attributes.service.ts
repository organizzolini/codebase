import { Inject, Injectable } from "@nestjs/common";

import { LetterUtilitiesService } from "../../letter-utilities.service";

import type { AttributeEvaluator } from "../../../../../../attributes.types";
import type { LetterFacts } from "../../letter.types";

/**
 * Completes each Greek letter's own facts into its sixteen evaluators: it fills in the script and the key pattern every Greek letter shares, then delegates to `LetterUtilitiesService`.
 */
@Injectable()
export class GreekLetterAttributesService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LetterUtilitiesService)
    private readonly letterUtilitiesService: LetterUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** A letter's evaluators, each keyed by its prefix, the orientation, and `GreekCount`. */
  public letterEvaluators(
    facts: LetterFacts<"Greek">,
  ): readonly AttributeEvaluator<number>[] {
    const { prefix, ...definition } = facts;

    return this.letterUtilitiesService.evaluators({
      ...definition,
      key: (name) => `${prefix}${name}GreekCount`,
      script: "Greek",
    });
  }
}
