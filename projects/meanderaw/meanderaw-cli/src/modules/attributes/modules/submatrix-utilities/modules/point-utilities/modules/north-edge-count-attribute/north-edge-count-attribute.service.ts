import { Inject, Injectable } from "@nestjs/common";

import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../../../attributes.types";

/**
 * Counts the points of a Code whose ink leaves north, whatever other arms
 * they carry — a lone arm, a straight edge, a corner, a fork, or a cross —
 * as a 1×1 submatrix scan.
 */
@Injectable()
export class NorthEdgeCountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(SubmatrixUtilitiesService)
    private readonly submatrixUtilitiesService: SubmatrixUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `northEdgeCount` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "submatrix",
    description:
      "The number of points carrying a north arm, whatever other arms they carry.",
    formula: String.raw`\left|\{\, p \in M : N \in \text{arms}(p) \,\}\right|`,
    key: "northEdgeCount",
    name: "North Edge Count",
    section: "Measures",
    submatrix: { columns: 1, rows: 1 },
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Counts the points with a north arm. */
  public compute(context: AttributeContext): number {
    return this.submatrixUtilitiesService.countPointsWithArm(
      context.matrix,
      "north",
    );
  }
}
