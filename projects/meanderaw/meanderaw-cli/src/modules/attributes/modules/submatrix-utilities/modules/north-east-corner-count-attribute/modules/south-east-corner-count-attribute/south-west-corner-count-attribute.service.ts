import { Inject, Injectable } from "@nestjs/common";

import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../../../attributes.types";

/**
 * Counts the south-west corners of a Code — points whose ink leaves by south
 * and west only, drawn ┐ — as a 1×1 submatrix scan. A corner is named by the
 * two arms it carries.
 */
@Injectable()
export class SouthWestCornerCountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(SubmatrixUtilitiesService)
    private readonly submatrixUtilitiesService: SubmatrixUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `southWestCornerCount` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "submatrix",
    description:
      "The number of corner points whose ink leaves by south and west only (┐).",
    formula: String.raw`\left|\{\, p \in M : \text{arms}(p) = \{S, W\} \,\}\right|`,
    key: "southWestCornerCount",
    name: "South-West Corner Count",
    section: "Measures",
    submatrix: { columns: 1, rows: 1 },
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Counts the points whose only arms are south and west. */
  public compute(context: AttributeContext): number {
    return this.submatrixUtilitiesService.countPointsWithExactArms(
      context.matrix,
      ["south", "west"],
    );
  }
}
