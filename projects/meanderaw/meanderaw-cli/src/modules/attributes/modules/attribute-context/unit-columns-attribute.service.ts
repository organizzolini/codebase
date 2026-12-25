import { Injectable } from "@nestjs/common";

import type {
  AttributeContext,
  AttributeEvaluator,
} from "../../attributes.types";

/**
 * The width of the repeating unit, which a meander filed wider than its unit does not have in `columns`.
 */
@Injectable()
export class UnitColumnsAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Its catalog entry. */
  public readonly metadata: AttributeEvaluator<number>["metadata"] = {
    category: "path",
    description:
      "The width of the repeating unit, the narrowest tile whose repetition draws the Code.",
    key: "unitColumns",
    name: "Repeating Unit Columns",
    section: "Size",
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The unit's columns. */
  compute(context: AttributeContext): number {
    return context.columns;
  }
}
