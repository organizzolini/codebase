import { Inject, Injectable } from "@nestjs/common";

import { InkPointCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/ink-point-count-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit carries no ink at all — every point a
 * bare dot.
 */
@Injectable()
export class IsDotsAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(InkPointCountAttributeService)
    private readonly inkPointCountService: InkPointCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isDots` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description: "Whether no point of the repeating unit carries ink.",
    formula: String.raw`\left|\{\, p \in M : \text{arms}(p) \neq \varnothing \,\}\right| = 0`,
    key: "isDots",
    name: "Is Dots",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks no point of the unit is inked. */
  public compute(context: AttributeContext): boolean {
    return this.inkPointCountService.compute(context) === 0;
  }
}
