import { Injectable } from "@nestjs/common";

import { BRANCHING_PATTERN_ATTRIBUTES } from "./branching-pattern-attributes.constants";
import { SPIRAL_PATTERN_ATTRIBUTES } from "./spiral-pattern-attributes.constants";
import { STRAND_PATTERN_ATTRIBUTES } from "./strand-pattern-attributes.constants";
import { WEB_PATTERN_ATTRIBUTES } from "./web-pattern-attributes.constants";

import type { CombinedAttribute } from "../../../../attribute-expressions.types";

/**
 * Holds every pattern a meander is sorted into. A meander holds one at most.
 */
@Injectable()
export class PatternAttributesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  /** The patterns, by the kind of ink they are drawn with. */
  private readonly patterns: readonly CombinedAttribute[] = [
    ...STRAND_PATTERN_ATTRIBUTES,
    ...SPIRAL_PATTERN_ATTRIBUTES,
    ...BRANCHING_PATTERN_ATTRIBUTES,
    ...WEB_PATTERN_ATTRIBUTES,
  ];

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Every pattern. */
  public definitions(): readonly CombinedAttribute[] {
    return this.patterns;
  }
}
