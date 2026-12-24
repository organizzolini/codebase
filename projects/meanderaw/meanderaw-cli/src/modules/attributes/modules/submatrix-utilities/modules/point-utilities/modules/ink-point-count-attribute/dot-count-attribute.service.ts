import { Inject, Injectable } from "@nestjs/common";

import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../../../attributes.types";

/**
 * Counts the bare points of a Code — points no ink enters or leaves — as a
 * 1×1 submatrix scan.
 */
@Injectable()
export class DotCountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(SubmatrixUtilitiesService)
    private readonly submatrixUtilitiesService: SubmatrixUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `dotCount` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "submatrix",
    description: "The number of points that carry no ink in any direction.",
    formula: String.raw`\left|\{\, p \in M : \text{arms}(p) = \varnothing \,\}\right|`,
    key: "dotCount",
    name: "Dot Count",
    section: "Measures",
    submatrix: { columns: 1, rows: 1 },
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Counts the points with no arms. */
  public compute(context: AttributeContext): number {
    return this.submatrixUtilitiesService.countPointsWithExactArms(
      context.matrix,
      [],
    );
  }
}
