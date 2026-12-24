import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterAttributesService } from "../../latin-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the A glyph — a closed end, a
 * crossbar, and two legs, legs pointing south — one per corner and clockwise
 * rotation, each counting the base template drawn that way. The base faces
 * Southeast, drawn:
 *
 * ```text
 * ┌┐
 * ├┤
 * ╵╵
 * ```
 */
@Injectable()
export class ALatinLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterAttributesService)
    private readonly latinLetterAttributesService: LatinLetterAttributesService,
  ) {
    this.evaluators = this.latinLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast: "the Greek Α (alpha)",
        SoutheastHalf: "the hangul ㅂ (bieup)",
      },
      glyph: "A",
      prefix: "a",
      shape: "a closed end, a crossbar, and two legs, legs pointing south",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
  private readonly template: readonly string[] = ["65", "ed", "88"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `aSoutheastLatinCount` through `aNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
