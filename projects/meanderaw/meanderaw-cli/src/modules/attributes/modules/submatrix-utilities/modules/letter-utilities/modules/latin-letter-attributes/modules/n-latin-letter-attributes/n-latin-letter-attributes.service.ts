import { Inject, Injectable } from "@nestjs/common";

import { LatinLetterAttributesService } from "../../latin-letter-attributes.service";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../../../../../attributes.types";

/**
 * Provides the sixteen orientation evaluators of the N glyph — two posts
 * joined by a stepped diagonal, posts vertical — one per corner and clockwise
 * rotation, each counting the base template drawn that way. The base faces
 * Southeast, drawn:
 *
 * ```text
 * ┌┐╷
 * │││
 * ╵└┘
 * ```
 */
@Injectable()
export class NLatinLetterAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LatinLetterAttributesService)
    private readonly latinLetterAttributesService: LatinLetterAttributesService,
  ) {
    this.evaluators = this.latinLetterAttributesService.letterEvaluators({
      aliases: {
        Southeast: "the Greek Ν (nu)",
      },
      glyph: "N",
      prefix: "n",
      shape: "two posts joined by a stepped diagonal, posts vertical",
      template: this.template,
    });
  }

  // 🔐 Private Fields

  /** Upright glyph as hexadecimal Code digits, one string per row. */
  private readonly template: readonly string[] = ["654", "ccc", "8a9"];

  // 🔑 Public Fields

  /** One evaluator per orientation, `nSoutheastLatinCount` through `nNorthwestThreeQuarterLatinCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[];

  // 🔏 Private Methods

  // 🌎 Public Methods
}
