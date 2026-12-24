import { Injectable } from "@nestjs/common";

import { BRANCHING_PATTERN_ATTRIBUTES } from "./branching-pattern-attributes.constants";
import { COMPARISON_ATTRIBUTES } from "./comparison-attributes.constants";
import { STRAND_PATTERN_ATTRIBUTES } from "./strand-pattern-attributes.constants";
import { TOTAL_ATTRIBUTES } from "./total-attributes.constants";

import type { CombinedAttribute } from "../../attribute-expressions.types";

/**
 * Holds every attribute combined from others, each defined only here.
 */
@Injectable()
export class CombinedAttributesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  /** Sums first, then comparisons, then the patterns that read them. */
  private readonly combined: readonly CombinedAttribute[] = [
    ...TOTAL_ATTRIBUTES,
    ...COMPARISON_ATTRIBUTES,
    ...BRANCHING_PATTERN_ATTRIBUTES,
    ...STRAND_PATTERN_ATTRIBUTES,
  ];

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Every combined attribute. */
  public definitions(): readonly CombinedAttribute[] {
    return this.combined;
  }
}
