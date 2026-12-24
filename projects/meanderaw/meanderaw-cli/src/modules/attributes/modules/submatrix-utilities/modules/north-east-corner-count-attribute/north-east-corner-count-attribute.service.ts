import { Inject, Injectable } from "@nestjs/common";

import { SubmatrixUtilitiesService } from "../../submatrix-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Counts the north-east corners of a Code — points whose ink leaves by north
 * and east only, drawn └ — as a 1×1 submatrix scan. A corner is named by the
 * two arms it carries.
 */
@Injectable()
export class NorthEastCornerCountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(SubmatrixUtilitiesService)
    private readonly submatrixUtilitiesService: SubmatrixUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `northEastCornerCount` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "submatrix",
    description:
      "The number of corner points whose ink leaves by north and east only (└).",
    formula: String.raw`\left|\{\, p \in M : \text{arms}(p) = \{N, E\} \,\}\right|`,
    key: "northEastCornerCount",
    name: "North-East Corner Count",
    section: "Measures",
    submatrix: { columns: 1, rows: 1 },
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Counts the points whose only arms are north and east. */
  public compute(context: AttributeContext): number {
    return this.submatrixUtilitiesService.countPointsWithExactArms(
      context.matrix,
      ["east", "north"],
    );
  }
}
