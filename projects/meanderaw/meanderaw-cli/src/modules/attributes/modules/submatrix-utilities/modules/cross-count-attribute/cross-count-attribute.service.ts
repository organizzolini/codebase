import { Inject, Injectable } from "@nestjs/common";

import { SubmatrixUtilitiesService } from "../../submatrix-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Counts the crosses of a Code — points whose ink leaves by all four arms,
 * drawn ┼ — as a 1×1 submatrix scan.
 */
@Injectable()
export class CrossCountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(SubmatrixUtilitiesService)
    private readonly submatrixUtilitiesService: SubmatrixUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `crossCount` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "submatrix",
    description:
      "The number of cross points whose ink leaves by all four arms (┼).",
    formula: String.raw`\left|\{\, p \in M : \text{arms}(p) = \{N, S, E, W\} \,\}\right|`,
    key: "crossCount",
    name: "Cross Count",
    section: "Measures",
    submatrix: { columns: 1, rows: 1 },
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Counts the points that carry all four arms. */
  public compute(context: AttributeContext): number {
    return this.submatrixUtilitiesService.countPointsWithExactArms(
      context.matrix,
      ["east", "north", "south", "west"],
    );
  }
}
