import { Inject, Injectable } from "@nestjs/common";

import { COMPARISON_ATTRIBUTES } from "./comparison-attributes.constants";
import { PatternAttributesService } from "./modules/pattern-attributes/pattern-attributes.service";
import { TOTAL_ATTRIBUTES } from "./total-attributes.constants";

import type { CombinedAttribute } from "../../attribute-expressions.types";

/**
 * Holds every attribute combined from others, each defined only here.
 */
@Injectable()
export class CombinedAttributesService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(PatternAttributesService)
    private readonly patternAttributesService: PatternAttributesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Every combined attribute: sums, then comparisons, then the patterns that read them. */
  public definitions(): readonly CombinedAttribute[] {
    return [
      ...TOTAL_ATTRIBUTES,
      ...COMPARISON_ATTRIBUTES,
      ...this.patternAttributesService.definitions(),
    ];
  }
}
