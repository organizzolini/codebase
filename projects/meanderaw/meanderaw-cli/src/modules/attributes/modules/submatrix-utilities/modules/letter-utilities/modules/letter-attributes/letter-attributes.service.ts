import { Inject, Injectable } from "@nestjs/common";

import { LetterUtilitiesService } from "../../letter-utilities.service";

import { LETTERS } from "./letter-attributes.constants";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../attributes.types";

/**
 * Provides the evaluators of every letter in {@link LETTERS}: sixteen each, one per corner and clockwise rotation, counting the letter's template drawn that way.
 */
@Injectable()
export class LetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LetterUtilitiesService)
    private readonly letterUtilitiesService: LetterUtilitiesService,
  ) {
    this.evaluators = LETTERS.flatMap((letter) =>
      this.letterUtilitiesService.evaluators(letter),
    );
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** One evaluator per letter and orientation, such as `aSoutheastLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
